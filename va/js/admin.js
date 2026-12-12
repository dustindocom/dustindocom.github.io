(function(){
'use strict';
var $=function(s){return document.querySelector(s)};
var S=window.VAStore, X=null, logEl=$('#log'), first=true;
function log(m,cls){
  if(first){logEl.textContent='';first=false}
  var d=document.createElement('div');if(cls)d.className=cls;d.textContent=m;logEl.appendChild(d);logEl.scrollTop=logEl.scrollHeight;
}
if(S.mode!=='firebase'){$('#nocfg').hidden=false;$('#box').hidden=true;return}
var busy=function(on){['#go','#check','#seed','#unseed','#move','#clean'].forEach(function(s){$(s).disabled=on})};
var run=function(fn){busy(true);return Promise.resolve().then(fn).catch(function(e){log('Failed: '+(e&&e.code?e.code+' · ':'')+(e&&e.message||e),'bad')}).then(function(){busy(false)})};
var snap=function(s){return {trackId:s.id,title:s.t,artist:s.a,artworkUrl:s.art||'',genre:s.g||'pop'}};

$('#go').onclick=function(){run(function(){
  return S.fb().then(function(x){
    return x.A.signInWithEmailAndPassword(x.auth,S.emailFor('djdustin'),$('#pw').value).then(function(){
      X=x;log('Signed in as DJDustin ('+x.auth.currentUser.uid+').','ok');$('#tools').hidden=false;$('#openva').hidden=false;
    });
  });
})};
$('#pw').addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.isComposing&&!$('#go').disabled){e.preventDefault();$('#go').click()}});

$('#check').onclick=function(){run(function(){
  var F=X.F,db=X.db;
  return Promise.all([F.getDoc(F.doc(db,'usernames','djdustin')),F.getDoc(F.doc(db,'usernames','guestdj'))]).then(function(r){
    log(r[0].exists()?'usernames/djdustin: found':'usernames/djdustin: MISSING',r[0].exists()?'ok':'bad');
    log(r[1].exists()?'usernames/guestdj: found':'usernames/guestdj: MISSING',r[1].exists()?'ok':'bad');
    return Promise.all(['starterDjs','starterMixtapes','usernames','playlists'].map(function(c){return F.getCountFromServer(F.collection(db,c)).then(function(s){return s.data().count},function(){return null})}));
  }).then(function(n){
    if(n[0]==null||n[1]==null) log('starterDjs and starterMixtapes: NOT READABLE. Publish the current firebase/firestore.rules.','bad');
    else log('Starter content: '+n[0]+' DJs, '+n[1]+' MixTapes','ok');
    log('People: '+n[2]+' names, '+n[3]+' MixTapes','ok');
    return oldStarter().then(function(o){
      if(o.djs.length+o.tapes.length) log('Still among people: '+o.djs.length+' starter DJs and '+o.tapes.length+' starter MixTapes. Use "Move starter content", then "Delete the old copies".','warn');
    });
  }).then(function(){
    return F.setDoc(F.doc(db,'featured','home'),{checkedAt:Date.now()},{merge:true}).then(function(){log('Admin write access: OK (admins/'+X.auth.currentUser.uid+' exists)','ok')},function(e){log('Admin write access: DENIED. Create the admins/'+X.auth.currentUser.uid+' document.','bad')});
  });
})};

/* open the app under your own name: it resumes the last name used here, and if that was GuestDJ you'd be editing everyone's default */
$('#openva').onclick=function(){try{localStorage.setItem('va.name','DJDustin')}catch(e){}};
/* sign out first, or the app would skip its login screen */
$('#tologin').onclick=function(e){
  e.preventDefault();
  var go=function(){location.href='index.html'};
  S.signOut().then(go,function(x){log('Could not sign out: '+(x&&x.message||x),'bad')});
};

/* open the app as Guest DJ while still signed in as the admin, so its changes become the shared default */
$('#editguest').onclick=function(){try{localStorage.setItem('va.name','GuestDJ')}catch(e){}};

