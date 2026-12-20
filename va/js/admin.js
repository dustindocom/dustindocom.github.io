(function(){
'use strict';
var $=function(s){return document.querySelector(s)};
var S=window.VAStore, X=null, logEl=$('#log'), first=true;
function log(m,cls){
  if(first){logEl.textContent='';first=false}
  var d=document.createElement('div');if(cls)d.className=cls;d.textContent=m;logEl.appendChild(d);logEl.scrollTop=logEl.scrollHeight;
}
if(S.mode!=='firebase'){$('#nocfg').hidden=false;$('#box').hidden=true;return}
var busy=function(on){['#go','#check','#seed','#unseed','#move','#clean','#addsongs'].forEach(function(s){$(s).disabled=on})};
var run=function(fn){busy(true);return Promise.resolve().then(fn).catch(function(e){log('Failed: '+(e&&e.code?e.code+' · ':'')+(e&&e.message||e),'bad')}).then(function(){busy(false)})};
var snap=function(s){return {trackId:s.id,title:s.t,artist:s.a,artworkUrl:s.art||'',genre:s.g||'pop'}};

/* the page shows only the password box until it signs in as DJDustin. The same sign-in is what the app uses, so Open VA needs no second login */
var say=function(m){var p=$('#gatemsg');p.textContent=m||'';p.hidden=!m};
$('#go').onclick=function(){
  if(!$('#pw').value){say('Enter the password.');$('#pw').focus();return}
  say('');busy(true);
  S.fb().then(function(x){
    return x.A.signInWithEmailAndPassword(x.auth,S.emailFor('djdustin'),$('#pw').value).then(function(){
      X=x;$('#pw').value='';$('#box').hidden=true;$('#admin').hidden=false;
      log('Signed in as DJDustin ('+x.auth.currentUser.uid+').','ok');
      loadReports();
    });
  }).catch(function(e){
    var c=e&&e.code||'';
    say(/invalid-credential|wrong-password|user-not-found|missing-password/.test(c)?'Wrong password.':/too-many-requests/.test(c)?'Too many tries. Wait a few minutes, then try again.':'Could not sign in: '+(e&&e.message||e));
    $('#pw').select();
  }).then(function(){busy(false)});
};
/* Reports sent from the app, newest first. Built with textContent, since everything in them was typed by someone else */
var WHY={offensive:'Hateful or offensive',sexual:'Sexual or graphic',harassment:'Harassment or bullying',spam:'Spam or misleading',other:'Something else'};
var el=function(tag,txt,cls){var e=document.createElement(tag);if(txt!=null)e.textContent=txt;if(cls)e.className=cls;return e};
function loadReports(){
  var F=X.F,db=X.db,box=$('#reports');
  box.textContent='Loading…';box.className='muted';
  return F.getDocs(F.collection(db,'reports')).then(function(s){
    var list=s.docs.map(function(d){return Object.assign({id:d.id},d.data())}).sort(function(a,b){return (b.at||0)-(a.at||0)});
    $('#repcount').textContent=list.length?'('+list.length+')':'';
    box.textContent='';box.className='';
    if(!list.length){box.appendChild(el('p','No reports. Nothing to review.','muted'));return}
    list.forEach(function(r){box.appendChild(reportRow(r))});
  }).catch(function(e){box.textContent='Could not read reports: '+(e&&e.code||e&&e.message||e)+'. Publish the current firebase/firestore.rules.';box.className='bad'});
}
function reportRow(r){
  var F=X.F,db=X.db,d=el('div',null),tape=r.kind==='mixtape',starter=/^premade-/.test(r.target)||VASeed.DJS.some(function(x){return x.id===(tape?r.owner:r.target)});
  d.style.cssText='border-top:1px solid var(--line);padding:10px 0';
  var h=el('div',null);
  h.appendChild(el('b',(tape?'MixTape ':'DJ ')+'"'+(r.title||r.target)+'"'));
  if(tape&&r.owner)h.appendChild(el('span',' by '+r.owner,'muted'));
  if(tape){var a=el('a',' Open');a.href='index.html?tape='+encodeURIComponent(r.target);a.target='_blank';a.rel='noopener';a.style.color='inherit';h.appendChild(a)}
  d.appendChild(h);
  d.appendChild(el('div',(WHY[r.reason]||r.reason)+' · reported by '+(r.by||'someone')+' · '+(r.at?new Date(r.at).toLocaleString():''),'note muted'));
  if(r.note)d.appendChild(el('div','"'+r.note+'"','note'));
  var btn=function(label,ghost,fn){var b=el('button',label,ghost?'ghost':'');b.onclick=function(){run(function(){return fn().then(function(){return F.deleteDoc(F.doc(db,'reports',r.id))}).then(loadReports)})};d.appendChild(b)};
  btn('Dismiss',true,function(){log('Dismissed the report on "'+(r.title||r.target)+'".');return Promise.resolve()});
  if(starter){d.appendChild(el('div','Starter content: change it in the app\'s files.','note muted'));return d}
  if(tape)btn('Delete MixTape',false,function(){
    if(!confirm('Delete the MixTape "'+(r.title||r.target)+'" for good?')) return Promise.reject(new Error('Nothing was deleted.'));
    return F.deleteDoc(F.doc(db,'playlists',r.target)).then(function(){log('Deleted the MixTape "'+(r.title||r.target)+'".','ok')});
  });
  var who=tape?r.owner:r.target;
  if(who&&who!=='djdustin'&&who!=='guestdj')btn('Delete DJ '+who,false,function(){
    if(!confirm('Delete the DJ name "'+who+'", its profile and all its MixTapes for good?')) return Promise.reject(new Error('Nothing was deleted.'));
    return F.getDocs(F.query(F.collection(db,'playlists'),F.where('ownerName','==',who))).then(function(s){
      return Promise.all(s.docs.map(function(x){return F.deleteDoc(x.ref)})).then(function(){return s.size});
    }).then(function(n){
      return F.deleteDoc(F.doc(db,'profiles',who)).then(function(){return F.deleteDoc(F.doc(db,'usernames',who))}).then(function(){log('Deleted DJ '+who+' and '+n+' MixTape'+(n===1?'':'s')+'.','ok')});
    });
  });
  return d;
}
$('#repreload').onclick=function(){run(loadReports)};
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
    return {names:names,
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

/* after songs or DJs are added to the starter files: put them in the database too. First the songs. Only the song list changes, and only on MixTapes that
   still hold nothing but songs from the file; names, descriptions, likes, covers and the Home lists stay. Copies not moved yet get them as well.
   Then DJs the database doesn't have, each with all their MixTapes. The DJ is written last, so a run that stops halfway can be repeated, and
   a MixTape you deleted from a DJ who is already there never comes back. A starter MixTape whose name differs from the file only by emoji takes the file's name */
var noEmoji=function(s){return String(s||'').replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}\uFE0F\u200D]/gu,'').replace(/\s+/g,' ').trim()};
$('#addsongs').onclick=function(){run(function(){
  var F=X.F,db=X.db,by={},names=[];VASeed.SONGS.forEach(function(s){by[s.id]=s});
  return Promise.all([readAll('starterMixtapes').catch(function(){return {}}),oldStarter(),readAll('starterDjs').catch(function(){return {}})]).then(function(r){
    var old={},todo=[],kept=[],found=0,there={},now=Date.now();r[1].djs.forEach(function(d){there[d.id]=1});r[1].tapes.forEach(function(t){old[t.id]=t.data});
    VASeed.SPEC.forEach(function(sp){
      var id='premade-'+sp[0],want=sp[5].map(String),hit=false;
      [['starterMixtapes',r[0][id]],['playlists',old[id]]].forEach(function(c){
        if(!c[1]) return;
        hit=true;
        if(c[1].name!==sp[1]&&noEmoji(c[1].name)===noEmoji(sp[1])) names.push({c:c[0],id:id,name:sp[1]});
        var has=(c[1].songs||[]).map(function(s){return String(s.trackId)});
        if(!has.every(function(x){return want.indexOf(x)>=0})){if(want.length>has.length)kept.push(c[1].name)}
        else if(want.length>has.length) todo.push({c:c[0],id:id,n:want.length-has.length,songs:want.map(function(x){return snap(by[x])})});
      });
      if(hit) found++;
    });
    if(!found){log('No starter MixTapes in the database. Press "Load starter data" first.','warn');return}
    if(kept.length) log('Left alone, because their songs were changed in the database: '+kept.filter(function(x,i){return kept.indexOf(x)===i}).join(', '),'warn');
    var missing=VASeed.DJS.filter(function(d){return !r[2][d.id]&&!there[d.id]}),taken=missing.filter(function(d){return r[1].names[d.id]});
    var djs=missing.filter(function(d){return taken.indexOf(d)<0}),isNew={};djs.forEach(function(d){isNew[d.id]=1});
    var tapes=VASeed.SPEC.map(function(sp,i){return {sp:sp,at:now-i}}).filter(function(t){return isNew[t.sp[2]]});
    if(taken.length) log('Skipped, because someone signed up with the name: '+taken.map(function(d){return d.name}).join(', '),'warn');
    if(!todo.length&&!djs.length&&!names.length){log('Nothing to add: every starter DJ and song is in the database.','ok');return}
    return inTurns(names,function(t){return F.setDoc(F.doc(db,t.c,t.id),{name:t.name},{merge:true})}).then(function(){
      if(names.length) log('Updated the emoji in '+names.length+' starter MixTape names.','ok');
      return inTurns(todo,function(t){return F.setDoc(F.doc(db,t.c,t.id),{songs:t.songs},{merge:true})}).then(function(){
      if(!todo.length) return;
      var one={};todo.forEach(function(t){one[t.id]=t.n});var ids=Object.keys(one);
      log('Added '+ids.reduce(function(a,id){return a+one[id]},0)+' songs to '+ids.length+' starter MixTapes.','ok');
    })}).then(function(){
      if(!djs.length) return;
      log('Adding '+djs.length+' DJs and '+tapes.length+' MixTapes\u2026');
      return inTurns(tapes,function(t){
        return F.setDoc(F.doc(db,'starterMixtapes','premade-'+t.sp[0]),{name:t.sp[1],description:'',ownerName:t.sp[2],tags:t.sp[3].slice(),createdAt:t.at,updatedAt:t.at,songs:t.sp[5].map(function(id){return snap(by[id])})});
      }).then(function(){return inTurns(djs,function(d){
        return F.setDoc(F.doc(db,'starterDjs',d.id),{name:d.name,premium:!!d.premium,style:d.style,avatar:d.av[0]+':'+d.av[1],banner:0,createdAt:now,updatedAt:now});
      })}).then(function(){log('Added '+djs.length+' DJs and '+tapes.length+' MixTapes: '+djs.map(function(d){return d.name}).join(', '),'ok')});
    });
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
