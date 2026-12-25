/* Apple Music in the browser, for subscribers: sign-in and full songs, with Apple's MusicKit on the Web (v3).
   Docs: https://js-cdn.music.apple.com/musickit/v3/docs/
   VAMusicKit() returns the same methods and events as the iPhone app's AppleMusic plugin, so AM in app.js drives either one.
   It returns null without a working key (js/apple-music-config.js), and the website then plays previews only.
   Apple's script is loaded only for someone who has connected before, or once the way to connect is on screen. */
(function(w){
'use strict';
var SRC='https://js-cdn.music.apple.com/musickit/v3/musickit.js',FLAG='va.amweb'; // FLAG: this browser has connected before
function expires(token){
  try{return JSON.parse(atob(token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).exp*1000||0}catch(e){return 0}
}
w.VAMusicKit=function(){
  var token=w.VA_APPLE_MUSIC_TOKEN||''; if(expires(token)<=Date.now()) return null;
  var on={},music=null,loading=null;
  var turn=0,live=false,playing=false,over=null; // turn: the latest play; live: its song has started, so events are about it; over: waiting for Apple to finish up after a song
  var NEVER=new Promise(function(){}); // the answer to a play that a newer one has replaced
  var emit=function(name,data){(on[name]||[]).forEach(function(fn){fn(data)})};
  var flag=function(v){try{v?localStorage.setItem(FLAG,'1'):localStorage.removeItem(FLAG)}catch(e){}};
  var flagged=function(){try{return localStorage.getItem(FLAG)==='1'}catch(e){return false}};

  function script(){
    if(w.MusicKit) return Promise.resolve();
    return new Promise(function(ok,no){
      var sc=document.createElement('script'),t=setTimeout(function(){fail('timeout')},15000);
      var done=function(){clearTimeout(t);document.removeEventListener('musickitloaded',ready)};
      var ready=function(){done();ok()},fail=function(why){done();sc.remove();no(new Error('MusicKit '+why))};
      document.addEventListener('musickitloaded',ready);
      sc.onerror=function(){fail('did not load')};
      sc.src=SRC;document.head.appendChild(sc);
    });
  }
  function load(){
    if(!loading){
      loading=script().then(function(){
        return w.MusicKit.configure({developerToken:token,app:{name:'Various Artists by DD',build:'1.0',icon:'https://dustindo.com/va/img/apple-touch-icon.png'}});
      }).then(function(){music=w.MusicKit.getInstance();wire()});
      loading.catch(function(){loading=null}); // the next try starts over
    }
    return loading;
  }

  /* Is there a subscription? Apple's own script asks the same address. If the answer isn't clear, assume there is: a song that then plays
     as a preview is caught by isPreview */
  function status(){
    if(!music||!music.isAuthorized) return Promise.resolve({auth:'',canPlay:false});
    return music.api.music('/v1/me/account',{meta:'subscription'}).then(function(r){
      var s=r&&r.data&&r.data.meta&&r.data.meta.subscription;
      return !(s&&s.active===false);
    },function(){return true}).then(function(ok){return {auth:'authorized',canPlay:ok}});
  }
  /* has to run inside the tap when it can, or the browser blocks Apple's sign-in window */
  function signIn(){
    return music.authorize().catch(function(e){console.warn('Apple Music sign-in:',e)}).then(function(){flag(music.isAuthorized);return status()});
  }

  var fullLength=function(){var i=music.nowPlayingItem;return ((i&&i.attributes&&i.attributes.durationInMillis)||0)/1000};
  var length=function(){return music.currentPlaybackDuration||fullLength()};
  /* without a subscription, or in a browser that can't play protected music, MusicKit plays the preview and doesn't say so */
  function isPreview(){var d=music.currentPlaybackDuration;return d>0&&d<=31&&fullLength()>d+5}
  function previews(){
    turn++;live=false;
    Promise.resolve(music.stop()).catch(function(){});
    emit('subscription',{auth:'authorized',canPlay:false});emit('previews');
  }
  function tick(){emit('state',{playing:playing,time:music.currentPlaybackTime||0,duration:length()})}
  function ended(){clearTimeout(over);over=null;if(live){live=false;emit('ended')}}
  function wire(){
    var P=w.MusicKit.PlaybackStates;
    music.addEventListener('playbackStateDidChange',function(e){
      if(!live) return;
      if(e.state===P.playing||e.state===P.waiting||e.state===P.stalled) playing=true;
      else if(e.state===P.paused) playing=false;
      else{
        /* 'completed' follows 'ended'. Starting the next song in between would be undone by it, so wait, but not forever */
        if(e.state===P.completed) ended();
        else if(e.state===P.ended&&!over) over=setTimeout(ended,800);
        return;
      }
      tick();
    });
    music.addEventListener('playbackTimeDidChange',function(){if(live&&!over)tick()});
    music.addEventListener('playbackDurationDidChange',function(){if(live&&isPreview())previews()});
    music.addEventListener('mediaPlaybackError',function(e){
      if(!live) return;
      console.warn('Apple Music playback:',e);playing=false;tick();
    });
    music.addEventListener('authorizationStatusDidChange',function(){
      if(!music.isAuthorized){flag(false);emit('subscription',{auth:'',canPlay:false})}
    });
    /* MusicKit takes over the media keys and the lock screen for each song; the app takes them back */
    ['nowPlayingItemDidChange','capabilitiesChanged'].forEach(function(n){music.addEventListener(n,function(){setTimeout(function(){emit('media')},0)})});
  }

  return {
    addListener:function(name,fn){(on[name]=on[name]||[]).push(fn);return Promise.resolve()},
    prepare:function(){load().catch(function(e){console.warn(e)})}, // so the sign-in window can open right on the tap
    status:function(){
      if(!flagged()) return Promise.resolve({auth:'',canPlay:false});
      return load().then(status).catch(function(e){console.warn(e);return {auth:'',canPlay:false}});
    },
    connect:function(){return music?signIn():load().then(signIn)},
    disconnect:function(){
      flag(false);
      return music?Promise.resolve(music.unauthorize()):Promise.resolve();
    },
    /* resolves once the song plays. blocked: the browser wants another tap first */
    play:function(o){
      var me=++turn,old=function(){return me!==turn};
      live=false;clearTimeout(over);over=null;
      if(!music) return Promise.reject(new Error('Apple Music is not ready'));
      if(music.isPlaying) music.pause();
      return music.setQueue({song:o.id}).then(function(){
        if(old()) return NEVER;
        if(music.queueIsEmpty) throw new Error('Not on Apple Music here');
        return music.play();
      }).then(function(){
        if(old()) return NEVER;
        live=playing=true;
        if(isPreview()){previews();return NEVER}
        return {duration:length()};
      }).catch(function(e){
        if(old()) return NEVER;
        if(e&&(e.name==='NotAllowedError'||e.errorCode==='USER_INTERACTION_REQUIRED')){live=true;playing=false;return {duration:length(),blocked:true}}
        console.warn('Apple Music:',e);
        throw e;
      });
    },
    pause:function(){return Promise.resolve(music&&music.pause())},
    resume:function(){return Promise.resolve(music&&music.play())},
    stop:function(){turn++;live=false;return Promise.resolve(music&&music.stop())},
    seek:function(o){return Promise.resolve(music&&music.seekToTime(o.time))}
  };
};
})(window);