/* starter tape ids, plus the 14 the old starter data used, so a re-seed or removal leaves nothing behind */
var starterIds=function(){return VASeed.SPEC.map(function(sp){return sp[0]}).concat(VASeed.LEGACY).map(function(id){return 'premade-'+id})};

/* ---- starter content has its own collections (starterDjs, starterMixtapes). Databases set up earlier keep it among people's
   usernames, profiles and playlists: these find it there, copy it over, then delete the originals ---- */
var inTurns=function(list,fn){ // 25 at a time
  var i=0,next=function(){if(i>=list.length)return Promise.resolve();var part=list.slice(i,i+25);i+=25;return Promise.all(part.map(fn)).then(next)};
  return next();
};
var readAll=function(c){return X.F.getDocs(X.F.collection(X.db,c)).then(function(r){var o={};r.docs.forEach(function(d){o[d.id]=d.data()});return o})};
/* only what the starter data created: a starter id owned by a starter DJ, and starter names locked to this admin account */
function oldStarter(){
  var uid=X.auth.currentUser.uid,dj={};VASeed.DJS.forEach(function(d){dj[d.id]=1});
  return Promise.all([readAll('usernames'),readAll('profiles'),readAll('playlists')]).then(function(r){
    var names=r[0],profs=r[1],lists=r[2];
    return {
      djs:VASeed.DJS.filter(function(d){return names[d.id]&&names[d.id].ownerUid===uid}).map(function(d){
        var u=names[d.id],p=profs[d.id]||{};
        return {id:d.id,hasProfile:!!profs[d.id],data:{name:u.name,premium:!!u.premium,style:p.style||d.style,avatar:p.avatar||d.av.join(':'),banner:p.banner||0,createdAt:u.createdAt||Date.now(),updatedAt:p.updatedAt||Date.now()}};
      }),
      tapes:starterIds().filter(function(id){return lists[id]&&dj[lists[id].ownerName]}).map(function(id){return {id:id,data:lists[id]}})
    };
  });
}
var songIds=function(t){return (t.songs||[]).map(function(s){return s.trackId}).join()};
/* what is safe to delete: originals whose copy is in place. A MixTape's copy must hold the same songs, unless it was changed later */
function copied(o,djs,tapes){
  return {djs:o.djs.filter(function(d){return djs[d.id]}),
    tapes:o.tapes.filter(function(t){var c=tapes[t.id];return c&&(songIds(c)===songIds(t.data)||(c.updatedAt||0)>(t.data.updatedAt||0))})};
}

$('#move').onclick=function(){run(function(){
  var F=X.F,db=X.db;
  return Promise.all([oldStarter(),readAll('starterDjs'),readAll('starterMixtapes')]).then(function(r){
    var o=r[0];
    if(!o.djs.length&&!o.tapes.length){log('Nothing to move: no starter content among people.','ok');return}
    var dj=o.djs.filter(function(d){return !r[1][d.id]}),tp=o.tapes.filter(function(t){return !r[2][t.id]}); // never over a newer copy
    log('Copying '+dj.length+' DJs and '+tp.length+' MixTapes\u2026');
    return inTurns(dj,function(d){return F.setDoc(F.doc(db,'starterDjs',d.id),d.data)})
      .then(function(){return inTurns(tp,function(t){return F.setDoc(F.doc(db,'starterMixtapes',t.id),t.data)})})
      .then(function(){return Promise.all([readAll('starterDjs'),readAll('starterMixtapes')])})
      .then(function(n){
        var c=copied(o,n[0],n[1]),all=c.djs.length===o.djs.length&&c.tapes.length===o.tapes.length;
        log('Checked: '+c.djs.length+' of '+o.djs.length+' DJs and '+c.tapes.length+' of '+o.tapes.length+' MixTapes are in their own collections.',all?'ok':'bad');
        log(all?'Nothing was deleted. Open the site, make sure it looks right, then use "Delete the old copies".':'Some did not copy. Press "Move starter content" again.',all?'ok':'bad');
      });
  });
})};

