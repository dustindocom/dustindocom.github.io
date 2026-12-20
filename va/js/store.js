/* VAStore: one interface, two backends.
   - Firebase (Auth + Firestore) when js/firebase-config.js has a config.
   - Local demo mode (localStorage) when it doesn't.
   Song objects stored in the database: {trackId, title, artist, artworkUrl, genre}.
   Collections: starterDjs and starterMixtapes hold the app's own DJs and MixTapes; usernames, profiles and playlists hold people's.
   Databases set up before that split have both kinds in the people's collections; load() reads either, until admin.html moves them. */
(function(w){
'use strict';
var CFG=w.VA_FIREBASE, FB_ON=!!(CFG&&CFG.apiKey&&CFG.projectId);
var SDK='10.14.1', BASE='https://www.gstatic.com/firebasejs/'+SDK+'/';
var RESERVED=['djdustin','dj-dustin','dj_dustin','dj.dustin','guestdj','guest-dj','guest_dj','guest.dj','admin','moderator','support','null','undefined'];
var NAME_RE=/^[a-z0-9]([a-z0-9]|[_.-](?=[a-z0-9]))*$/i;
var emailFor=function(lo){return lo+'@vabydd.users'};
var ls={get:function(k){try{return localStorage.getItem(k)}catch(e){return null}},set:function(k,v){try{localStorage.setItem(k,v)}catch(e){}},del:function(k){try{localStorage.removeItem(k)}catch(e){}}};
var err=function(code,msg){var e=new Error(msg||code);e.code=code;return e};
function checkName(name){
  if(name.length<3||name.length>20||!NAME_RE.test(name)||!/[a-z0-9]$/i.test(name)) throw err('bad-name','Use 3 to 20 letters or numbers. You can add _ - . between them, no spaces.');
}

/* My MixTapes order: the ones changed since the last drag first, latest change at the top, then the dragged order (ord, saved at time at) */
function orderTapes(list,ord,at){
  var place=function(t){return (t.updated||0)>(at||0)?-1:ord.indexOf(t.id)};
  return list.slice().sort(function(a,b){return place(a)-place(b)||(b.updated||0)-(a.updated||0)});
}

/* ---------------- local demo backend ---------------- */
var Local=(function(){
  var cur=null;
  var key=function(){return 'va.local.'+cur.name.toLowerCase()};
  var state={mine:{},profile:null};
  var flush=function(){ls.set(key(),JSON.stringify(state))};
  return {
    mode:'local',
    resume:function(){var n=ls.get('va.localuser');if(!n)return Promise.resolve(null);try{cur=JSON.parse(n)}catch(e){return Promise.resolve(null)}return Promise.resolve(cur)},
    signIn:function(name,pw){
      var lo=name.toLowerCase();
      if(lo!=='guestdj'){checkName(name);if(RESERVED.indexOf(lo)>=0)throw err('reserved','That name is reserved. Try another.');if(w.VASeed&&w.VASeed.DJS.some(function(d){return d.id===lo}))throw err('taken','That name belongs to a DJ on the Rise. Try another.')}
      cur={name:lo==='guestdj'?'GuestDJ':name,protected:!!pw&&lo!=='guestdj',premium:false};
      ls.set('va.localuser',JSON.stringify(cur));
      return Promise.resolve({user:cur});
    },
    guestMode:function(){return null},
    resetGuest:function(){return Promise.resolve()},
    needsName:function(){return false},
    signOut:function(){ls.del('va.localuser');cur=null;return Promise.resolve()},
    newId:function(){return 'm'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)},
    load:function(){
      var raw=ls.get(key());state={mine:{},profile:null};
      if(raw){try{state=JSON.parse(raw)}catch(e){}}
      return Promise.resolve({tapes:null,mine:Object.keys(state.mine).map(function(k){var t=state.mine[k];return {id:t.id,title:t.name,owner:'me',songs:t.songs,cover:t.cover||[],desc:t.description||'',updated:t.updatedAt||0}}),profile:state.profile,hot:null,djs:null,likes:{},first:!raw});
    },
    saveTape:function(t){t.updatedAt=Date.now();state.mine[t.id]=t;flush();return Promise.resolve()},
    deleteTape:function(id){delete state.mine[id];flush();return Promise.resolve()},
    saveProfile:function(p){state.profile=p;flush();return Promise.resolve()},
    deleteAccount:function(){ls.del(key());ls.del('va.localuser');cur=null;return Promise.resolve()},
    report:function(){return Promise.resolve()}, // nowhere to send it without the database
    askPremium:function(r){return Promise.resolve(Object.assign({at:Date.now()},r))},
    myPremium:function(){return Promise.resolve(null)},
    watchPremium:function(){return function(){}},
    isAdmin:function(){return Promise.resolve(false)},
    loadCovers:function(){return Promise.resolve({})}
  };
})();

/* ---------------- Firebase backend ---------------- */
var Fire=(function(){
  var m=null,cur=null;
  function boot(){
    if(m) return m;
    m=Promise.all([import(BASE+'firebase-app.js'),import(BASE+'firebase-auth.js'),import(BASE+'firebase-firestore.js')]).then(function(r){
      /* In the iOS app getAuth() never finishes: it waits on a sign-in iframe that can't load from capacitor://, so the app sets its own storage and skips that */
      var C=window.Capacitor, A=r[1], app=r[0].initializeApp(CFG),
          auth=C&&C.isNativePlatform&&C.isNativePlatform()?A.initializeAuth(app,{persistence:[A.indexedDBLocalPersistence,A.browserLocalPersistence]}):A.getAuth(app),
          db=r[2].getFirestore(app);
      return auth.authStateReady().then(function(){return {app:app,auth:auth,db:db,A:r[1],F:r[2]}});
    });
    return m;
  }
  function ensureAuth(x){return x.auth.currentUser?Promise.resolve():x.A.signInAnonymously(x.auth)}
  /* Guest DJ: every visitor starts with HOST's MixTapes: all HOST's own and the ones HOST likes are Guest DJ's liked MixTapes, with HOST's pins.
     They are read from HOST's account on every load, so a change there shows here. The avatar, banner and liked songs are the guestdj profile's;
     only an admin (signed in on admin.html, then "Edit the Guest DJ default") writes those ('edit').
     Everyone else gets a private copy ('sandbox'): their changes stay in this browser and never reach the database. Likes and pins are kept
     as what the visitor added and dropped, not as a full list, so the rest keeps following HOST. */
  var HOST='djdustin', GKEY='va.guest.sandbox', guest=null, given={likes:[],pins:[],at:{}};
  function hostDefault(tapes,p){
    p=p||{};
    var at=Object.assign({},p.likedMixtapesAt); // for Home's order: when HOST liked each one, or last changed their own
    var own=orderTapes(tapes.filter(function(t){return t.owner===HOST}),p.mixtapeOrder||[],p.mixtapeOrderAt) // HOST's My MixTapes order
      .map(function(t){at[t.id]=t.updated;return t.id});
    return {at:at,likes:own.concat((p.likedMixtapes||[]).filter(function(id){return own.indexOf(id)<0})),pins:(p.pinnedMixtapes||[]).slice()};
  }
  var without=function(l,out){return l.filter(function(id){return out.indexOf(id)<0})};
  function changes(list,base,was){
    return {add:list.filter(function(id){return base.indexOf(id)<0||was.add.indexOf(id)>=0}),drop:without(base.concat(without(was.drop,base)),list)};
  }
  /* before HOST's MixTapes were the default it was empty, so a list saved back then is all the visitor's own */
  function sboxChanges(sb){
    var p=sb.profile||{};
    return {likes:sb.likes||{add:p.likedMixtapes||[],drop:[]},pins:sb.pins||{add:p.pinnedMixtapes||[],drop:[]}};
  }
  function guestMode(x,lo){
    if(lo!=='guestdj') return Promise.resolve(null);
    var u=x.auth.currentUser;
    if(!u||u.isAnonymous) return Promise.resolve('sandbox');
    return adminCheck(x).then(function(a){return a?'edit':'sandbox'});
  }
  function adminCheck(x){
    var u=x.auth.currentUser;
    if(!u||u.isAnonymous) return Promise.resolve(false);
    return x.F.getDoc(x.F.doc(x.db,'admins',u.uid)).then(function(s){return s.exists()},function(){return false});
  }
  function sbox(){var o=null;try{o=JSON.parse(ls.get(GKEY)||'null')}catch(e){}return o&&o.tapes?o:{tapes:{},profile:null}}
  function sboxSave(o){ls.set(GKEY,JSON.stringify(o));return Promise.resolve()}
  /* sharing a MixTape a Guest DJ made: it gets a DJ name first, and everything the visitor made or chose as Guest DJ moves to it.
     Likes and pins that came from HOST stay behind: a like under a name counts, and this visitor didn't give those. */
  var made=null; // a name created here whose MixTapes then failed to save, so trying again isn't refused as taken
  function moveGuest(x,lo){
    var F=x.F,sb=sbox(),ch=sboxChanges(sb),p=sb.profile||{},ids={};
    var ref=function(c,id){return F.doc(x.db,c,id)},re=function(id){return ids[id]||id};
    var list=Object.keys(sb.tapes).filter(function(id){return sb.tapes[id]});
    /* an edited copy of one of Guest DJ's own MixTapes has that one's id, so it needs its own */
    return Promise.all(list.map(function(id){return F.getDoc(ref('playlists',id)).then(function(s){ids[id]=s.exists()?Fire.newId():id})})).then(function(){
      return F.getDoc(ref('profiles',lo));
    }).then(function(s){
      var old=s.exists()?s.data():null,o=old||{},had={},now=Date.now(),b=F.writeBatch(x.db);
      list.forEach(function(id){
        var t=sb.tapes[id];
        b.set(ref('playlists',ids[id]),{name:t.name,description:t.description||'',ownerName:lo,createdAt:t.createdAt||now,updatedAt:t.updatedAt||now,songs:t.songs||[],cover:t.cover||[]});
      });
      var likes=ch.likes.add.map(re),pins=ch.pins.add.map(re).filter(function(id){return likes.indexOf(id)>=0||list.map(re).indexOf(id)>=0});
      var d={likedMixtapes:likes.concat(without(o.likedMixtapes||[],likes)),pinnedMixtapes:without(o.pinnedMixtapes||[],pins).concat(pins),updatedAt:now,
        likedSongs:(p.likedSongs||[]).concat(o.likedSongs||[]).filter(function(g){var k=String(g.trackId);return had[k]?false:(had[k]=true)})};
      if(!old){ // a name that already has a profile keeps its own look and order
        if(p.avatar) d.avatar=p.avatar;
        if(p.banner!=null) d.banner=p.banner;
        d.mixtapeOrder=(p.mixtapeOrder||[]).map(re);d.mixtapeOrderAt=p.mixtapeOrderAt||0;
      }
      var at=p.likedMixtapesAt||{};d.likedMixtapesAt={};
      ch.likes.add.forEach(function(id){if(at[id])d.likedMixtapesAt[re(id)]=at[id]});
      b.set(ref('profiles',lo),d,{merge:true});
      return b.commit(); // all of it or none, so a failure never leaves half behind
    }).then(function(){ls.del(GKEY);return ids});
  }
  function djView(id,u,p){
    var av=(p&&p.avatar||'default:img').split(':');
    return {id:id,name:(u&&u.name)||id,style:(p&&p.style)||'',av:[av[0],av[1]||'dots'],premium:!!(u&&u.premium)};
  }
  return {
    mode:'firebase',
    fb:boot,
    emailFor:emailFor,
    resume:function(){
      var n=ls.get('va.name');if(!n)return Promise.resolve(null);
      return boot().then(function(x){
        var lo=n.toLowerCase();
        return x.F.getDoc(x.F.doc(x.db,'usernames',lo)).then(function(s){
          if(!s.exists()) return null;
          var d=s.data();
          if(d.protected&&!(x.auth.currentUser&&x.auth.currentUser.email===emailFor(lo))) return null;
          if(!d.protected&&!x.auth.currentUser) return null;
          return guestMode(x,lo).then(function(g){guest=g;cur={name:d.name,protected:!!d.protected,premium:!!d.premium};return cur});
        });
      }).catch(function(){return null});
    },
    signIn:function(name,pw){
      var lo=name.toLowerCase();
      return boot().then(function(x){
        var ref=x.F.doc(x.db,'usernames',lo);
        return x.F.getDoc(ref).then(function(s){
          if(s.exists()){
            var d=s.data();
            if(d.protected){
              if(!pw) throw err('need-password','This name is locked. Enter its password.');
              return x.A.signInWithEmailAndPassword(x.auth,emailFor(lo),pw).then(function(){return {user:{name:d.name,protected:true,premium:!!d.premium}}});
            }
            return ensureAuth(x).then(function(){return guestMode(x,lo)}).then(function(g){
              guest=g;
              var notice=g==='edit'?'Editing the Guest DJ default. Every new visitor will see these changes.':g==='sandbox'?'':'This name is shared, so anyone using it can edit its MixTapes.';
              return {user:{name:d.name,protected:false,premium:!!d.premium},notice:notice};
            });
          }
          if(lo==='guestdj') throw err('setup','Guest DJ is not set up in the database yet. See the setup guide.');
          checkName(name);
          if(RESERVED.indexOf(lo)>=0) throw err('reserved','That name is reserved. Try another.');
          return x.F.getDoc(x.F.doc(x.db,'starterDjs',lo)).catch(function(){return null}).then(function(sd){
            if(sd&&sd.exists()) throw err('taken','That name belongs to a DJ on the Rise. Try another.');
            return ensureAuth(x);
          }).then(function(){
            var uid=x.auth.currentUser.uid, data={name:name,protected:!!pw,premium:false,createdAt:Date.now()};
            var link=pw?x.A.linkWithCredential(x.auth.currentUser,x.A.EmailAuthProvider.credential(emailFor(lo),pw)):Promise.resolve();
            if(pw) data.ownerUid=uid;
            return link.then(function(){return x.F.setDoc(ref,data)}).then(function(){return {user:{name:name,protected:!!pw,premium:false}}});
          });
        });
      }).then(function(r){cur=r.user;ls.set('va.name',cur.name);return r});
    },
    guestMode:function(){return guest},
    /* true for a MixTape that is only on this device, so a link to it would open for no one else */
    needsName:function(id){return guest==='sandbox'&&!!sbox().tapes[id]},
    /* -> {user, ids: each moved MixTape's old id -> its id now}. On any failure the visitor is still Guest DJ, with nothing lost */
    claimName:function(name,pw){
      var lo=name.toLowerCase(),was=cur;
      return boot().then(function(x){
        return x.F.getDoc(x.F.doc(x.db,'usernames',lo)).then(function(s){
          var d=s.exists()?s.data():null;
          if(d&&made!==lo){
            if(d.protected&&!pw) throw err('taken','That name is taken. Try another, or enter its password if it\'s yours.');
            if(!d.protected) throw err('taken','That name is taken. Try another.');
          }
          return Fire.signIn(name,pw).then(function(r){
            if(!d) made=lo;
            guest=null;
            return moveGuest(x,lo).then(function(ids){made=null;return {user:r.user,ids:ids}},function(e){
              console.warn(e);throw err('move','Your MixTape didn\'t save. Check your connection and try again.');
            });
          });
        }).catch(function(e){
          cur=was;guest='sandbox';ls.set('va.name',was.name);
          var u=x.auth.currentUser,back=u&&!u.isAnonymous?x.A.signOut(x.auth).then(function(){return ensureAuth(x)}).catch(function(){}):Promise.resolve();
          return back.then(function(){throw e});
        });
      });
    },
    resetGuest:function(){ls.del(GKEY);return Promise.resolve()},
    signOut:function(){ls.del('va.name');cur=null;guest=null;return boot().then(function(x){return x.A.signOut(x.auth)})},
    newId:function(){return 'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,7)},
    load:function(user){
      var lo=user.name.toLowerCase();
      return boot().then(function(x){
        var F=x.F,db=x.db,none=function(){return {docs:[]}};
        return Promise.all([
          F.getDocs(F.collection(db,'playlists')),
          F.getDoc(F.doc(db,'featured','home')),
          F.getDoc(F.doc(db,'profiles',lo)),
          /* every profile, for who liked each MixTape and their avatars; a failure only hides those */
          F.getDocs(F.collection(db,'profiles')).catch(none),
          /* every premium DJ, for the crown beside their name; a failure only hides crowns */
          F.getDocs(F.query(F.collection(db,'usernames'),F.where('premium','==',true))).catch(none),
          /* the starter content; empty or refused until it has been moved here, and then the copies in the people's collections are used */
          F.getDocs(F.collection(db,'starterMixtapes')).catch(none),
          F.getDocs(F.collection(db,'starterDjs')).catch(none),
          guest?F.getDoc(F.doc(db,'profiles',HOST)):null
        ]).then(function(r){
          var likes={},avatars={}; // likes: MixTape id -> ids of the other DJs who like it
          r[3].docs.forEach(function(d){
            if(d.data().avatar) avatars[d.id]=djView(d.id,null,d.data()).av;
            if(d.id===lo||d.id==='guestdj') return; // Guest DJ's likes are everyone's starting point, not a person's
            var l=d.data().likedMixtapes||[];
            l.forEach(function(id,i){if(l.indexOf(id)===i)(likes[id]=likes[id]||[]).push(d.id)});
          });
          var sdj={},moved={};
          r[6].docs.forEach(function(d){sdj[d.id]=d.data()});
          r[5].docs.forEach(function(d){moved[d.id]=1});
          var tapes=r[5].docs.concat(r[0].docs.filter(function(d){return !moved[d.id]})).map(function(d){var v=d.data();return {id:d.id,title:v.name,owner:v.ownerName,songs:v.songs||[],cover:v.cover||[],updated:v.updatedAt||0,desc:v.description||''}});
          var profile=r[2].exists()?r[2].data():null;
          if(guest){
            given=hostDefault(tapes,r[7].exists()?r[7].data():null);
            profile=Object.assign({},profile,{likedMixtapes:given.likes.slice(),pinnedMixtapes:given.pins.slice()});
          }
          if(guest==='sandbox'){
            /* lay this visitor's own Guest DJ changes over the shared default */
            var sb=sbox();
            Object.keys(sb.tapes).forEach(function(id){
              var t=sb.tapes[id];
              tapes=tapes.filter(function(x){return !(x.id===id&&x.owner===lo)});
              if(t&&!tapes.some(function(x){return x.id===id}))tapes.push({id:id,title:t.name,owner:lo,songs:t.songs||[],cover:t.cover||[],updated:t.updatedAt||0,desc:t.description||''});
            });
            /* newest like first, newest pin last, as everywhere else */
            var ch=sboxChanges(sb),at=(sb.profile||{}).likedMixtapesAt||{};
            profile=Object.assign(profile,sb.profile,{
              likedMixtapes:ch.likes.add.concat(without(given.likes,ch.likes.add.concat(ch.likes.drop))).sort(function(a,b){return (at[b]||0)-(at[a]||0)}),
              pinnedMixtapes:without(given.pins,ch.pins.add.concat(ch.pins.drop)).concat(ch.pins.add)});
          }
          var feat=r[1].exists()?r[1].data():{};
          var names=feat.djsOnTheRise||[];
          return Promise.all(names.map(function(n){
            if(sdj[n]) return djView(n,sdj[n],sdj[n]);
            return Promise.all([F.getDoc(F.doc(db,'usernames',n)),F.getDoc(F.doc(db,'profiles',n))]).then(function(z){
              return djView(n,z[0].exists()?z[0].data():null,z[1].exists()?z[1].data():null);
            });
          })).then(function(djs){
            return {tapes:tapes,mine:null,profile:profile,given:guest?given.likes:[],givenAt:guest?given.at:{},hot:feat.hotMixtapes||[],djs:djs,likes:likes,avatars:avatars,premium:r[4].docs.map(function(d){return d.id}).concat(Object.keys(sdj).filter(function(n){return sdj[n].premium}))};
          });
        });
      });
    },
    saveTape:function(t){
      var lo=cur.name.toLowerCase();
      if(guest==='sandbox'){var sb=sbox();sb.tapes[t.id]={name:t.name,description:t.description||'',createdAt:t.createdAt||Date.now(),updatedAt:Date.now(),songs:t.songs,cover:t.cover||[]};return sboxSave(sb)}
      return boot().then(function(x){return x.F.setDoc(x.F.doc(x.db,'playlists',t.id),{name:t.name,description:t.description||'',ownerName:lo,createdAt:t.createdAt||Date.now(),updatedAt:Date.now(),songs:t.songs,cover:t.cover||[]})});
    },
    deleteTape:function(id){
      if(guest==='sandbox'){var sb=sbox();sb.tapes[id]=null;return sboxSave(sb)}
      return boot().then(function(x){return x.F.deleteDoc(x.F.doc(x.db,'playlists',id))})},
    saveProfile:function(p){
      var lo=cur.name.toLowerCase();
      if(guest){
        p=Object.assign({},p);
        var likes=p.likedMixtapes||[],pins=p.pinnedMixtapes||[];
        delete p.likedMixtapes;delete p.pinnedMixtapes; // these come from HOST
        if(guest==='edit') delete p.likedMixtapesAt;
      }
      if(guest==='sandbox'){
        var sb=sbox(),was=sboxChanges(sb);
        sb.likes=changes(likes,given.likes,was.likes);sb.pins=changes(pins,given.pins,was.pins);
        sb.profile=Object.assign({},p,{updatedAt:Date.now()});
        return sboxSave(sb);
      }
      return boot().then(function(x){var d=Object.assign({},p,{updatedAt:Date.now()});return x.F.setDoc(x.F.doc(x.db,'profiles',lo),d,{merge:true})});
    },
    /* Delete account: the name's MixTapes, then its profile, then the name, each its own write, because the rules read the name to allow
       the others. A failure partway can just be tried again. A locked name also needs its password, to delete its login. */
    deleteAccount:function(pw){
      if(!cur||guest) return Promise.reject(err('no-delete','Guest DJ isn\'t an account, so there is nothing to delete.'));
      var lo=cur.name.toLowerCase(),locked=cur.protected;
      if(lo===HOST) return Promise.reject(err('no-delete','DJDustin can\'t be deleted from the app.'));
      if(locked&&!pw) return Promise.reject(err('need-password','Enter your password to delete this name.'));
      return boot().then(function(x){
        var F=x.F,db=x.db;
        var re=locked?x.A.reauthenticateWithCredential(x.auth.currentUser,x.A.EmailAuthProvider.credential(emailFor(lo),pw)):Promise.resolve();
        return re.then(function(){return F.getDocs(F.query(F.collection(db,'playlists'),F.where('ownerName','==',lo)))})
          .then(function(s){return Promise.all(s.docs.map(function(d){return F.deleteDoc(d.ref)}))})
          .then(function(){return F.deleteDoc(F.doc(db,'profiles',lo))})
          .then(function(){return F.deleteDoc(F.doc(db,'premiumRequests',lo))})
          .then(function(){return F.deleteDoc(F.doc(db,'usernames',lo))})
          .then(function(){return locked?x.A.deleteUser(x.auth.currentUser):null})
          .then(function(){ls.del('va.name');cur=null;guest=null;return x.A.signOut(x.auth).catch(function(){})});
      });
    },
    /* r: {kind:'mixtape'|'dj', target: its id, owner, title, reason, note} */
    report:function(r){
      return boot().then(function(x){return ensureAuth(x).then(function(){
        return x.F.addDoc(x.F.collection(x.db,'reports'),{kind:r.kind,target:String(r.target).slice(0,100),owner:String(r.owner||'').slice(0,40),
          title:String(r.title||'').slice(0,120),reason:r.reason,note:String(r.note||'').slice(0,300),by:cur?cur.name.toLowerCase().slice(0,40):'',at:Date.now()});
      })});
    },
    /* Premium requests, one document per DJ name. r: {real, email, reason} */
    askPremium:function(r){
      if(!cur||cur.name.toLowerCase()==='guestdj') return Promise.reject(err('no-premium','Guest DJ is shared, so it can\'t have Premium. Make your own DJ name first.'));
      return boot().then(function(x){return ensureAuth(x).then(function(){
        var d={name:cur.name,real:r.real.slice(0,80),email:r.email.slice(0,120),reason:r.reason.slice(0,500),locked:!!cur.protected,uid:x.auth.currentUser.uid,at:Date.now()};
        return x.F.setDoc(x.F.doc(x.db,'premiumRequests',cur.name.toLowerCase()),d).then(function(){return d});
      })});
    },
    /* the request this person has waiting, or null. One sent by someone else using the same open name can't be read, and counts as none */
    myPremium:function(){
      return boot().then(function(x){return x.F.getDoc(x.F.doc(x.db,'premiumRequests',cur.name.toLowerCase()))})
        .then(function(s){return s.exists()?s.data():null}).catch(function(){return null});
    },
    /* admin only: calls back with every request, oldest first, now and whenever one comes or goes. Returns a function that stops it */
    watchPremium:function(cb){
      var off=null,done=false;
      boot().then(function(x){
        if(done) return;
        off=x.F.onSnapshot(x.F.collection(x.db,'premiumRequests'),function(s){
          if(!done)cb(s.docs.map(function(d){return Object.assign({},d.data(),{id:d.id})}).sort(function(a,b){return (a.at||0)-(b.at||0)}));
        },function(e){console.warn('Premium requests did not load',e)});
      }).catch(function(e){console.warn('Premium requests did not load',e)});
      return function(){done=true;if(off)off()};
    },
    /* admin only. yes: give the name Premium; either way the request goes. undo puts both back. Both writes happen or neither does */
    answerPremium:function(r,yes,undo){
      return boot().then(function(x){
        var F=x.F,b=F.writeBatch(x.db),req=F.doc(x.db,'premiumRequests',r.id),d=Object.assign({},r);delete d.id;
        if(yes) b.update(F.doc(x.db,'usernames',r.id),{premium:!undo});
        if(undo) b.set(req,d); else b.delete(req);
        return b.commit();
      });
    },
    /* custom MixTape covers: small JPEGs kept as text in Firestore (Cloud Storage needs a paid plan). The rules let only an admin write them */
    isAdmin:function(){return boot().then(adminCheck).catch(function(){return false})},
    loadCovers:function(){return boot().then(function(x){return x.F.getDocs(x.F.collection(x.db,'covers'))}).then(function(r){var o={};r.docs.forEach(function(d){o[d.id]=d.data().img});return o})},
    saveCover:function(id,img){return boot().then(function(x){return x.F.setDoc(x.F.doc(x.db,'covers',id),{img:img,updatedAt:Date.now()})})},
    deleteCover:function(id){return boot().then(function(x){return x.F.deleteDoc(x.F.doc(x.db,'covers',id))})}
  };
})();

w.VAStore=FB_ON?Fire:Local;
w.VAStore.RESERVED=RESERVED;
w.VAStore.orderTapes=orderTapes;
w.VAStore.emailFor=emailFor;
})(window);