$('#clean').onclick=function(){run(function(){
  var F=X.F,db=X.db;
  return Promise.all([oldStarter(),readAll('starterDjs'),readAll('starterMixtapes')]).then(function(r){
    var o=r[0],c=copied(o,r[1],r[2]),left=o.djs.length+o.tapes.length-c.djs.length-c.tapes.length;
    if(left) log(left+' old starter items have no matching copy yet, so they stay. Press "Move starter content" first.','warn');
    if(!c.djs.length&&!c.tapes.length){if(!left)log('Nothing to delete: no old copies among people.','ok');return}
    if(!confirm('Delete the old copies of '+c.djs.length+' starter DJs and '+c.tapes.length+' starter MixTapes from usernames, profiles and playlists? This cannot be undone. Their copies in starterDjs and starterMixtapes stay, and so does everything people made.')){log('Nothing was deleted.');return}
    return inTurns(c.tapes,function(t){return F.deleteDoc(F.doc(db,'playlists',t.id))})
      .then(function(){return inTurns(c.djs,function(d){return (d.hasProfile?F.deleteDoc(F.doc(db,'profiles',d.id)):Promise.resolve()).then(function(){return F.deleteDoc(F.doc(db,'usernames',d.id))})})})
      .then(function(){log('Deleted the old copies of '+c.djs.length+' DJs and '+c.tapes.length+' MixTapes. usernames, profiles and playlists now hold only people.','ok')});
  });
})};

$('#seed').onclick=function(){run(function(){
  var F=X.F,db=X.db,now=Date.now();
  var by={};VASeed.SONGS.forEach(function(s){by[s.id]=s});
  return Promise.resolve().then(function(){
    var seq=Promise.resolve();
    var step=function(msg,fn){seq=seq.then(fn).then(function(){if(msg)log(msg,'ok')})};
    step('Removed the old starter MixTapes',function(){
      return Promise.all(VASeed.LEGACY.map(function(id){return Promise.all(['playlists','starterMixtapes'].map(function(c){return F.deleteDoc(F.doc(db,c,'premade-'+id))}))}));
    });
    VASeed.DJS.forEach(function(d){
      step('DJ '+d.name,function(){
        return F.setDoc(F.doc(db,'starterDjs',d.id),{name:d.name,premium:!!d.premium,style:d.style,avatar:d.av[0]+':'+d.av[1],banner:0,createdAt:now,updatedAt:now});
      });
    });
    var n=VASeed.SPEC.length;
    VASeed.SPEC.forEach(function(sp,i){
      var t=VASeed.buildTape(sp,i);
      step((i+1)%25===0||i+1===n?'MixTapes '+(i+1)+' of '+n:'',function(){
        return F.setDoc(F.doc(db,'starterMixtapes','premade-'+sp[0]),{name:sp[1],description:'',ownerName:sp[2],tags:t.tags,createdAt:now-i,updatedAt:now-i,songs:t.songs.map(function(id){return snap(by[id])})});
      });
    });
    step('Home lists',function(){
      return F.setDoc(F.doc(db,'featured','home'),{hotMixtapes:VASeed.HOT.map(function(id){return 'premade-'+id}),djsOnTheRise:VASeed.RISE.slice(),updatedAt:now});
    });
    return seq.then(function(){log('Done. Open the site and look at Home.','ok')});
  });
})};

$('#unseed').onclick=function(){run(function(){
  var F=X.F,db=X.db,ids=starterIds();
  if(!confirm('Remove all '+VASeed.SPEC.length+' starter MixTapes and clear the Home lists? Changes made to them in the database are lost. MixTapes people made stay.')){log('Nothing was removed.');return}
  return oldStarter().then(function(o){
    return inTurns(ids,function(id){return F.deleteDoc(F.doc(db,'starterMixtapes',id))}).then(function(){return inTurns(o.tapes,function(t){return F.deleteDoc(F.doc(db,'playlists',t.id))})});
  }).then(function(){
    return F.setDoc(F.doc(db,'featured','home'),{hotMixtapes:[],djsOnTheRise:[]},{merge:true});
  }).then(function(){log('Removed the '+VASeed.SPEC.length+' starter MixTapes and cleared the Home lists. DJ names were kept.','ok')});
})};
})();
