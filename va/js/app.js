(function(){
'use strict';
/* ---------- helpers ---------- */
var $=function(s,r){return (r||document).querySelector(s)};
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var dn=function(n){n=n==null?'':String(n);return n.toLowerCase()==='djdustin'?'DJDustin':n};
var TONES={rose:['#8E6A66','#6F514E'],sage:['#5F7A67','#475E50'],slate:['#566B80','#3F5164'],ochre:['#7F6A40','#615130'],mauve:['#73607F','#584864'],clay:['#94604A','#744A38'],graphite:['#5B5F66','#43474D'],teal:['#4F7476','#3A5859'],sand:['#86745E','#675948']};
var art=function(k){return 'background:linear-gradient(145deg,'+TONES[k][0]+','+TONES[k][1]+')'};
var AVK=function(k,kind){
  if(kind==='img') return 'background:url(img/avatar-'+k+'.svg) center/cover no-repeat,#fff';
  var c1=TONES[k][0],c2=TONES[k][1];
  var m={
    rings:'repeating-radial-gradient(circle at 50% 50%,'+c1+' 0 7px,'+c2+' 7px 14px)',
    stripes:'repeating-linear-gradient(135deg,'+c1+' 0 9px,'+c2+' 9px 18px)',
    dots:'radial-gradient(circle at 50% 50%,#F4F1EA 0 9%,transparent 10%),radial-gradient(circle at 50% 50%,'+c2+' 0 55%,'+c1+' 56%)',
    split:'linear-gradient(90deg,'+c1+' 50%,'+c2+' 50%)',
    record:'radial-gradient(circle at 50% 50%,'+c1+' 0 14%,transparent 15%),repeating-radial-gradient(circle at 50% 50%,#15171B 0 3px,#1E2126 3px 6px)'
  };
  return 'background:'+m[kind];
};
var BANNERS=[
  function(){return 'background:repeating-linear-gradient(120deg,#566B80 0 22px,#3F5164 22px 44px)'},
  function(){return 'background:radial-gradient(circle at 20% 30%,#94604A 0 12%,transparent 13%),radial-gradient(circle at 70% 60%,#744A38 0 20%,transparent 21%),#8E6A66'},
  function(){return 'background:repeating-radial-gradient(circle at 80% 120%,#4F7476 0 16px,#3A5859 16px 32px)'},
  function(){return 'background:linear-gradient(135deg,#5B5F66 0 50%,#43474D 50% 100%)'}
];
/* is a white logo easier to read than a black one on this banner? Goes by the average brightness of the banner's colors */
function bannerDark(css){
  var hex=css.match(/#[0-9a-f]{6}/gi)||[],sum=0;
  hex.forEach(function(h){[.2126,.7152,.0722].forEach(function(w,i){sum+=w*Math.pow(parseInt(h.substr(1+i*2,2),16)/255,2.2)})});
  return !hex.length||sum/hex.length<.18; // .18: where white and black have the same contrast
}
var AVPRESETS=[['default','img'],['logo','img'],['rose','rings'],['teal','stripes'],['ochre','record'],['clay','dots'],['sage','split'],['slate','rings'],['mauve','stripes'],['graphite','dots']];
 
var LOGO=function(w,h){return '<svg viewBox="4 2 261 179" width="'+w+'" height="'+h+'" fill="var(--accent)" fill-rule="evenodd" role="img" aria-label="Various Artists by DD">'+
'<path d="M182.89,147.16c.41.67.61,1.43.61,2.26,0,.78-.2,1.51-.61,2.17s-.97,1.19-1.69,1.57c.85.29,1.55.82,2.11,1.58.56.77.84,1.62.84,2.54,0,.83-.21,1.6-.62,2.3-.42.7-.97,1.25-1.66,1.63-.35.19-.74.34-1.18.43s-1.01.14-1.73.14h-7.01v-16.7h6.67c1.06,0,1.9.16,2.52.48.75.38,1.33.91,1.74,1.58v.02ZM182.13,151.21c.34-.54.5-1.14.5-1.8,0-.74-.19-1.38-.58-1.93-.38-.55-.87-.96-1.46-1.21-.45-.19-1.2-.29-2.26-.29h-5.52v6.86h5.95c.83,0,1.5-.13,1.99-.38.58-.29,1.03-.7,1.37-1.25h.01ZM182.75,159.22c.35-.58.53-1.22.53-1.91s-.18-1.37-.55-1.96c-.37-.58-.86-1.02-1.49-1.31-.48-.22-1.13-.34-1.94-.34h-6.48v7.22h6.17c.61,0,1.09-.03,1.44-.1s.66-.16.91-.29c.59-.3,1.06-.75,1.42-1.33v.02Z"/>'+
'<path d="M189.64,145.09l5.93,8.93,5.88-8.93h1.06l-6.5,9.86v6.84h-.89v-6.84l-6.53-9.86h1.06,0Z"/>'+
'<path d="M225.06,161.8v-16.7h6.22c1.22,0,2.34.3,3.37.91s1.85,1.43,2.46,2.46c.61,1.03.91,2.16.91,3.37v3.22c0,1.22-.3,2.34-.91,3.37s-1.43,1.85-2.46,2.46c-1.03.61-2.16.91-3.37.91h-6.22Z"/>'+
'<path d="M242.82,161.8v-16.7h6.22c1.22,0,2.34.3,3.37.91s1.85,1.43,2.46,2.46c.61,1.03.91,2.16.91,3.37v3.22c0,1.22-.3,2.34-.91,3.37s-1.43,1.85-2.46,2.46c-1.03.61-2.16.91-3.37.91h-6.22Z"/>'+
'<path d="M54.88,134.33h47.82L178.19,3.59h-12.7l-69.15,119.74L53.05,48.33H5.23l49.65,86ZM83.9,122.82h-16.97L29.98,58.82h16.97s36.95,64,36.95,64Z"/>'+
'<path d="M213.48,48.33h-47.77l-75.49,130.74h12.7l69.15-119.74,43.29,75h47.77l-49.65-86h0ZM184.5,59.84h16.97l36.95,64h-16.97s-36.95-64-36.95-64Z"/>'+
'<path d="M171.95,91.61c-10.68,0-19.33,8.65-19.33,19.33s8.65,19.33,19.33,19.33,19.33-8.65,19.33-19.33-8.65-19.33-19.33-19.33ZM171.95,117.47c-3.61,0-6.53-2.92-6.53-6.53s2.92-6.53,6.53-6.53,6.53,2.92,6.53,6.53-2.92,6.53-6.53,6.53Z"/></svg>'};
 
var P={
  home:'M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  charts:'M5 20V10M12 20V4M19 20v-7',
  x:'M6 6l12 12M18 6 6 18',
  crate:'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm9 16-4-4',
  me:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-8 9c0-4 3.6-6 8-6s8 2 8 6',
  heart:'M12 21s-8-5.2-8-11a4.6 4.6 0 0 1 8-3 4.6 4.6 0 0 1 8 3c0 5.8-8 11-8 11z',
  pin:'M12 17v5M9 3h6l-1 6 3 3v2H7v-2l3-3z',
  pencil:'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',
  plus:'M12 5v14M5 12h14',
  back:'M15 5l-7 7 7 7',
  check:'M5 12.5l4.5 4.5L19 7.5',
  gear:'M9.66 5.19L10.17 2.58A9.6 9.6 0 0 1 13.83 2.58L14.34 5.19A7.2 7.2 0 0 1 15.16 5.53L17.37 4.04A9.6 9.6 0 0 1 19.96 6.63L18.47 8.84A7.2 7.2 0 0 1 18.81 9.66L21.42 10.17A9.6 9.6 0 0 1 21.42 13.83L18.81 14.34A7.2 7.2 0 0 1 18.47 15.16L19.96 17.37A9.6 9.6 0 0 1 17.37 19.96L15.16 18.47A7.2 7.2 0 0 1 14.34 18.81L13.83 21.42A9.6 9.6 0 0 1 10.17 21.42L9.66 18.81A7.2 7.2 0 0 1 8.84 18.47L6.63 19.96A9.6 9.6 0 0 1 4.04 17.37L5.53 15.16A7.2 7.2 0 0 1 5.19 14.34L2.58 13.83A9.6 9.6 0 0 1 2.58 10.17L5.19 9.66A7.2 7.2 0 0 1 5.53 8.84L4.04 6.63A9.6 9.6 0 0 1 6.63 4.04L8.84 5.53A7.2 7.2 0 0 1 9.66 5.19ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
  trash:'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
  down:'M6 9l6 6 6-6',
  up:'M6 15l6-6 6 6',
  note:'M9 18V6l10-2v12M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3zm10-2a3 3 0 1 1-3-3 3 3 0 0 1 3 3z',
  logout:'M10 4H5v16h5M15 8l4 4-4 4M19 12H9',
  user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-8 9c0-4 3.6-6 8-6s8 2 8 6',
  image:'M4 5h16v14H4zM4 16l4.5-4.5 4 4 2.5-2.5 5 5M15.5 9.5h.01',
  share:'M13.5 4.5 21 11l-7.5 6.5v-4C8.5 13.5 5.3 15 3 19c.6-6 4-10.2 10.5-10.5z',
  tape:'M3 6h18v12H3zM8.5 13.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM15.5 13.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z',
  tapes:'M4.5 5h15A2.5 2.5 0 0 1 22 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-15A2.5 2.5 0 0 1 2 16.5v-9A2.5 2.5 0 0 1 4.5 5zM8 12.8a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6zM16 12.8a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6zM6.5 19l1.4-3h8.2l1.4 3', // the MixTapes tab
  link:'M9 15l6-6M11 6l.46-.54a5 5 0 0 1 7.07 7.07L18 13M13 18l-.4.53a5 5 0 0 1-7.13-7.07L6 11',
  chat:'M4 5h16v11H9.5L5 20v-4H4z',
  mail:'M3 6h18v12H3zM3.5 7l8.5 6 8.5-6',
  wa:'M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9zM9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1',
  fb:'M7 10v4h3v7h4v-7h3l1-4h-4V8a1 1 0 0 1 1-1h3V3h-3a5 5 0 0 0-5 5v2z',
  xcom:'M4 4l11.73 16H20L8.27 4zM4 20l6.77-6.77M13.23 10.77 20 4',
  brush:'M4 20c3 0 5-1 5-3a3 3 0 0 0-3-3c-2 0-2 3-2 6zM9 14 20 3l1 1-11 11',
  flag:'M5 21V4M5 4h12l-2.5 4.5L17 13H5',
  block:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM5.6 5.6l12.8 12.8'
};
var ic=function(n,s,o){o=o||{};s=s||22;return '<svg viewBox="0 0 24 24" width="'+s+'" height="'+s+'" fill="'+(o.fill||'none')+'" stroke="'+(o.nostroke?'none':'currentColor')+'" stroke-width="'+(o.sw||1.8)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+P[n]+'"/></svg>'};
var PLAY='<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
var PAUSE='<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
var NEXT='<svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true"><path d="M6 5l10 7-10 7zM18 5h2v14h-2z"/></svg>';
var PREV='<svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true"><path d="M18 5L8 12l10 7zM4 5h2v14H4z"/></svg>';
/* premium DJ badge: yellow crown, orange outline and band, red gems. Sized in em so it follows the name beside it */
var CROWN='<svg class="crown" viewBox="0 0 24 20" role="img" aria-label="Premium DJ"><path d="M3.6 14.5 2 5.6l5.4 3.6L12 2.6l4.6 6.6L22 5.6l-1.6 8.9z" fill="#FFD02E" stroke="#F08A12" stroke-width="1.5" stroke-linejoin="round"/><rect x="3" y="14" width="18" height="5" rx="1.4" fill="#F08A12"/><g fill="#E0242F"><circle cx="2.2" cy="5" r="1.7"/><circle cx="12" cy="2.2" r="1.9"/><circle cx="21.8" cy="5" r="1.7"/><path d="m12 8.6 2 2.4-2 2.4-2-2.4z"/></g></svg>';
var DOTS='<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>';
 
/* ---------- data (all names are made up) ---------- */
var G={pop:'Pop / Indie',rock:'Rock / Alt',rnb:'R&B / Soul',elec:'Electronic',jazz:'Jazz / Funk / Blues',hip:'Hip-Hop',lat:'Latin',afro:'Afrobeats / Reggae',ctry:'Country / Folk'};
var GORDER=['hip','rnb','elec','pop','rock','ctry','lat','jazz','afro'];
/* Genre chips go most-listened first: the Last.fm listeners of all of a genre's songs in the library, added up. Worked out
   again whenever the library grows. Ties, and the sample data (no counts), keep GORDER. */
var GPOP={v:-1,list:GORDER};
function genreOrder(){
  if(GPOP.v===SONGS.length) return GPOP.list;
  var l={};SONGS.forEach(function(x){l[x.g]=(l[x.g]||0)+(x.ls||0)});
  return (GPOP={v:SONGS.length,list:GORDER.slice().sort(function(a,b){return (l[b]||0)-(l[a]||0)})}).list;
}
var TONE_G={pop:'rose',rock:'graphite',rnb:'clay',elec:'teal',jazz:'slate',hip:'ochre',lat:'mauve',afro:'sage',ctry:'sand'};
var RAW=[
['pop','Marigold Static','Tin Cathedral'],['pop','Glass Hours','Oona Vale'],['rock','Low Tide Radio','The Quiet Parade'],
['rnb','Copper Sky','Hollow Fern'],['elec','Satellite Lullaby','Juno Marsh'],['jazz','Paper Moons','Delphine Arc'],
['pop','Sugar Weather','Pastel Harbor'],['pop','Hello Daylight','Rue & the Lanterns'],['pop','Kites at Noon','Maren Finch'],
['rock','Rust Belt Hymn','Cinder Row'],['rock','Static Bloom','Kid Lantern'],['rock','Loud Weather','Hexwood'],['rock','Highway Ghosts','The Sparrow Club'],
['rnb','Slow Dissolve','Ivy Marlowe'],['rnb','Dusk Letters','Nia Calder'],['rnb','Tender Static','Amara Voss'],['rnb','Honey Clock','Lou Bellamy'],
['elec','Warehouse Pulse','Grid Theory'],['elec','4AM Platform','Neon Almanac'],['elec','Tunnel Light','Kasper Wren'],['elec','Afterglow Loop','Deep Orchard'],
['jazz','Blue Corridor','Quartet Nine'],['jazz','Midnight Groove Club','The Brass Parlor'],['jazz','Slow Elevator','Ona Reyes'],['jazz','Funk Drawer','Sunday Fellas'],
['hip','Concrete Poetry','Riko Vance'],['hip','Golden Ticket','Marlo B.'],['hip','Backpack Anthem','The Cipher Club'],['hip','Rooftop Freestyle','Ace Delano'],['hip','Vinyl Sermon','Judge Mercer'],
['lat','Verano Eterno','Luz Marina'],['lat','Bailamos Tarde','Los Faroles'],['lat','Corazón de Neón','Sol Ibarra'],['lat','Noche de Cumbia','Río Tamarindo'],['lat','Calor','Dani Castell'],
['afro','Lagos Lights','Tunde Ade'],['afro','Palm Wine Sunday','Ama Serwaa'],['afro','Accra Nights','Yaw Fontaine'],['afro','Sunset Highlife','Ndidi Okoro'],['afro','Dancehall Rain','Zuri Blake']
];
/* SONGS = the catalog used for charts and the premade MixTapes. CAT = every song the app has seen (charts, search, MixTapes). */
var SAMPLE=RAW.map(function(r,i){return {id:'p'+i,g:r[0],t:r[1],a:r[2],tone:TONE_G[r[0]],hot:100-((i*37)%61)}});
var SONGS=SAMPLE.slice(),CAT={},CHARTS={all:[],updated:null,live:false};
SAMPLE.forEach(function(x){CAT[x.id]=x});
/* songs on the starter MixTapes; previews are looked up on first play, like any saved song */
VASeed.SONGS.forEach(function(s){if(!CAT[s.id])CAT[s.id]={id:s.id,t:s.t,a:s.a,g:s.g,art:s.art,tone:TONE_G[s.g]||'graphite',prev:'',url:'',al:s.al||0,an:s.an||'',oa:s.al?1:0}});
var SB=function(id){return CAT[id]};
var sart=function(x){return x&&x.art?"background:url('"+x.art+"') center/cover no-repeat,"+art(x.tone||'graphite').slice(11):art(x?x.tone:'graphite')};
 
var DJS=VASeed.DJS.slice(), RISE=VASeed.RISE.slice();
var PREM={}; /* premium DJ ids from the database, including DJs who aren't in DJS */
var DB=function(id){for(var i=0;i<DJS.length;i++)if(DJS[i].id===id)return DJS[i]};
 
/* ---------- state ---------- */
var S={
  user:null,tab:'home',stack:[],sheet:null,pop:false,
  liked:{},
  tapes:[],
  blocked:[],hidden:[], // blocked: DJ ids you blocked; hidden: their MixTapes, kept out of S.tapes so they show nowhere
  likedTapes:[],likedAt:{},likes:{},avatars:{},given:[],givenAt:{}, // likedAt: when you liked each MixTape; given: the liked MixTapes Guest DJ starts with, givenAt: their times
  pinned:[],order:[],orderAt:0, // order: your MixTapes' ids as you dragged them on the Me page, empty until you do; orderAt: when you last did
  asked:null,inbox:[], // asked: your own waiting Premium request; inbox: everyone's, only when signed in as DJDustin
  hot:[],booting:true,sg:{items:[],active:-1,open:false},
  playing:null,isPlaying:false,prog:0,
  vt:'light',chartL:'hot',chartG:'all',chartE:'all',chartD:[],chartS:[],chartN:50,popG:'all',popD:[],popS:[],digG:[],digS:{},crateQ:'',meTab:'tapes',xCount:2341,xMuted:true,
  avatar:0,banner:0,newName:false,admin:false
};
var CTX={};
var DESC_MAX=150; // also enforced by firestore.rules
var uid=0;
 
/* ---------- storage ---------- */
var Store=window.VAStore;
var RECENT=[];try{RECENT=JSON.parse(localStorage.getItem('va.recent')||'[]')}catch(e){}
function addRecent(q){
  q=(q||'').trim(); if(q.length<2) return;
  RECENT=[q].concat(RECENT.filter(function(x){return x.toLowerCase()!==q.toLowerCase()})).slice(0,8);
  try{localStorage.setItem('va.recent',JSON.stringify(RECENT))}catch(e){}
}
function clearRecent(){RECENT=[];try{localStorage.removeItem('va.recent')}catch(e){}}
function snap(id){var x=SB(id);if(!x)return null;var o={trackId:String(id),title:x.t,artist:x.a,artworkUrl:x.art||'',genre:x.g||'pop'},y=songYear(id);if(y)o.year=y;return o}
function unsnap(o){
  var id=String(o.trackId);
  if(!CAT[id]) CAT[id]={id:id,t:o.title,a:o.artist,art:o.artworkUrl||'',g:o.genre||'pop',tone:TONE_G[o.genre||'pop']||'graphite',prev:'',url:'',y:o.year||0};
  return id;
}
/* liked songs, newest first. S.liked maps a song id to its place in line, higher = liked later; the order can't come from the object's keys,
   because browsers sort number-like keys by number. Saved as a list, newest first. */
function likedIds(){return Object.keys(S.liked).sort(function(a,b){return S.liked[b]-S.liked[a]})}
function likeSong(id){var top=likedIds()[0];S.liked[id]=top?S.liked[top]+1:1}
function tapeOut(t){return {id:t.id,name:t.title,description:t.desc||'',createdAt:t.created||t.updated||Date.now(),songs:t.songs.map(snap).filter(Boolean),cover:onTape(t,t.cover)}}
function profileOut(){var a=AVPRESETS[S.avatar];return {avatar:a[0]+':'+a[1],banner:S.banner,likedSongs:likedIds().map(snap).filter(Boolean),likedMixtapes:S.likedTapes.slice(),likedMixtapesAt:Object.assign({},S.likedAt),pinnedMixtapes:S.pinned.slice(),mixtapeOrder:S.order.slice(),mixtapeOrderAt:S.orderAt,blockedDjs:S.blocked.slice()}}
function saveFail(e){console.warn(e);toast('Could not save. Check your connection and try again.')}
function persistTape(t){syncPlaying(t);if(t&&t.owner==='me'&&S.user){t.updated=Date.now();Store.saveTape(tapeOut(t)).catch(saveFail)}}
function persistProfile(){if(S.user)Store.saveProfile(profileOut()).catch(saveFail)}
function friendly(e){
  var c=(e&&e.code)||'',m=(e&&e.message)||'';
  if(/wrong-password|invalid-credential|invalid-login/.test(c)) return 'Wrong password for this name.';
  if(/weak-password/.test(c)) return 'Passwords need at least 6 characters.';
  if(/network/.test(c)) return 'Cannot reach the database. Check your connection.';
  if(/permission-denied/.test(c)) return 'The database refused that. Check the security rules.';
  if(/email-already-in-use|credential-already-in-use/.test(c)) return 'That name is already locked. Enter its password.';
  return m||'Something went wrong. Try again.';
}
/* ---------- custom covers: everyone sees them, only an admin gets the controls (S.admin) ---------- */
var COVERS={}; // MixTape id -> {img: JPEG data URL, url: short blob URL for CSS}
function setCover(id,img){
  if(COVERS[id]) URL.revokeObjectURL(COVERS[id].url);
  delete COVERS[id];
  var m=/^data:image\/jpeg;base64,([A-Za-z0-9+\/]+=*)$/.exec(img||''); if(!m) return;
  try{
    var b=atob(m[1]),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
    COVERS[id]={img:img,url:URL.createObjectURL(new Blob([u],{type:'image/jpeg'}))};
  }catch(e){}
}
/* runs after sign-in without holding up Home; a failure just leaves the collages */
function loadExtras(){
  var who=S.user,host=who.name.toLowerCase()==='djdustin'; S.admin=false;
  stopInbox();S.asked=null;
  Store.isAdmin().then(function(a){
    if(S.user!==who||!a) return;
    S.admin=true;render({keep:1});
    if(host){stopInbox();inboxOff=Store.watchPremium(function(l){if(S.user===who){S.inbox=l;render({keep:1})}})}
  });
  if(canAsk()) Store.myPremium().then(function(r){if(r&&S.user===who){S.asked=r;render({keep:1})}});
  Store.loadCovers().then(function(o){
    if(S.user!==who) return;
    Object.keys(COVERS).forEach(function(id){if(!o[id])setCover(id,null)});
    Object.keys(o).forEach(function(id){if(!COVERS[id]||COVERS[id].img!==o[id])setCover(id,o[id])});
    if(Object.keys(o).length) render({keep:1});
  }).catch(function(e){console.warn('Custom covers did not load',e)});
}
/* ---------- Premium requests: a form in the account menu and Settings, answered from DJDustin's inbox, under the avatar ---------- */
var inboxOff=null;
function stopInbox(){if(inboxOff)inboxOff();inboxOff=null;S.inbox=[]}
function canAsk(){return !!S.user&&!isGuest()&&!isPrem(S.user)}
function inboxBadge(){var n=S.inbox.length;return n?'<span class="nbadge" aria-hidden="true">'+(n>99?'99+':n)+'</span>':''}
function inboxLabel(){var n=S.inbox.length;return n?', '+n+' Premium request'+(n===1?'':'s'):''}
function inboxHtml(){
  return '<div class="inbox" role="group" aria-label="Premium requests"><div class="ihd">'+CROWN+'Premium requests<span>'+S.inbox.length+'</span></div>'+S.inbox.map(function(r){
    return '<div class="ireq"><div class="inm"><b class="ell">'+esc(r.name)+'</b><span>'+(r.at?new Date(r.at).toLocaleDateString(undefined,{month:'short',day:'numeric'}):'')+'</span></div>'+
     '<div class="irl">'+esc(r.real)+' · <a href="mailto:'+esc(encodeURIComponent(r.email))+'?subject='+encodeURIComponent('Your VA Premium request')+'">'+esc(r.email)+'</a></div><div class="irs">'+esc(r.reason)+'</div>'+
     (r.locked?'':'<div class="iop">Open name: anyone who uses it would get Premium.</div>')+
     '<div class="ibt"><button class="pill" data-a="premyes:'+esc(r.id)+'" aria-label="Upgrade '+esc(r.name)+'">Upgrade</button><button class="pill ghost" data-a="premno:'+esc(r.id)+'" aria-label="Dismiss the request from '+esc(r.name)+'">Dismiss</button></div></div>';
  }).join('')+'</div>';
}
function answerPrem(id,yes){
  var r=S.inbox.filter(function(x){return x.id===id})[0]; if(!r) return;
  var mark=function(on){if(yes){if(on)PREM[id]=true;else delete PREM[id]}};
  var send=function(undo){return Store.answerPremium(r,yes,undo).then(function(){mark(!undo);render({keep:1})})};
  var fail=function(e){console.warn(e);toast(e&&e.code==='not-found'?esc(r.name)+' no longer exists. Dismiss the request instead.':esc(friendly(e)))};
  send(false).then(function(){toast((yes?'Upgraded '+esc(r.name)+' to Premium':'Dismissed '+esc(r.name)),function(){send(true).catch(fail)})}).catch(fail);
}
/* center-crop to a 600px square JPEG, small enough for a Firestore document */
function squareJpeg(file){
  return new Promise(function(ok,no){
    var u=URL.createObjectURL(file),im=new Image();
    im.onerror=function(){URL.revokeObjectURL(u);no(new Error('That file could not be read as an image. Try a JPG or PNG.'))};
    im.onload=function(){
      var n=Math.min(im.naturalWidth,im.naturalHeight),z=Math.min(600,n)||600,c=document.createElement('canvas'),x=c.getContext('2d');
      c.width=c.height=z;x.fillStyle='#fff';x.fillRect(0,0,z,z);x.imageSmoothingQuality='high';
      x.drawImage(im,(im.naturalWidth-n)/2,(im.naturalHeight-n)/2,n,n,0,0,z,z);
      URL.revokeObjectURL(u);
      var q=.85,out=c.toDataURL('image/jpeg',q);
      while(out.length>200000&&q>.35){q-=.1;out=c.toDataURL('image/jpeg',q)}
      if(out.length<400000) ok(out); else no(new Error('That image is too detailed to store. Try another one.'));
    };
    im.src=u;
  });
}
function saveCover(id,img){
  return Store.saveCover(id,img).then(function(){setCover(id,img);render({keep:1})});
}
function coverFail(e){console.warn(e);toast(esc(friendly(e)))}
function pickCover(id){
  var old=$('#coverfile'); if(old) old.remove();
  var f=document.createElement('input');f.type='file';f.accept='image/*';f.id='coverfile';f.hidden=true;
  f.onchange=function(){
    var file=f.files[0];f.remove(); if(!file||!S.admin) return;
    toast('Uploading cover…');
    squareJpeg(file).then(function(img){return saveCover(id,img)}).then(function(){toast('Cover art updated')}).catch(coverFail);
  };
  document.body.appendChild(f);f.click();
}
function applyLoad(r){
  loadExtras();
  var me=S.user.name.toLowerCase(), seedMine=[];
  PREM={};(r.premium||[]).forEach(function(id){PREM[id]=true});
  if(r.tapes){
    /* the database only sends the DJs on the Rise; keep every starter DJ so their tapes, pages and song limits still work */
    var fd={},rd=r.djs||[];rd.forEach(function(d){fd[d.id]=d});
    DJS=VASeed.DJS.map(function(d){var f=fd[d.id];return f?Object.assign({},d,f,{style:f.style||d.style}):d})
      .concat(rd.filter(function(d){return !VASeed.DJS.some(function(x){return x.id===d.id})}));
    RISE=rd.length?rd.map(function(d){return d.id}):VASeed.RISE.slice();
    /* the database doesn't store mood tags, the main genre or starter descriptions; starter tapes get theirs back from the seed */
    var spec={};VASeed.SPEC.forEach(function(sp){spec['premade-'+sp[0]]=sp});
    S.tapes=r.tapes.map(function(t){var sp=spec[t.id];return {id:t.id,title:t.title,owner:t.owner===me?'me':t.owner,desc:t.desc||(sp&&VASeed.DESC[sp[0]])||'',songs:t.songs.map(unsnap),cover:t.cover||[],updated:t.updated||0,premade:!!DB(t.owner),tags:sp?sp[3].slice():[],genre:sp?sp[4]:null}});
  }else{
    DJS=VASeed.DJS.slice();RISE=VASeed.RISE.slice();
    var mt=r.mine.map(function(t){return {id:t.id,title:t.title,owner:'me',desc:t.desc||'',songs:t.songs.map(unsnap),cover:t.cover||[],updated:t.updated}});
    if(r.first&&!mt.length){mt=[VASeed.mine(SONGS,'m1','driving with no destination',['elec','rnb'],8,2000),VASeed.mine(SONGS,'m2','Sunday morning, no plans',['rnb','jazz'],7,1900)];seedMine=mt}
    S.tapes=VASeed.SPEC.map(function(sp,i){return VASeed.buildTape(sp,i,SONGS)}).concat(mt);
  }
  S.tapes.forEach(function(t,i){t._o=i;if(!t.genre){var f=t.songs.length&&SB(t.songs[0]);t.genre=f?f.g:'pop'}});
  S.hidden=[];S.blocked=((r.profile&&r.profile.blockedDjs)||[]).slice();
  S.hot=(r.hot||VASeed.HOT).slice();
  S.likes=r.likes||{};S.avatars=r.avatars||{};S.given=r.given||[];S.givenAt=r.givenAt||{};S.likedAt={};
  var pr=r.profile;S.order=((pr&&pr.mixtapeOrder)||[]).slice();S.orderAt=(pr&&pr.mixtapeOrderAt)||0;
  if(pr){
    S.liked={};(pr.likedSongs||[]).slice().reverse().forEach(function(o,i){S.liked[unsnap(o)]=i+1});
    S.likedTapes=(pr.likedMixtapes||[]).slice();S.pinned=(pr.pinnedMixtapes||[]).slice();
    var la=pr.likedMixtapesAt||{};S.likedTapes.forEach(function(id){if(la[id])S.likedAt[id]=la[id]});
    var ai=AVPRESETS.map(function(a){return a.join(':')}).indexOf(pr.avatar);S.avatar=ai<0?0:ai;S.banner=pr.banner||0;
  }else if(!r.tapes){
    S.liked={};if(SONGS.length>3){likeSong(SONGS[3].id);likeSong(SONGS[1].id)}
    S.likedTapes=VASeed.LIKED.slice();S.pinned=[];
    S.tapes.filter(function(t){return t.owner==='me'}).forEach(function(t){S.likedTapes.unshift(t.id);S.pinned.push(t.id)});
    S.avatar=0;S.banner=0;
    seedMine.forEach(persistTape);persistProfile();
  }else{S.liked={};S.likedTapes=[];S.pinned=[];S.avatar=0;S.banner=0}
  applyBlocks();
  originals();
  hydrate();
}
/* Block: a blocked DJ's MixTapes leave S.tapes for S.hidden, so they show nowhere: Home, Hot MixTapes, tag pages, a song's MixTapes, links.
   Your likes of them stay saved, so unblocking brings everything back */
var isBlocked=function(id){return S.blocked.indexOf(id)>=0};
function applyBlocks(){
  var all=S.tapes.concat(S.hidden),gone=function(t){return t.owner!=='me'&&isBlocked(t.owner)};
  all.sort(function(a,b){return (a._o==null?1e9:a._o)-(b._o==null?1e9:b._o)});
  S.tapes=all.filter(function(t){return !gone(t)});S.hidden=all.filter(gone);
}
function setBlock(id,on){
  var was=isBlocked(id); if(was===on) return;
  if(on)S.blocked.push(id); else S.blocked=S.blocked.filter(function(x){return x!==id});
  applyBlocks();persistProfile();
  if(on)S.stack=S.stack.filter(function(v){var t=v.type==='tape'&&(tapeBy(v.id)||S.hidden.filter(function(h){return h.id===v.id})[0]);return !(t&&t.owner===id)});
}
/* songs read from the database (and the starter tapes) only carry names and artwork; fetch preview links in batches so tapping play works at once.
   Only what's on screen is fetched: Home's tapes, Most Mixed, liked songs and your own tapes at start, and each tape's songs when it opens.
   Fetching every known song would mean ~18 Apple requests per visit and run into its rate limit. */
function hydrate(only){
  var want=only;
  if(!want){
    want=[];
    favTapes().concat(S.hot.map(tapeBy)).concat(S.tapes.filter(function(t){return t.owner==='me'})).forEach(function(t){if(t)want=want.concat(t.songs)});
    want=want.concat(likedIds()).concat(mostMixed().slice(0,20).map(function(m){return m.id})).concat(hotTracks().slice(0,20).map(function(s){return s.id}));
  }
  var ids=want.filter(function(id,i){var c=CAT[id];return c&&!c.prev&&!c.asked&&/^\d+$/.test(id)&&want.indexOf(id)===i});
  if(!ids.length) return;
  ids.forEach(function(id){CAT[id].asked=1});
  VAApi.lookupMany(ids).then(function(list){
    list.forEach(function(x){var c=CAT[x.id];if(c){c.prev=x.prev;c.url=x.url;if(x.art&&!c.art)c.art=x.art;if(!c.y)c.y=x.y}});
    if(S.user)render({keep:1});
  });
}
 
/* ---------- derived ---------- */
var tapeBy=function(id){for(var i=0;i<S.tapes.length;i++)if(S.tapes[i].id===id)return S.tapes[i]};
/* show every DJ name on screen through these so premium DJs keep their crown and the name opens their public page.
   The crown follows the name; a long name is cut off before it, never the crown itself.
   nameHtml: plain, inside something that already links to that page. (The page itself puts the crown by "Premium" instead.) nameLink: a button.
   ownerHtml: a MixTape's DJ; pass card=1 inside a card, which is itself a button and can't hold another */
var isPrem=function(d){return !!(d&&(d.premium||PREM[String(d.name).toLowerCase()]===true))};
var nameHtml=function(d){return '<span class="nm"><span class="nt">'+esc(dn(d.name))+'</span>'+(isPrem(d)?CROWN:'')+'</span>'};
var nameLink=function(d,card){var g=card?'span':'button';return '<'+g+' class="nlink" data-a="dj:'+esc(d.id||String(d.name).toLowerCase())+'">'+nameHtml(d)+'</'+g+'>'};
var ownerHtml=function(t,card){return nameLink(t.owner==='me'?S.user:DB(t.owner)||{name:t.owner},card)};
var limitOf=function(t){return t.owner==='me'?(S.user&&S.user.premium?20:12):(isPrem(DB(t.owner)||{name:t.owner})?20:12)};
var isGuest=function(){return S.user&&S.user.name.toLowerCase()==='guestdj'};
var mineTapes=function(){return S.tapes.filter(function(t){return t.owner==='me'}).sort(function(a,b){return b.updated-a.updated})};
/* Add to MixTape: the one you last added a song to or created, then last updated first. Full ones go to the bottom, so the first is always
   one you can add to. Which one was last is kept on this device; on a new one it's just last updated first */
var lastTape=null;try{lastTape=localStorage.getItem('va.lasttape')}catch(e){}
function setLastTape(id){lastTape=id;try{localStorage.setItem('va.lasttape',id)}catch(e){}}
function addTargets(){
  var full=function(t){return t.songs.length>=limitOf(t)};
  return mineTapes().sort(function(a,b){return full(a)-full(b)||(b.id===lastTape)-(a.id===lastTape)});
}
/* My MixTapes on the Me page: last updated first. Dragging one sets your own order; any made or changed after that go back to the front */
var orderedTapes=function(){return Store.orderTapes(mineTapes(),S.order,S.orderAt)};
/* Home's row: all your MixTapes, hearted or not, and the ones you've liked. Pinned first, in the order you pinned them,
   then newest first: yours by their last update, other DJs' by when you liked them. Likes from before times were saved go last, newest like first */
var homeTime=function(t){return (t.owner==='me'?t.updated:S.likedAt[t.id]||S.givenAt[t.id])||0};
var onHome=function(t){return !!t&&(t.owner==='me'||S.likedTapes.indexOf(t.id)>=0)};
var isPinned=function(t){return onHome(t)&&S.pinned.indexOf(t.id)>=0};
function favTapes(){
  var liked=mineTapes().concat(likedOthers()).map(function(t){return t.id}).filter(function(id,i,l){return l.indexOf(id)===i});
  var pins=S.pinned.filter(function(id){return liked.indexOf(id)>=0});
  return pins.map(tapeBy).concat(liked.filter(function(id){return pins.indexOf(id)<0}).map(tapeBy).sort(function(a,b){return homeTime(b)-homeTime(a)}));
}
/* other DJs' MixTapes you've liked, newest like first */
function likedOthers(){return S.likedTapes.map(tapeBy).filter(function(t){return t&&t.owner!=='me'})}
/* Which MixTapes each song is in. Apple sells one song under several ids (single, album, greatest hits), so songs are matched by title and
   artist. Kept only until the current code finishes: a redraw asks once per row, and any later one sees MixTapes as they are then */
var tapeIdx=null;
function tapeIndex(){
  if(tapeIdx) return tapeIdx;
  tapeIdx=new Map();Promise.resolve().then(function(){tapeIdx=null});
  S.tapes.forEach(function(t){t.songs.forEach(function(id){
    var s=SB(id);if(!s) return;
    var k=songKey(s),e=tapeIdx.get(k);if(!e)tapeIdx.set(k,e={ids:{},tapes:[]});
    e.ids[id]=(e.ids[id]||0)+1;
    if(e.tapes.indexOf(t)<0)e.tapes.push(t);
  })});
  return tapeIdx;
}
/* the MixTape on screen, or the one this song's page was opened from: it isn't counted or listed */
function hereTape(){var top=S.stack[S.stack.length-1];return top?(top.type==='tape'?top.id:top.type==='song'?top.from:null):null}
/* the MixTapes a song is in, most liked first */
function tapesWith(s){
  var e=tapeIndex().get(songKey(s)),here=hereTape();
  return e?e.tapes.filter(function(t){return t.id!==here}).map(function(t){return [t,likeCount(t.id)]}).sort(function(a,b){return b[1]-a[1]}).map(function(x){return x[0]}):[];
}
var nTapes=function(n,more){return n+(more?' more':'')+' MixTape'+(n===1?'':'s')};
/* the tag that says how many MixTapes a song is in and opens them; null when there are none. On a MixTape's own page it counts the others.
   short: icon and number only */
function tapeTag(s,short){
  var e=tapeIndex().get(songKey(s)),here=hereTape();if(!e) return null;
  var more=e.tapes.some(function(t){return t.id===here}),n=e.tapes.length-more;if(!n) return null;
  var label=nTapes(n,more);
  return {label:label,more:more,n:n,html:'<span class="intp"'+(short?' data-sh':'')+' data-a="intapes:'+s.id+'" title="'+(short?'In '+label:(n===1?'Go to the MixTape':'Show the MixTapes')+' with this song')+'">'+ic('tape',15)+(short?(more?'+':'')+n:label)+'</span>'};
}
/* each song once, under the id most of its MixTapes use */
function mostMixed(){
  var out=[];
  tapeIndex().forEach(function(e){out.push({id:Object.keys(e.ids).sort(function(a,b){return e.ids[b]-e.ids[a]})[0],n:e.tapes.length})});
  return out.sort(function(a,b){return b.n-a.n});
}
/* Home's Hot Tracks: Apple's chart across every genre (See More opens it in Charts) */
function hotTracks(){return (CHARTS.all||[]).map(SB).filter(Boolean)}
/* likes are real: each one is a DJ. They come from other DJs' profiles in the database, the starter DJs' fixed likes, and you
   (so the count moves the moment you tap the heart). A DJ's like of their own MixTape only saves it; it doesn't count,
   and neither do the likes Guest DJ starts with. */
var STARTER_LIKES=VASeed.starterLikes();
function likersOf(t){
  var me=S.user.name.toLowerCase(),own=t.owner==='me'?me:t.owner,seen={},out=[];
  var add=function(id){if(id!==own&&!seen[id]){seen[id]=1;out.push(id)}};
  if(S.likedTapes.indexOf(t.id)>=0&&S.given.indexOf(t.id)<0) add(me);
  (S.likes[t.id]||[]).concat(STARTER_LIKES[String(t.id).replace(/^premade-/,'')]||[]).forEach(function(id){if(id!==me)add(id)});
  return out;
}
function likeCount(id){var t=tapeBy(id);return t?likersOf(t).length:0}
/* any DJ by id, including real people who aren't in DJS */
function djOf(id){
  if(id===S.user.name.toLowerCase()) return Object.assign({style:''},DB(id),{id:id,name:S.user.name,premium:S.user.premium,av:AVPRESETS[S.avatar]});
  return DB(id)||{id:id,name:id,style:'',av:S.avatars[id]||['graphite','dots']};
}
function popularTapes(){
  return S.tapes.map(function(t,i){return {t:t,i:i,n:likeCount(t.id)}})
    .sort(function(a,b){return b.n-a.n||a.i-b.i}).map(function(x){return x.t});
}
/* Home's Hot MixTapes: the admin's picks plus random MixTapes, 20 in all, in random order.
   Total likes aren't "hot", so likes play no part. The mix is drawn once per visit so it doesn't reshuffle on every render. */
var HOT_N=20, hotMix=null;
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),x=a[i];a[i]=a[j];a[j]=x}return a}
function hotTapes(){
  var key=S.hot.join(',')+'|'+S.tapes.length;
  if(!hotMix||hotMix.key!==key){
    var out=S.hot.map(tapeBy).filter(function(t){return t&&t.songs.length}).slice(0,HOT_N);
    shuffle(S.tapes.filter(function(t){return t.songs.length&&t.owner!=='me'&&out.indexOf(t)<0})).forEach(function(t){if(out.length<HOT_N)out.push(t)});
    hotMix={key:key,ids:shuffle(out).map(function(t){return t.id})};
  }
  return hotMix.ids.map(tapeBy).filter(Boolean);
}
/* ---------- tags: genre (g) and style (st) ---------- */
function tagLabel(kind,k){
  var V=CHARTS.vocab||{};
  if(kind==='g') return G[k]||k;
  return (V.styles&&V.styles[k])?V.styles[k][0]:k;
}
function songTags(s){
  var out=[];if(!s) return out;
  if(s.g&&G[s.g])out.push(['g',s.g]);
  (s.st||[]).forEach(function(k){out.push(['st',k])});
  return out;
}
/* a MixTape's genres, most songs first */
function tapeTags(t){
  var n={};t.songs.forEach(function(id){var x=SB(id);if(x&&x.g&&G[x.g])n[x.g]=(n[x.g]||0)+1});
  if(t.genre&&G[t.genre]&&!n[t.genre])n[t.genre]=0;
  var gs=Object.keys(n).sort(function(a,b){return (b===t.genre)-(a===t.genre)||n[b]-n[a]});
  return gs.map(function(k){return ['g',k]});
}
/* line: keeps them on one line that scrolls sideways. It's the song's id, so the next song's tags start from the left */
function tagRow(tags,style,line){
  if(!tags.length) return '';
  return '<div class="tags'+(line?' hs" data-rev="'+line:'')+'" role="list" aria-label="Tags"'+(style?' style="'+style+'"':'')+'>'+tags.map(function(tg){
    return '<button class="tag" role="listitem" data-a="tagview:'+tg[0]+':'+tg[1]+'">'+esc(tagLabel(tg[0],tg[1]))+'</button>'}).join('')+'</div>';
}
function songHas(x,kind,k){return kind==='g'?x.g===k:hasStyle(x,k)}
/* MixTapes in a tag, most liked first, then the ones with the most matching songs */
function tapesFor(kind,k){
  return S.tapes.map(function(t,i){
    var c=0;t.songs.forEach(function(id){var x=SB(id);if(x&&songHas(x,kind,k))c++});
    var on=kind==='g'?(t.genre===k||c*2>=t.songs.length)&&c>0:c>0;
    return on&&t.songs.length?{t:t,c:c,i:i,n:likeCount(t.id)}:null;
  }).filter(Boolean).sort(function(a,b){return b.n-a.n||b.c-a.c||a.i-b.i}).map(function(x){return x.t});
}
/* hot songs in a tag: the library is already ordered hot chart first, then popularity.
   Styles are still being tagged, so songs from that style's MixTapes fill in after the tagged ones. */
function songsFor(kind,k,tapes){
  var list=SONGS.filter(function(x){return songHas(x,kind,k)});
  if(kind!=='g'){
    var seen={};list.forEach(function(x){seen[x.id]=1});
    var c={};tapes.forEach(function(t){t.songs.forEach(function(id){if(!seen[id]&&SB(id))c[id]=(c[id]||0)+1})});
    list=list.concat(Object.keys(c).sort(function(a,b){return c[b]-c[a]}).map(SB));
  }
  return list;
}
function hotCard(t){
  var n=likeCount(t.id);
  return '<button class="hcard" data-a="tape:'+t.id+'" data-lp="tapemore:'+t.id+'" title="'+esc(t.title)+'"><div class="hcover" style="'+coverStyle(t)+'"><div class="chip">'+t.songs.length+' songs</div>'+
   '<div class="chip lk" aria-label="'+n+(n===1?' like':' likes')+'">'+ic('heart',11,{fill:'currentColor',sw:0})+n+'</div></div>'+
   '<div class="n ell2">'+esc(t.title)+'</div><div class="b byl">'+ownerHtml(t,1)+'</div></button>';
}
function songCount(id){var n=0;S.tapes.forEach(function(t){if(t.songs.indexOf(id)>=0)n++});return n}
var curSong=function(){return S.playing?SB(S.playing.songId):null};
var meAv=function(){var a=AVPRESETS[S.avatar];return AVK(a[0],a[1])};
/* t.cover: up to four song ids the owner picked for the cover, in order. Empty means automatic: the first four different artworks.
   A pick counts only while its song is on the MixTape */
var COVER_MAX=4;
function onTape(t,picks){return (Array.isArray(picks)?picks:[]).filter(function(id){return t.songs.indexOf(id)>=0}).slice(0,COVER_MAX)}
/* one song id per different artwork, in the MixTape's order */
function tapeArts(t,ids){var seen={};return (ids||t.songs||[]).filter(function(id){var x=SB(id);if(!x||!x.art||seen[x.art])return false;return seen[x.art]=true})}
var coverStyle=function(t){
  if(COVERS[t.id]) return "background:url('"+COVERS[t.id].url+"') center/cover no-repeat";
  return collage(t,t.cover);
};
function collage(t,picks){
  var arts=tapeArts(t,onTape(t,picks)),own=arts.length;
  if(!own) arts=tapeArts(t);
  arts=arts.slice(0,COVER_MAX).map(function(id){return SB(id).art});
  /* two or three picks still fill the 2x2 grid, with the first one on both corners */
  if(own===2) arts=[arts[0],arts[1],arts[1],arts[0]];
  if(own===3) arts.push(arts[0]);
  var f=t.songs&&t.songs.length&&SB(t.songs[0]);
  var g=art(TONE_G[t.genre]||(f&&TONE_G[f.g])||'graphite').slice(11);
  var u=function(x){return "url('"+x+"')"};
  if(arts.length>=4) return 'background:'+u(arts[0])+' 0 0/50% 50% no-repeat,'+u(arts[1])+' 100% 0/50% 50% no-repeat,'+u(arts[2])+' 0 100%/50% 50% no-repeat,'+u(arts[3])+' 100% 100%/50% 50% no-repeat,'+g;
  if(arts.length) return 'background:'+u(arts[0])+' center/cover no-repeat,'+g;
  return 'background:'+g;
}
var sartBig=function(x){return x&&x.art?"background:url('"+x.art.replace('300x300','600x600')+"') center/cover no-repeat,"+art(x.tone||'graphite').slice(11):art(x?x.tone:'graphite')};
 
/* ---------- components ---------- */
/* an artist's name, opening their page. Made-up sample songs have no Apple id, so theirs stays plain text.
   In a song row it sits inside the play button, so it can't be a button itself: the ⋯ menu's Go to artist is the keyboard way in */
var onApple=function(s){return /^\d+$/.test(s.id)};
var artistHtml=function(s,btn){
  if(!onApple(s)) return esc(s.a);
  return btn?'<button class="btn0 alink ell" data-a="artist:'+s.id+'" title="Go to artist">'+esc(s.a)+'</button>':'<span class="alink" data-a="artist:'+s.id+'">'+esc(s.a)+'</span>';
};
/* the album a song is from. Starter and chart songs don't carry it, so ask Apple once and show it when it comes back */
var albumAsked={};
function albumLine(s){
  if(!onApple(s)) return '';
  if(!s.an){
    if(!albumAsked[s.id]){albumAsked[s.id]=1;VAApi.lookup(s.id).then(function(r){
      if(!r||!r.an) return;
      s.an=r.an;if(!s.al)s.al=r.al;
      var top=S.stack[S.stack.length-1];
      if((S.sheet&&S.sheet.type==='player'&&curSong()===s)||(top&&top.type==='song'&&top.id===s.id))render({keep:1});
    }).catch(function(){albumAsked[s.id]=0})}
    return '<div class="alb">&nbsp;</div>';
  }
  return '<div class="alb ell"><button class="btn0 alink ell" data-a="albumof:'+s.id+'" title="Go to album">'+esc(s.an)+'</button></div>';
}
function row(s,o){
  o=o||{};
  var on=S.playing&&!S.playing.fresh&&S.playing.songId===s.id;
  var key=o.key||'x'; if(o.list) CTX[key]=o.list;
  var left=on?'<div class="eq'+(S.isPlaying?'':' paused')+'" role="img" aria-label="Now playing"><i></i><i></i><i></i></div>':(o.rank!=null?'<span class="rk">'+o.rank+'</span>':'');
  var sub=(o.sub||artistHtml(s))+(on?' · Now playing':o.note?' · '+o.note:'');
  /* how many MixTapes it's in. Like the artist's name it sits inside the play button; the ⋯ menu has it for the keyboard.
     Numbered rows are narrower, so theirs is the icon and the number, unless the number is the point (o.full) */
  var tn=tapeTag(s,o.rank!=null&&!o.full);
  if(tn) sub='<span class="ell">'+sub+'</span>'+tn.html;
  var liked=!!S.liked[s.id];
  return '<div class="row'+(on?' on':'')+(o.hit?' hit':'')+'"'+(o.tape?' data-drag="song:'+s.id+':'+o.tape+'"':'')+'>'+
   '<button class="rmain" data-a="playrow:'+s.id+':'+key+'" aria-label="'+(on&&S.isPlaying?'Pause ':'Play ')+esc(s.t)+' by '+esc(s.a)+(tn?', in '+tn.label:'')+'">'+
   (o.rank!=null?'<div class="l">'+left+'</div>':'')+
   '<div class="art" title="'+esc(s.t)+'" style="'+sart(s)+'">'+(o.rank==null&&on?'<div class="eqo">'+left+'</div>':'')+'</div>'+
   '<div class="tx"><div class="ti ell" title="'+esc(s.t)+'">'+(s.e?'<span aria-label="Explicit" title="Explicit" style="display:inline-block;font-size:10px;font-weight:700;line-height:15px;padding:0 4px;margin-right:6px;border-radius:3px;background:var(--muted);color:var(--bg,#0D0F12);vertical-align:1px">E</span>':'')+esc(s.t)+'</div><div class="su '+(tn?'sut':'ell')+'">'+sub+'</div></div></button>'+
   '<button class="ib heart'+(liked?' liked':'')+'" data-a="like:'+s.id+'" aria-label="'+(liked?'Unlike':'Like')+'" aria-pressed="'+liked+'" style="color:'+(liked?'var(--hi)':'var(--text)')+'">'+ic('heart',22,{fill:liked?'currentColor':'none'})+'</button>'+
   '<button class="ib" data-a="more:'+s.id+':'+(o.tape||'')+'" aria-label="More options for '+esc(s.t)+'">'+DOTS+'</button></div>';
}
/* the logo goes Home. Its action isn't called tab:home because focus is put back by action name, and the Home tab has that one */
function logoBtn(){return '<button class="btn0 logob" data-a="home" aria-label="Various Artists by DD, go to Home">'+LOGO(82,56)+'</button>'}
/* every page but Me and StudioX starts with this; render() adds it */
function header(){
  return '<header class="hdr">'+logoBtn()+
   '<button class="avbtn btn0" data-a="account" aria-label="Account menu for '+esc(dn(S.user.name))+inboxLabel()+'" aria-haspopup="menu" aria-expanded="'+S.pop+'"><div class="av" style="'+meAv()+';width:40px;height:40px"></div>'+inboxBadge()+'</button></header>';
}
/* stays at the top while the page scrolls, so Back is always in reach. Tapping it anywhere but Back scrolls to the top */
function topbar(title,right){
  return '<div class="top stick" data-a="totop"><button class="ib" style="color:var(--text)" data-a="back" aria-label="Back">'+ic('back',24)+'</button><div class="ttl">'+esc(title||'')+'</div><div style="min-width:44px;display:flex;justify-content:flex-end">'+(right||'')+'</div></div>';
}
 
/* ---------- views ---------- */
/* the pill under a Home list; opens the same page as the See More link by its title */
function seeMore(a,what){return '<div style="padding:10px 20px 0;text-align:center"><button class="pill slim" data-a="'+a+'" aria-label="See More '+what+'">See More</button></div>'}
function viewHome(){
  var list=favTapes();
  var pinCount=list.filter(isPinned).length;
  /* a change to any MixTape here starts the row from the left again, so the one that moved to the front is in view */
  var rev=list.reduce(function(m,t){return Math.max(m,homeTime(t))},0);
  var tiles=list.map(function(t){
    var p=isPinned(t);
    return '<button class="ftile" style="'+coverStyle(t)+'" data-a="tape:'+t.id+'" data-lp="tapemore:'+t.id+'" title="'+esc(t.title)+'" aria-label="'+esc(t.title)+(p?', pinned':'')+'"><div class="scr"></div>'+
     (p?'<div class="pin">'+ic('pin',12,{sw:2})+'</div>':'')+'<div class="tt">'+esc(t.title)+'</div></button>';
  }).join('');
  var mm=mostMixed();
  var mmList=mm.map(function(m){return m.id});
  var mmRows=mm.slice(0,10).map(function(m,i){return row(SB(m.id),{rank:i+1,key:'mm',list:mmList,full:1})}).join('');
  var ht=hotTracks(),htList=ht.map(function(s){return s.id});
  var htRows=ht.slice(0,10).map(function(s,i){return row(s,{rank:i+1,key:'ht',list:htList})}).join('');
  var hot=hotTapes().map(hotCard).join('');
  var djs=RISE.map(DB).filter(Boolean).map(function(d){return '<button class="dj" data-a="dj:'+d.id+'"><div class="c" style="'+AVK(d.av[0],d.av[1])+'"></div><div class="n ell">'+nameHtml(d)+'</div><div class="s ell">'+d.style+'</div></button>'}).join('');
  return '<section style="padding-top:14px"><div class="sh homeh"><h2 class="ell">'+esc(dn(S.user.name))+'\'s MixTapes</h2>'+(list.length?'<div class="cap" style="display:flex;align-items:center;gap:5px">'+ic('pin',14)+pinCount+' pinned · hold a tile to pin</div>':'')+'</div>'+
   (list.length?'<div class="fgrid hs" data-rev="'+rev+'">'+tiles+'</div>':'<div class="empty" style="padding:8px 20px">No MixTapes yet. Make one on the Me page, or tap the heart on any MixTape to keep it here.</div>')+'</section>'+
   '<section class="sec"><div class="sh"><h2>Hot MixTapes</h2><div class="shr"><span class="cap wheelcap">Mouse scroll to:</span><button class="btn0 seemore" data-a="popular">See More</button></div></div>'+(hot?'<div class="hrow hs">'+hot+'</div>':'<div class="empty" style="padding:8px 20px">No Hot MixTapes yet.</div>')+'</section>'+
   '<section class="sec"><div class="sh" style="padding-bottom:4px"><h2>Hot Tracks</h2><button class="btn0 seemore" data-a="hottracks">See More</button></div>'+(htRows?htRows+seeMore('hottracks','Hot Tracks'):'<div class="empty" style="padding:8px 20px">No Hot Tracks yet.</div>')+'</section>'+
   '<section class="sec"><div class="sh" style="padding-bottom:4px"><h2>Most Mixed</h2><button class="btn0 seemore" data-a="mixed">See More</button></div>'+(mmRows?mmRows+seeMore('mixed','Most Mixed'):'<div class="empty" style="padding:8px 20px">No songs in MixTapes yet.</div>')+'</section>'+
   '<section style="padding-top:26px"><div class="sh" style="padding-bottom:14px"><h2>DJs on the Rise</h2></div><div class="djs hs">'+djs+'</div></section>';
}
 
/* Charts: era (All / Classics / Modern) → decade → genre. Song order in SONGS is hot chart first, then library popularity. */
var DECS=['50s','60s','70s','80s','90s','00s','10s','20s'];
var DECL={'50s':'50s & earlier','60s':'60s','70s':'70s','80s':'80s','90s':'90s','00s':'2000s','10s':'2010s','20s':'2020s'};
var ERAL={all:'All',classics:'Classics',modern:'Modern'};
/* starter songs use their checked original year (js/seed-years.js); the rest use the library's, then Apple's, which can be a reissue's */
function songYear(id){var x=SB(id);return id in VASeed.YEARS?VASeed.YEARS[id]:(x&&x.y)||0}
function decOf(y){return y<1960?'50s':String(Math.floor(y/10)*10%100).padStart(2,'0')+'s'}
function decEra(d){return DECS.indexOf(d)<DECS.indexOf('00s')?'classics':'modern'}
/* Lists: Hot now is Apple's chart. The others rank the whole library by one signal from scripts/build-charts.mjs. */
var fmtN=function(n){return n>=1e6?(Math.round(n/1e5)/10)+'M':n>=1e3?Math.round(n/1e3)+'K':String(n)};
var LISTS={
  hot:{label:'Hot now'},
  alltime:{label:'All-time',has:function(x){return x.ls>0},by:function(x){return x.ls},
    note:function(x){return fmtN(x.ls)+' listeners'},desc:'The songs the most people have ever played, counted by Last.fm'},
  ever:{label:'Evergreens',has:function(x){return x.ev>0},by:function(x){return x.ev},
    note:function(x){return CHARTS.hot[x.id]?'Still on the chart':x.cd?x.cd+' days on the chart':x.vn+' releases'},
    desc:'Songs five years old or more that people keep coming back to: still on the chart, back again and again, or reissued many times'},
  repeat:{label:'On repeat',has:function(x){return x.ls>=50000&&x.rp>0},by:function(x){return x.rp},
    note:function(x){return x.rp+' plays per listener'},desc:'The songs people put on again and again, by plays per listener'}
};
var LORDER=['hot','alltime','ever','repeat'];
/* chips where several can be on: tap to switch one on or off, 'any' clears them */
function pickMany(cur,k){return k==='any'?[]:cur.indexOf(k)>=0?cur.filter(function(x){return x!==k}):cur.concat(k)}
var hasStyle=function(x,k){return !!(x.st&&x.st.indexOf(k)>=0)};
/* d: the decades picked, st: the styles picked (none = all of them); a song matches if it has any of each */
function chartPool(e,d,g,st,l){
  var L=LISTS[l||'hot'];
  return SONGS.filter(function(x){
    if(e!=='all'&&x.era!==e)return false;
    if(d.length&&d.indexOf(x.dec)<0)return false;
    if(g!=='all'&&x.g!==g)return false;
    if(st&&st.length&&!st.some(function(k){return hasStyle(x,k)}))return false;
    if(L.has&&!L.has(x))return false;
    return true;
  });
}
/* One chip per style in a pool: genre g's own styles, then styles from other genres its songs carry. Each group goes
   most-listened first (the Last.fm listeners of the pool's songs in that style, added up), then most songs, then the
   vocab's order (scripts/vocab.mjs). Several can be on at once; the first chip clears them. */
function styleChips(pool,labels,cur,allLabel,act,g){
  var n={},l={};pool.forEach(function(x){(x.st||[]).forEach(function(k){if(labels[k]){n[k]=(n[k]||0)+1;l[k]=(l[k]||0)+(x.ls||0)}})});
  var own=function(k){return labels[k][1]===g},most=function(a,b){return l[b]-l[a]||n[b]-n[a]};
  var ks=Object.keys(labels).filter(function(k){return n[k]&&own(k)}).sort(most)
    .concat(Object.keys(n).filter(function(k){return !own(k)}).sort(most)).slice(0,14);
  cur.slice().reverse().forEach(function(k){if(ks.indexOf(k)<0&&labels[k])ks.unshift(k)});
  if(!ks.length)return '';
  var lab=function(k){var v=labels[k];return typeof v==='string'?v:v[0]};
  return '<div class="chips hs" role="group" aria-label="Styles, pick any"><button class="cb" data-a="'+act+':any" aria-pressed="'+(!cur.length)+'">'+esc(allLabel)+'</button>'+
    ks.map(function(k){return '<button class="cb" data-a="'+act+':'+k+'" aria-pressed="'+(cur.indexOf(k)>=0)+'">'+esc(lab(k))+'</button>'}).join('')+'</div>';
}
function viewCharts(){
  var l=S.chartL,e=S.chartE,d=S.chartD,g=S.chartG,st=S.chartS,n=S.chartN,L=LISTS[l];
  var V=CHARTS.vocab||{styles:{}};
  var hotOnly=l==='hot'&&e==='all'&&!d.length&&!st.length;
  var pool=hotOnly&&g==='all'?hotTracks():chartPool(e,d,g,st,l);
  if(l==='hot'&&g!=='all') pool=trending(pool); // the genre's songs on today's chart, then what's trending in it
  var charting=hotOnly&&pool.some(function(x){return CHARTS.hot[x.id]});
  if(L.by) pool=pool.slice().sort(function(a,b){return L.by(b)-L.by(a)});
  var ids=pool.map(function(s){return s.id}); // playback runs through the whole list, not only what has loaded
  var lists=LORDER.filter(function(k){return k==='hot'||k===l||SONGS.some(LISTS[k].has)});
  var segL=lists.length>1?'<div class="chips hs" role="group" aria-label="List">'+lists.map(function(k){return '<button class="cb" data-a="cl:'+k+'" aria-pressed="'+(l===k)+'">'+LISTS[k].label+'</button>'}).join('')+'</div>':'';
  var segE='<div style="padding:4px 20px 10px"><div class="seg" role="group" aria-label="Era">'+['all','classics','modern'].map(function(k){return '<button data-a="ce:'+k+'" aria-pressed="'+(e===k)+'">'+ERAL[k]+'</button>'}).join('')+'</div></div>';
  var decs=(CHARTS.decades||[]).filter(function(k){return e==='all'||decEra(k)===e}).reverse(); // newest first
  var chipsD=decs.length?'<div class="chips hs" role="group" aria-label="Decades, pick any"><button class="cb" data-a="cd:any" aria-pressed="'+(!d.length)+'">Any decade</button>'+decs.map(function(k){return '<button class="cb" data-a="cd:'+k+'" aria-pressed="'+(d.indexOf(k)>=0)+'">'+DECL[k]+'</button>'}).join('')+'</div>':'';
  var base=hotOnly?null:chartPool(e,d,'all',st,l);
  var gs=genreOrder().filter(function(k){return !base||k===g||base.some(function(x){return x.g===k})});
  var chipsG='<div class="chips hs" role="group" aria-label="Genre"><button class="cb" data-a="cg:all" aria-pressed="'+(g==='all')+'">All genres</button>'+gs.map(function(k){return '<button class="cb" data-a="cg:'+k+'" aria-pressed="'+(g===k)+'">'+G[k]+'</button>'}).join('')+'</div>';
  // Styles sit under a genre, so they show once a genre is picked.
  var chipsS=g==='all'?'':styleChips(chartPool(e,d,g,null,l),V.styles,st,'All '+G[g],'cs',g);
  var what=(d.length?DECS.filter(function(k){return d.indexOf(k)>=0}).map(function(k){return DECL[k]}).join(' + '):(e==='all'?'':ERAL[e]))+(g!=='all'?(d.length||e!=='all'?' ':'')+G[g]:'');
  var tag=st.map(function(k){return V.styles[k]?V.styles[k][0]:''}).filter(Boolean).join(', ');
  var sub=L.desc?L.desc+([what,tag].filter(Boolean).length?' · '+[what,tag].filter(Boolean).join(' · '):''):
    hotOnly?(g==='all'?'What\'s hot right now, across every genre':charting?'What\'s hot right now in '+G[g]+', then what\'s trending':'What\'s trending in '+G[g]):
    'The most played '+(what||'songs')+(tag?' · '+tag:'')+(e==='classics'&&!d.length?', before '+(CHARTS.eraCutoff||2000):e==='modern'&&!d.length?', '+(CHARTS.eraCutoff||2000)+' and later':'');
  // Only the hot chart and the top of each list come with the first load; filtered lists fill in once the library arrives.
  if(CHARTS.live&&(!CHARTS.full||CHARTS.deepAt===1)&&!(hotOnly&&g==='all'))sub+=' · Loading the full library…';
  var src=CHARTS.live?'. Updated '+new Date(CHARTS.updated).toLocaleDateString()+'.':'. Sample data: the live chart did not load.';
  var empty=!pool.length?'<div class="empty"><b>No songs here yet</b>'+(L.desc?'This list fills in as the library is tagged every few hours. Try fewer filters.':'The library grows every few hours. Try another decade or genre.')+'</div>':'';
  return '<div class="pagehead"><h1>Songs</h1><p>'+esc(sub)+src+'</p></div>'+segL+segE+chipsD+chipsG+chipsS+
   More.list(pool,n,50,function(s,i){return row(s,{rank:i+1,key:'ch',list:ids,note:L.note?esc(L.note(s)):''})},function(k){S.chartN=k})+empty;
}

/* Apple's own badge, unaltered and loaded from Apple (its guidelines ban redrawing or restyling it). Apple's search terms want it near
   previews and artwork, linking to the song. Songs without a stored link use their Apple id; made-up sample songs get no badge */
function appleBadge(s){
  var u=/^https:\/\/(music|itunes|geo\.music)\.apple\.com\//.test(s.url||'')?s.url:/^\d+$/.test(s.id)?'https://music.apple.com/us/song/'+s.id:'';
  return u?'<a class="amb" href="'+esc(u)+'" target="_blank" rel="noopener" aria-label="Listen to '+esc(s.t)+' on Apple Music"><img src="https://toolbox.marketingtools.apple.com/api/v2/badges/listen-on-apple-music/badge/en-us" width="141" height="41" alt="Listen on Apple Music"></a>':'';
}
/* ---- Search's record-store browsing: up to two genres (S.digG), any of their subgenres (S.digS: genre -> styles), most trending first ---- */
var DIGMAX=2,DIGSTEP=50;
/* Apple's name for each genre, for its genre lookup */
var GTERM={hip:'hip-hop',rnb:'r&b',elec:'electronic',pop:'pop',rock:'rock',lat:'latin',jazz:'jazz',afro:'reggae',ctry:'country'};
S.dig={sig:null,list:[],v:''};S.digApple={};
/* a picked subgenre matches any song tagged with it, whatever its main genre (disco is filed under pop and R&B too) */
function digHas(g,x){var st=S.digS[g]||[];return st.length?st.some(function(k){return hasStyle(x,k)}):x.g===g}
function digMatch(x){return !S.digG.length||S.digG.some(function(g){return digHas(g,x)})}
/* everything there is to browse: the library, the starter MixTapes' songs, and what Apple sent for the picked genres. One row per recording */
var digBase={v:'',list:[],keys:{}};
function digPool(){
  var v=SONGS.length+'|'+!!CHARTS.full;
  if(digBase.v!==v){
    var keys={},add=function(x){var k=dupKey(x);if(keys[k])return false;return keys[k]=1};
    SONGS.forEach(add);
    digBase={v:v,keys:keys,list:SONGS.concat(CHARTS.live?VASeed.SONGS.map(function(s){return SB(s.id)}).filter(function(x){return x.o==null&&add(x)}):[])};
  }
  var seen={},ap=[];
  S.digG.forEach(function(g){(S.digApple[g]||[]).forEach(function(x){var k=dupKey(x);if(digBase.keys[k]||seen[k])return;seen[k]=1;ap.push(x)})});
  return digBase.list.concat(ap);
}
/* Most trending first: Apple's live chart, then listeners per year since release, which favors songs climbing now over old hits with
   more listeners in total. Then Apple's and the MixTapes' songs, then those with no listener count */
function trending(list){
  var yr=new Date().getFullYear()+1,key={};
  list.forEach(function(x){
    var c=CHARTS.hot[x.id];
    key[x.id]=c?[0,c]:x.ls>=1000?[1,-x.ls/Math.max(1,yr-(songYear(x.id)||x.y||1990))]:[x.o==null?2:3,0];
  });
  return list.slice().sort(function(p,q){var m=key[p.id],n=key[q.id];return m[0]-n[0]||m[1]-n[1]});
}
function digList(){
  var D=S.dig,sig=JSON.stringify([S.digG,S.digS]),pool=digPool(),v=digBase.v+'|'+pool.length;
  if(D.sig===sig&&D.v===v) return D.list;
  if(D.sig!==sig) delete S.more.cr0;
  var fit=pool.filter(digMatch),list=[];
  /* two genres take turns, so the bigger one doesn't crowd out the other */
  if(S.digG.length>1){
    var piles=S.digG.map(function(g,i){return trending(fit.filter(function(x){return digHas(g,x)&&!S.digG.slice(0,i).some(function(h){return digHas(h,x)})}))});
    for(var i=0;list.length<fit.length;i++) piles.forEach(function(p){if(p[i])list.push(p[i])});
  }else list=trending(fit);
  S.dig={sig:sig,v:v,list:list};
  return list;
}
function digFetch(g){
  if(S.digApple[g]) return;
  S.digApple[g]=[];
  VAApi.search(GTERM[g],true).then(function(items){
    S.digApple[g]=keepSongs(items).filter(function(x){return x.g===g&&!VARIANT.test(nrm(x.t))&&!FAKEART.test(nrm(x.a))});
    crateUpdate();
  }).catch(function(){delete S.digApple[g]}); // the library still fills the list; the next tap tries again
}
/* one row of subgenres per picked genre, most-listened first (the Last.fm listeners of their songs, added up), then most
   songs, then the vocab's order (scripts/vocab.mjs) */
function digStyles(g){
  var V=(CHARTS.vocab||{}).styles||{},n={},l={},cur=S.digS[g]||[];
  SONGS.forEach(function(x){(x.st||[]).forEach(function(k){if(V[k]&&V[k][1]===g){n[k]=(n[k]||0)+1;l[k]=(l[k]||0)+(x.ls||0)}})});
  var ks=Object.keys(V).filter(function(k){return n[k]}).sort(function(a,b){return l[b]-l[a]||n[b]-n[a]}); if(!ks.length) return '';
  return '<div class="chips hs" role="group" aria-label="'+esc(G[g])+' subgenres, pick any"><button class="cb" data-a="ds:'+g+':any" aria-pressed="'+(!cur.length)+'">All '+esc(G[g])+'</button>'+
    ks.map(function(k){return '<button class="cb" data-a="ds:'+g+':'+k+'" aria-pressed="'+(cur.indexOf(k)>=0)+'">'+esc(V[k][0])+'</button>'}).join('')+'</div>';
}
/* what you're looking at, between the genres and the songs: a card per picked genre, with an X to take it off */
function digPanel(){
  if(!S.digG.length) return '';
  var q=S.crateQ.trim();
  return '<section class="digsel" aria-label="Picked genres"><div class="dsl">'+(q?'Searching \u201c'+esc(q)+'\u201d in':'Now browsing')+'</div><div class="dsr">'+S.digG.map(function(g){
    var st=S.digS[g]||[];
    return '<div class="dsg"><i style="'+art(TONE_G[g])+'"></i><div class="dst"><b>'+esc(G[g])+'</b><span>'+esc(st.length?st.map(function(k){return tagLabel('st',k)}).join(', '):'All subgenres')+'</span></div>'+
      '<button class="btn0" data-a="dg:'+g+'" aria-label="Remove '+esc(G[g])+'" title="Remove">'+ic('x',18,{sw:2.2})+'</button></div>'}).join('')+'</div></section>';
}
function viewCrate(){
  var chips='<button class="cb" data-a="dg:all" aria-pressed="'+(!S.digG.length)+'">All genres</button>'+genreOrder().map(function(k){return '<button class="cb" data-a="dg:'+k+'" aria-pressed="'+(S.digG.indexOf(k)>=0)+'">'+G[k]+'</button>'}).join('');
  return '<div class="pagehead"><h1>Search</h1><p>Dig for songs to put in your MixTapes. Pick up to two genres to mix.</p></div>'+
   '<div id="sw" style="padding:8px 20px 0;position:relative"><input id="q" class="field" type="search" placeholder="Songs, artists, genres" value="'+esc(S.crateQ)+'" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" role="combobox" aria-autocomplete="list" aria-controls="sugg" aria-expanded="false" aria-label="Search songs" style="padding-left:42px"><span style="position:absolute;left:34px;top:22px;color:var(--muted)">'+ic('crate',18)+'</span><div id="sugg" class="sugg" role="listbox" hidden></div></div>'+
   '<div class="chips hs" id="cchips" role="group" aria-label="Genres, pick up to two">'+chips+'</div>'+S.digG.map(digStyles).join('')+'<div id="cres">'+crateResults()+'</div>';
}
/* ---- search suggestions, in a dropdown under the box ---- */
var MINC=2,sgT=null,sgN=0,sgCache={};
function suggHtml(){
  var sg=S.sg; if(!sg.open||!sg.items.length) return '';
  var head=!S.crateQ.trim()?'<div class="sgh"><span>Recent searches</span><button class="btn0" data-a="sugclear">Clear</button></div>':'';
  return head+sg.items.map(function(it,i){
    var lead=it.type==='song'&&it.art?'<span class="sgart" style="background:url(\''+esc(it.art)+'\') center/cover,var(--surface2)"></span>':'<span class="sgico">'+ic(it.type==='recent'?'back':'crate',16).replace('<svg','<svg style="'+(it.type==='recent'?'transform:rotate(0)':'')+'"')+'</span>';
    var sub=it.type==='song'?esc(it.sub):(it.type==='artist'?'Artist':'');
    return '<button class="sg'+(i===sg.active?' on':'')+'" role="option" id="sg'+i+'" aria-selected="'+(i===sg.active)+'" data-a="sug:'+i+'">'+lead+'<span class="sgt ell" title="'+esc(it.text)+'">'+esc(it.text)+'</span>'+(sub?'<span class="sgs ell">'+sub+'</span>':'')+'</button>';
  }).join('');
}
function suggUpdate(){
  var n=$('#sugg'),q=$('#q'); if(!n) return;
  var h=suggHtml(); n.innerHTML=h; n.hidden=!h;
  $('#cres').classList.toggle('under',!!h);
  if(q){q.setAttribute('aria-expanded',h?'true':'false');if(S.sg.active>=0)q.setAttribute('aria-activedescendant','sg'+S.sg.active);else q.removeAttribute('aria-activedescendant')}
}
function suggClose(){S.sg={items:[],active:-1,open:false};suggUpdate()}
/* closes it for good: suggestions still on their way for what's typed no longer open it. Typing more does */
function suggStop(){clearTimeout(sgT);sgN++;suggClose()}
/* with no match, Apple sends popular names that have nothing to do with the search. If no suggestion has a word starting like one that was
   typed, it's that list, and none show. One that fits is enough to keep them all, as Apple also knows misspellings and names like P!nk */
function related(q,items){
  var ws=nrm(q).split(' ').filter(Boolean),big=ws.filter(function(k){return !STOPW[k]}),st=(big.length?big:ws).map(function(k){return k.slice(0,3)});
  return !st.length||items.some(function(i){
    var n=nrm(i.text+' '+(i.sub||'')),tw=n.split(' ').concat(n.replace(/ /g,''));
    return st.some(function(k){return hasWord(tw,k,true)});
  })?items:[];
}
function mergeRecent(q,items){
  var lq=q.toLowerCase();
  var rec=RECENT.filter(function(r){return r.toLowerCase().indexOf(lq)===0&&r.toLowerCase()!==lq}).slice(0,2).map(function(r){return {type:'recent',text:r}});
  var seen={};rec.forEach(function(r){seen[r.text.toLowerCase()]=1});
  /* the ones that start with what's typed come first, then the rest, both in Apple's order. "asap" starts A$AP Rocky, "weeknd" The Weeknd */
  var sn=function(t){return nrm(t.replace(/\$/g,'s')).replace(/^the (?=.)/,'')},nq=sn(q),starts=function(i){return sn(i.text).indexOf(nq)===0},left=items.filter(function(i){return !seen[i.text.toLowerCase()]});
  return rec.concat(left.filter(starts),left.filter(function(i){return !starts(i)})).slice(0,8);
}
function suggestSoon(){
  var q=S.crateQ.trim();
  if(!q){S.sg={items:RECENT.map(function(r){return {type:'recent',text:r}}),active:-1,open:true};suggUpdate();return}
  if(q.length<MINC){suggClose();return}
  clearTimeout(sgT);
  /* the dropdown opens over the results, so it stays shut when the library already has good ones. Down arrow still opens it */
  var found=crateFind(q),shut=!!found.artist||found.top.length>0;if(shut) suggClose();
  var key=q.toLowerCase(), n=sgN, show=function(items){
    if(n!==sgN||S.crateQ.trim()!==q) return;
    var m=mergeRecent(q,related(q,items));S.sg={items:m,active:-1,open:!shut};suggUpdate();
  };
  if(sgCache[key]){show(sgCache[key]);return}
  sgT=setTimeout(function(){
    VAApi.suggest(q).then(function(items){sgCache[key]=items;show(items)}).catch(function(){});
  },900);
}
/* opening Search puts the cursor in the box. This has to run straight from the tap, or iOS won't bring up the keyboard.
   Coming back to a search, the cursor goes after the text and the suggestions stay shut so they don't cover the results */
function focusSearch(){
  var q=$('#q'),n=S.crateQ.length; if(!q) return;
  q.focus();
  if(n){q.setSelectionRange(n,n);suggStop()}
}
function commitSearch(text){
  /* already showing this search, or loading it: only the dropdown closes. One that failed is tried again */
  var same=S.crateQ.trim()===text.trim()&&S.cs.q===text.trim()&&!S.cs.fail;
  S.crateQ=text;var q=$('#q');if(q){q.value=text;try{q.setSelectionRange(text.length,text.length)}catch(e){}}
  addRecent(text);suggStop();if(!same) crateSearchSoon(0);
}
/* on a touch screen the keyboard goes away after a search, so it doesn't cover the results. With a mouse the cursor stays, ready to type again */
function searchDone(){var q=$('#q');if(q&&window.matchMedia&&matchMedia('(pointer:coarse)').matches)q.blur()}
function pickSuggestion(i){
  var it=S.sg.items[i]; if(!it) return;
  commitSearch(it.type==='song'?(it.text+' '+it.sub):it.text);searchDone();
}
/* ---- Crate search: the app's own library (from Apple Music, with listener counts) blended with Apple's live search, ranked by relevance ---- */
S.cs={q:'',remote:null,loading:false,fail:false};
var STOPW={the:1,a:1,an:1,by:1,and:1,feat:1,ft:1,featuring:1,of:1,with:1,'-':1};
var VARIANT=/\b(live|remix|mix|instrumental|karaoke|acoustic|demo|cover|tribute|edit|sped up|slowed|reverb|re ?recorded|8 bit|lullaby|a cappella|piano version|orchestral)\b/;
var FAKEART=/karaoke|tribute|lullaby|8 bit|vitamin string|rockabye|piano dreamers|sing a ?long|backing track|in the style of/;
function nrm(s){return (s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,' and ').replace(/['’`.!]/g,'').replace(/[^a-z0-9]+/g,' ').trim()}
function baseTitle(t){return nrm((t||'').replace(/\s*[\(\[][^\)\]]*[\)\]]/g,'').replace(/\s+-\s+.*$/,''))}
function primaryArtist(a){return nrm((a||'').split(/,|&| feat\.? | ft\.? | x | with /i)[0])}
/* the same recording on several albums (Hot Fuss, Direct Hits...) collapses to one row; remixes and live takes stay apart */
function dupKey(x){return primaryArtist(x.a)+'|'+nrm((x.t||'').replace(/\s*[\(\[][^\)\]]*(remaster|mono|stereo|bonus|deluxe|from |soundtrack|version\b)[^\)\]]*[\)\]]/gi,'').replace(/\s+-\s+.*remaster.*$/i,''))}
/* the same song, for finding the MixTapes it's in: looser than dupKey, as a featured artist or a radio edit in the title doesn't matter,
   but a live, acoustic or remixed version is still another song. Titles with no letters we can compare go by id */
var SK=new WeakMap();
function songKey(x){
  var k=SK.get(x);if(k) return k;
  var t=(x.t||'').replace(/\s*[\(\[]\s*(feat|ft|featuring|with)\b[^\)\]]*[\)\]]/gi,'').replace(/\s*[\(\[]\s*(radio|single|album|original|explicit) (edit|version|mix)\s*[\)\]]|\s+-\s+(radio|single|album|original) (edit|version|mix)$/gi,'');
  var v=nrm((t.match(/[\(\[][^\)\]]*[\)\]]|\s-\s.*$/g)||[]).join(' ')).match(VARIANT);
  k=nrm(t)&&primaryArtist(x.a)?dupKey({a:x.a,t:t})+(v?'|'+v[1]:''):'#'+x.id;
  SK.set(x,k);return k;
}
var SX=new WeakMap();
function sIdx(x){
  var c=SX.get(x);if(c) return c;
  var t=nrm(x.t),a=nrm(x.a),ex=nrm((G[x.g]||'')+' '+(x.gn||'')+' '+(x.st||[]).join(' ')+' '+(x.md||[]).join(' ')+' '+(x.dec||''));
  c={t:t,a:a,tw:t.split(' '),aw:a.split(' '),xw:ex.split(' '),tc:t.replace(/ /g,''),ac:a.replace(/ /g,''),bt:baseTitle(x.t),pa:primaryArtist(x.a)};c.bc=c.bt.replace(/ /g,'');c.pc=c.pa.replace(/ /g,'');SX.set(x,c);return c;
}
function hasWord(ws,tk,pre){for(var i=0;i<ws.length;i++){if(ws[i]===tk||(pre&&ws[i].indexOf(tk)===0))return true}return false}
/* -1 = not a match. Every word typed must land in the title, the artist or the song's genre/tags (little words like "the" may miss).
   pos is Apple's place for a song the library doesn't have. There is an unknown song called nearly anything, "Blinding" included, so a title
   that is just what's typed so far only counts in full near the top of Apple's list; further down it's worth no more than the start of a title */
function sScore(x,toks,qn,qc,pos){
  var I=sIdx(x),s=0,inTA=0,far=function(full,k){return pos==null?full:25+(full-25)*Math.exp(-pos/k)};
  for(var i=0;i<toks.length;i++){
    var tk=toks[i];
    if(hasWord(I.tw,tk))s+=10,inTA++;
    else if(hasWord(I.aw,tk))s+=8,inTA++;
    else if(hasWord(I.tw,tk,1))s+=6,inTA++;
    else if(hasWord(I.aw,tk,1))s+=5,inTA++;
    else if(tk.length>=3&&(I.tc.indexOf(tk)>=0||I.ac.indexOf(tk)>=0))s+=3,inTA++;
    else if(hasWord(I.xw,tk,tk.length>=3))s+=2;
    else if(!STOPW[tk])return -1;
  }
  /* the whole query is the title, the artist, or both: the best of these counts once (a band named after its hit does not double up) */
  var ph=0,qp=" "+qn+" ";
  if(I.bt===qn||(qc.length>=4&&I.bc===qc))ph=far(60,4);else if(I.bt&&I.bt.indexOf(qn)===0)ph=25;else if((" "+I.t+" ").indexOf(qp)>=0)ph=15;
  if(I.a===qn||I.pa===qn||(qc.length>=4&&I.pc===qc))ph=Math.max(ph,60); // "acdc" finds AC/DC
  if(I.bt&&I.pa&&qn!==I.bt&&qp.indexOf(" "+I.bt+" ")>=0&&qp.indexOf(" "+I.pa+" ")>=0)ph=Math.max(ph,120); // "title artist" or "artist title"
  else [I.pa,I.pa.replace(/^the /,"")].forEach(function(pa){ // artist plus part of the title: "queen bohemian", "weeknd blinding"
    if(!pa||qn===pa||qp.indexOf(" "+pa+" ")<0)return;
    var rest=qp.replace(" "+pa+" "," ").trim();
    if(rest&&(" "+I.bt).indexOf(" "+rest)>=0)ph=Math.max(ph,far(90,15));
  });
  s+=ph;
  if(!inTA)s-=10; // matched only on genre/tags
  var vm=I.t.match(VARIANT);if(vm&&qn.indexOf(vm[1])<0)s-=20;
  if(FAKEART.test(I.a)&&!FAKEART.test(qn))s-=40;
  return s;
}
/* every artist in the library, by the name on their songs: n songs, ls listeners in all, x their best-known song */
var LIBART={v:-1,list:[]};
function libArtists(){
  if(LIBART.v===SONGS.length) return LIBART.list;
  var by={};
  SONGS.forEach(function(x){
    var k=sIdx(x).a,a=by[k],ls=x.ls||0;if(!k) return;
    if(!a) a=by[k]={k:k,s:k.replace(/^the /,''),x:x,ls:0,n:0};
    a.ls+=ls;a.n++;if(ls>(a.x.ls||0))a.x=x;
  });
  /* "Lady Gaga & Bruno Mars" on a single song is two artists; Earth, Wind & Fire have several */
  LIBART={v:SONGS.length,list:Object.keys(by).map(function(k){return by[k]}).filter(function(a){return (a.n>1||!/[,&]/.test(a.x.a))&&!FAKEART.test(a.k)})};
  return LIBART.list;
}
/* the artist a search is after, if it's one people know: some have no listener count, so 5 songs in the library will do too. Their full
   name is enough. With part of it, they also need more listeners than the best-known song whose title starts that way: "hello" is Adele's song, not Helloween */
function crateArtist(qn){
  var qc=qn.replace(/ /g,''),full=null,part=null,rival=0; if(qc.length<2) return null;
  libArtists().forEach(function(a){
    var c=a.s.replace(/ /g,'');
    if(a.k===qn||a.s===qn||c===qc){if((a.ls>=1e5||a.n>=5)&&(!full||a.ls>full.ls))full=a}
    else if(qc.length>2&&((' '+a.k).indexOf(' '+qn)>=0||(qc.length>3&&c.indexOf(qc)===0))&&(a.ls>=5e5||a.n>=5)&&(!part||a.ls>part.ls))part=a;
  });
  if(full||!part) return full;
  SONGS.forEach(function(x){if((x.ls||0)>rival&&sIdx(x).t.indexOf(qn)===0)rival=x.ls});
  return part.ls>=rival?part:null;
}
var TOPN=8,SCACHE={k:'',artist:null,top:[],rest:[]};
/* what a typed search shows. artist: see crateArtist. top: the library's best matches, worked out without Apple's songs, so they stay put when those arrive.
   rest: everything else, the library's and Apple's together */
function crateFind(q){
  var qn=nrm(q),remote=S.cs.q===q?S.cs.remote:null,k=JSON.stringify([qn,SONGS.length,remote?remote.length:-1,S.digG,S.digS]);
  if(SCACHE.k===k) return SCACHE;
  var fit=function(b){return digMatch(b.x)},lib=crateRank(qn).filter(fit),words=qn.split(' ').filter(function(w){return !STOPW[w]}).length||1,kept={};
  var top=lib.filter(function(b){return b.m>=5*words}).slice(0,TOPN); // every word starts a word of the title or artist
  top.forEach(function(b){kept[dupKey(b.x)]=1});
  var rest=(remote?crateRank(qn,remote).filter(fit):lib).filter(function(b){return !kept[dupKey(b.x)]}).slice(0,300-top.length),song=function(b){return b.x};
  var ar=crateArtist(qn);
  if(ar&&S.digG.length&&!SONGS.some(function(x){return sIdx(x).a===ar.k&&digMatch(x)})) ar=null; // nothing of theirs in the picked genres
  return SCACHE={k:k,artist:ar&&ar.x,top:top.map(song),rest:rest.map(song)};
}
/* the library's matches, and Apple's if given, best first. m is how well the words match, s adds how well known the song is */
function crateRank(qn,remote){
  var toks=qn?qn.split(' '):[],qc=qn.replace(/ /g,''),best={};
  if(!toks.length) return [];
  var add=function(x,m,pop){var d=dupKey(x),b=best[d],s=m+pop;if(!b||s>b.s||(s===b.s&&x.o!=null&&b.x.o==null))best[d]={x:x,s:s,m:m,pop:pop}};
  SONGS.forEach(function(x){
    var s=sScore(x,toks,qn,qc);if(s<0)return;
    var p=8+Math.log(1+(x.ls||0))/Math.LN10*3+(CHARTS.hot&&CHARTS.hot[x.id]?5:0);add(x,s,p);
  });
  if(remote) remote.forEach(function(x){
    var c=CAT[x.id]&&CAT[x.id].o!=null?CAT[x.id]:x,s=sScore(c,toks,qn,qc,c.o!=null?null:x.pos);
    if(s<0)s=0; // Apple matched it on something we can't see (album, lyrics): keep it, ranked low
    var p=c.o!=null?8+Math.log(1+(c.ls||0))/Math.LN10*3:18*Math.exp(-x.pos/25);add(c,s,p);
  });
  /* originals first: among songs with the same title, the best-known take (most listeners, or Apple's first) outranks covers */
  var bs=Object.keys(best).map(function(d){return best[d]}),top={};
  bs.forEach(function(b){var t=sIdx(b.x).bt;if(!VARIANT.test(sIdx(b.x).t)&&(!top[t]||b.pop>top[t].pop))top[t]=b});
  Object.keys(top).forEach(function(t){top[t].s+=15});
  return bs.sort(function(a,b){return b.s-a.s});
}
function crateResults(){
  var q=S.crateQ.trim();
  if(!q){
    var dl=digList();
    return digPanel()+'<div class="sh" style="padding-top:12px;align-items:center"><h2 style="font-size:var(--t15)">'+(S.digG.length?dl.length.toLocaleString()+(dl.length===1?' song':' songs'):'Trending now')+'</h2>'+(S.digG.length?'<div class="cap">Trending first</div>':'')+'</div>'+
      (dl.length?autoRows(dl,'cr0',DIGSTEP):'<div class="empty"><b>No songs here yet</b>Try another subgenre.</div>');
  }
  var f=crateFind(q),top=f.top,rest=f.rest,n=top.length+rest.length,live=S.cs.q===q;
  var note=live&&S.cs.loading?waiting('Searching Apple Music for more','slim'):
    (live&&S.cs.fail?'<div class="help" style="padding:10px 20px 0">Live search is unavailable right now. Showing songs from the library.</div>':'');
  if(!n) return (live&&S.cs.loading)?waiting('Searching Apple Music'):
    digPanel()+note+'<div class="empty"><b>No songs found</b>Nothing matches "'+esc(S.crateQ)+'"'+(S.digG.length?' in '+esc(S.digG.map(function(g){return G[g]}).join(' or '))+'.<div style="margin-top:14px"><button class="pill" data-a="dg:all">Search every genre</button></div>':'. Try an artist or a different spelling.')+'</div>';
  var head=function(h,cap){return '<div class="sh" style="padding-top:12px"><h2 style="font-size:var(--t15)">'+h+'</h2>'+(cap?'<div class="cap">'+cap+'</div>':'')+'</div>'};
  var num=n+(n>=300?'+':'')+' result'+(n===1?'':'s');
  var ar=f.artist?head('Artist')+artistRow(f.artist):'';
  if(!top.length) return digPanel()+ar+note+head(num,'Best matches first')+autoRows(rest,'cr1',100);
  /* anything that comes and goes while Apple answers sits under the top results, so they never move. Playback runs through both lists */
  return digPanel()+ar+head('Top results')+autoRows(top,'cr1',TOPN,top.concat(rest))+
    (rest.length||note?head('More results',note&&S.cs.loading?'':num)+note+autoRows(rest,'cr1',100,top.concat(rest)):'');
}
/* an artist above the songs, opening their page; s is one of their songs, for the picture and to look them up by */
function artistRow(s){
  return '<div class="row arow"><button class="rmain" data-a="artist:'+s.id+'" aria-label="'+esc(s.a)+', artist page"><div class="art" style="'+sart(s)+'"></div>'+
    '<div class="tx"><div class="ti ell" title="'+esc(s.a)+'">'+esc(s.a)+'</div><div class="su ell">Top tracks and albums</div></div><span class="go">'+ic('back',18)+'</span></button></div>';
}
/* The library gives songs the artwork of the album they first came out on (oa, set by build-charts.mjs), and so do the starter MixTapes
   for songs the library doesn't have. The same song under another Apple id, from a MixTape or a search, gets it too, with that album's id and name */
var ORIG={v:'',by:{}};
function original(x){
  var v=SONGS.length+'|'+!!CHARTS.full;
  if(ORIG.v!==v){ORIG={v:v,by:{}};VASeed.SONGS.concat(SONGS).forEach(function(s){if(s.oa||(s.o==null&&s.al))ORIG.by[songKey(s)]=s})}
  var s=!x.oa&&x.o==null&&ORIG.by[songKey(x)];
  if(s){x.art=s.art;x.al=s.al;x.an=s.an;x.oa=1}
  return x;
}
function originals(){Object.keys(CAT).forEach(function(id){original(CAT[id])})}
/* songs from Apple join CAT; ones the library already has keep the library's copy. Returns the copies in use */
function keepSongs(items){return items.map(function(x){var c=CAT[x.id];if(c&&c.o!=null){c.aid=x.aid;if(!c.oa){c.al=x.al;c.an=x.an}return c}x.tone=TONE_G[x.g]||'graphite';if(c&&c.oa&&!x.oa){x.art=c.art;x.al=c.al;x.an=c.an;x.oa=1}return CAT[x.id]=original(x)})}
var searchT=null;
function crateUpdate(){var n=$('#cres');if(n){n.innerHTML=crateResults();waves()}}
function crateSearchSoon(ms){
  clearTimeout(searchT);
  var q=S.crateQ.trim();
  delete S.more.cr1;
  if(q.length<2){S.cs={q:'',remote:null,loading:false,fail:false};crateUpdate();return}
  crateUpdate(); // library matches show right away
  if(S.cs.q===q&&!S.cs.fail) return; // typed back to the search that's already loaded, or on its way
  searchT=setTimeout(function(){
    var cs=S.cs={q:q,remote:null,loading:true,fail:false};crateUpdate();
    /* kept even if the text has changed since, in case it's typed back, unless a newer search has started */
    var done=function(items){
      if(S.cs!==cs) return;
      S.cs={q:q,remote:items,loading:false,fail:!items};
      if(S.crateQ.trim()===q) crateUpdate();
    };
    VAApi.search(q).then(function(items){if(S.cs===cs)keepSongs(items);done(items)}).catch(function(){done(null)});
  },ms);
}
/* Rows for a song list without numbers (Search, Liked songs): no number column, so the playing bars sit on the artwork. More rows load by themselves at the bottom; playback runs through the whole list. */
function autoRows(list,key,step,all){
  var ids=(all||list).map(function(s){return s.id});
  return More.list(list,S.more[key]||step,step,function(s){return row(s,{key:key,list:ids})},function(n){S.more[key]=n});
}
/* the same for a grid of MixTapes */
function autoTiles(list,key,step){return More.list(list,S.more[key]||step,step,likeTile,function(n){S.more[key]=n},'tgrid')}
/* Show more: S.more[key] is how many items a section has open. Each press opens one more step. */
S.more={};
function capped(key,list,step){
  var n=S.more[key]||step;
  return {items:list.slice(0,n),btn:list.length>n?moreBtn('showmore:'+key+':'+step):''};
}
/* no count of what's left: it makes the library feel limited */
function moreBtn(a){return '<div style="padding:14px 20px 24px;text-align:center"><button class="pill" data-a="'+a+'">Show more</button></div>'}
 
/* a MixTape in a grid, with its likes and its DJ */
function likeTile(t){
  var n=likeCount(t.id);
  return '<button class="tg" data-a="tape:'+t.id+'" data-lp="tapemore:'+t.id+'" title="'+esc(t.title)+'"><div class="c" style="'+coverStyle(t)+'"></div><div class="n ell2">'+esc(t.title)+'</div><div class="b byl"><span class="lks">'+
     ic('heart',11,{fill:'currentColor',sw:0}).replace('<svg','<svg style="vertical-align:-1px;margin-right:3px"')+n+' ·</span>'+ownerHtml(t,1)+'</div></button>';
}
function viewMe(){
  var mt=orderedTapes();
  var body;
  if(S.meTab==='tapes'){
    var mtCap=capped('mine',mt,35); // 35 and the New MixTape tile fill 12 rows of 3
    body='<div class="tgrid">'+mtCap.items.map(function(t){return '<button class="tg" data-drag="tape:'+t.id+'" data-a="tape:'+t.id+'" data-lp="tapemore:'+t.id+'" title="'+esc(t.title)+'"><div class="c" style="'+coverStyle(t)+'"></div><div class="n ell2">'+esc(t.title)+'</div><div class="b">'+t.songs.length+'/'+limitOf(t)+' songs</div></button>'}).join('')+
      '<div><button class="newt" data-a="newtape"><span>'+ic('plus',26)+'</span>New MixTape</button></div></div>'+mtCap.btn;
  }else if(S.meTab==='ltapes'){
    var lt=likedOthers();
    body=lt.length?autoTiles(lt,'ltapes',24):
      '<div class="empty"><b>No liked MixTapes yet</b>Tap the heart on another DJ\'s MixTape to keep it here.<div style="margin-top:14px"><button class="pill" data-a="popular">See Hot MixTapes</button></div></div>';
  }else{
    var ls=likedIds().map(SB).filter(Boolean);
    body=ls.length?autoRows(ls,'liked',50):'<div class="empty"><b>No liked songs yet</b>Tap the heart on any song to keep it here.</div>';
  }
  var tab=function(k,label,n){return '<button data-a="metab:'+k+'" aria-pressed="'+(S.meTab===k)+'">'+label+'<span>'+n+'</span></button>'};
  var bn=BANNERS[S.banner]();
  return '<div class="me"><div class="banner" style="'+bn+'"><div class="blogo'+(bannerDark(bn)?'':' dark')+'">'+logoBtn()+'</div><button class="gear" data-a="settings" aria-label="Settings">'+ic('gear',22)+'</button>'+(S.inbox.length?'<button class="bavatar" data-a="account" aria-label="Account menu'+inboxLabel()+'" aria-haspopup="menu" aria-expanded="'+S.pop+'" style="'+meAv()+'">'+inboxBadge()+'</button>':'<div class="bavatar" style="'+meAv()+'"></div>')+'</div>'+
   '<div class="mhead"><h1>'+nameLink(S.user)+'</h1><p>'+(isGuest()?(Store.guestMode()==='edit'?'Guest DJ default · liked and pinned MixTapes follow DJDustin':Store.guestMode()==='sandbox'?'Guest DJ · your changes stay on this device':'Shared name · anyone using Guest DJ can edit these MixTapes'):(S.user.protected?'Locked name · ':'Open name · ')+'up to '+(S.user.premium?20:12)+' songs per MixTape')+'</p></div>'+
   '<div style="padding:16px 20px 0"><div class="seg two">'+tab('tapes','My MixTapes',mt.length)+tab('ltapes','Liked MixTapes',likedOthers().length)+tab('liked','Liked music',Object.keys(S.liked).length)+'</div></div>'+body+
   '<div class="credit">'+siteLink()+'</div></div>';
}
/* Dustin Do's logo with a left caret, to the app's page on his site, dustindo.com/works/va: above the phone on desktop, and where that doesn't fit (css), at the end of the Me
   page and the sign-in screen. Website only: the iOS app must never have it, so there this is empty. ontouchstart: iPhones show :active only with it */
function siteLink(id){return NATIVE?'':'<a class="sitelink"'+(id?' id="'+id+'"':'')+' href="https://dustindo.com/works/va/" aria-label="Back to Various Artists by DD on Dustin Do\'s site, dustindo.com" ontouchstart="">'+ic('back',16)+'<span>back to<i></i></span></a>'}
 
/* the cover picker needs your own MixTape and at least two different artworks to choose from */
function canPick(t){return t.owner==='me'&&tapeArts(t).length>1}
function viewTape(id,hit){
  var t=tapeBy(id); if(!t) return topbar('')+'<div class="empty"><b>MixTape not found</b>It may have been deleted, or the link is incomplete.</div>';
  var own=t.owner==='me', lim=limitOf(t), liked=S.likedTapes.indexOf(t.id)>=0, pinned=isPinned(t);
  var ids=t.songs.slice(),hk=hit&&SB(hit)?songKey(SB(hit)):null; // hit: the song you came from, outlined
  var rows=t.songs.length?t.songs.map(function(sid,i){return row(SB(sid),{rank:i+1,key:'tp'+t.id,list:ids,tape:own?t.id:'',hit:hk&&songKey(SB(sid))===hk})}).join(''):
    '<div class="empty"'+(own?' style="padding-bottom:8px"':'')+'><b>No songs yet</b>'+(own?'Add some from your liked music, or find more in Search.':'')+'</div>';
  /* your own MixTape, while it has open slots */
  if(own&&t.songs.length<lim) rows+='<div class="addmore"><button class="pill" data-a="addliked:'+t.id+'">+ Liked Music</button><button class="pill" data-a="tab:crate">Search</button></div>';
  return topbar('',own?'':'')+
   '<div class="tcover" style="'+coverStyle(t)+'">'+(canPick(t)?'<button class="cvbtn" data-a="covers:'+t.id+'" aria-label="Choose cover art" title="Choose cover art">'+ic('image',20)+'</button>':S.admin?'<button class="cvbtn" data-a="cover:'+t.id+'" aria-label="Upload cover art" title="Upload cover art">'+ic('image',20)+'</button>':'')+'</div>'+
   '<div class="tmeta"><h1>'+esc(t.title)+(own?'<button class="btn0" data-a="askrename:'+t.id+'" aria-label="Edit name and description" title="Edit name and description" style="color:var(--muted);margin-left:8px;vertical-align:2px;padding:4px">'+ic('pencil',18)+'</button>':'')+'</h1><div class="by">by '+ownerHtml(t)+'</div>'+
   (t.desc?'<p class="tdesc">'+esc(t.desc)+'</p>':'')+
   '<span class="cnt'+(t.songs.length>=lim?' full':'')+'">'+t.songs.length+'/'+lim+' songs'+(t.songs.length>=lim?' · full':'')+'</span>'+
   '<button class="cnt lkb" data-a="likers:'+t.id+'"'+(likeCount(t.id)?' aria-label="'+likeCount(t.id)+' likes, see who"':' disabled')+'>'+ic('heart',12,{fill:'currentColor',sw:0}).replace('<svg','<svg style="vertical-align:-1px;margin-right:4px"')+likeCount(t.id)+(likeCount(t.id)===1?' like':' likes')+'</button>'+
   tagRow(tapeTags(t),'justify-content:center;padding:12px 0 0')+'</div>'+
   '<div class="acts"><button class="pill" data-a="playtape:'+t.id+'"'+(t.songs.length?'':' disabled style="opacity:.4"')+'>'+PLAY+' Play</button>'+
   '<button class="round'+(liked?' on':'')+'" data-a="liketape:'+t.id+'" aria-label="'+(liked?'Unlike MixTape':'Like MixTape')+'" aria-pressed="'+liked+'">'+ic('heart',22,{fill:liked?'currentColor':'none'})+'</button>'+
   '<button class="round'+(pinned?' on':'')+(liked||own?'':'" disabled style="opacity:.4')+'" data-a="pintape:'+t.id+'" aria-label="'+(pinned?'Unpin':'Pin to the top on Home')+'" aria-pressed="'+pinned+'">'+ic('pin',20,{fill:pinned?'currentColor':'none'})+'</button>'+
   '<button class="round" data-a="share:'+t.id+'" aria-label="Share MixTape" title="Share MixTape">'+ic('share',20,{fill:'currentColor'})+'</button>'+
   '<button class="round" data-a="tapemore:'+t.id+'" aria-label="More options">'+DOTS+'</button></div>'+rows;
}

/* ---------- sharing: every MixTape has a link, ?tape=<id>, which opens right on it. Someone with no name here opens it as Guest DJ ---------- */
var LINK=null; // the MixTape this visit's link asks for, until it has been opened
try{LINK=new URLSearchParams(location.search).get('tape')||null}catch(e){}
/* Inside the iOS app (Capacitor) the page isn't on the web, so links point at the website, and the phone's own share sheet and haptics are used */
/* Copyright notice at the bottom of Settings */
var OWNER='\u00A9 2026 Dustin Do. All rights reserved.';
var CAP=window.Capacitor,NATIVE=!!(CAP&&CAP.isNativePlatform&&CAP.isNativePlatform()),SITE='https://dustindo.com/va/';
var Native=NATIVE&&CAP.registerPlugin?{share:CAP.registerPlugin('Share'),haptics:CAP.registerPlugin('Haptics')}:{};
/* Terms, privacy and contact (App Store guidelines 1.2 and 5.1.1): linked from sign-in and Settings. The pages are on the website, so the iOS app
   opens them there */
var LEGAL={terms:(NATIVE?SITE:'')+'terms/',privacy:(NATIVE?SITE:'')+'privacy/',email:'me@dustindo.com'};
var legalLink=function(k,label){return '<a href="'+LEGAL[k]+'" target="_blank" rel="noopener" style="color:inherit;text-decoration:underline;text-underline-offset:2px">'+label+'<span class="sr"> (opens in a new tab)</span></a>'};
/* Objectionable words in what DJs type (DJ names, MixTape names and descriptions). Song titles come from Apple and aren't checked.
   Common swaps (0 for o, $ for s) are undone first. STRONG are found inside a word, also with marks between its letters or spelled out one letter
   at a time, but never across two words, so "Music Until Dawn" is fine; WORDS only as whole words */
var RUDE=(function(){
  var STRONG=['fuck','cunt','nigg','nigr','fagg','faggot','kike','retard','whore','motherf','pedophil','paedophil'];
  var WORDS=['fag','fags','rape','raped','rapist','porn','porno','nazi','nazis','hitler','heil','kkk','pussy','penis','vagina','dildo','jizz','cum','tits','spic','spics','chink','chinks','gook','gooks','coon','coons','dyke','dykes','tranny','wetback','pedo','pedos','molest','slut','sluts','twat','wank','wanker'];
  var swap={'0':'o','1':'i','!':'i','3':'e','4':'a','@':'a','5':'s','$':'s','7':'t','+':'t'};
  var norm=function(v){return String(v||'').toLowerCase().replace(/[01!34@5$7+]/g,function(c){return swap[c]})};
  return function(v){
    var n=norm(v),words=n.split(/[^a-z]+/),run='',bits=[];
    n.split(/[\s_.-]+/).forEach(function(w){
      w=w.replace(/[^a-z]/g,'');
      if(w.length===1){run+=w;return} // f u c k, f.u.c.k
      if(run){bits.push(run);run=''}
      bits.push(w);
    });
    if(run) bits.push(run);
    return bits.some(function(b){return STRONG.some(function(w){return b.indexOf(w)>=0})})||words.concat(bits).some(function(w){return WORDS.indexOf(w)>=0});
  };
})();
var RUDE_MSG='That has words that aren\'t allowed here. Try something else.',RUDE_NAME='That DJ name has words that aren\'t allowed here. Pick another one.';
/* Full songs for Apple Music subscribers. The iPhone app plays them with AppleMusicPlugin.swift, the website with js/apple-music-web.js, which
   has the same methods and is off until js/apple-music-config.js has a key. Everyone else hears the 30-second previews. iOS asks once for
   access to Apple Music, the website opens Apple's sign-in; songs play in full once it's allowed and the subscription can play Apple Music's
   catalog, unless turned off in Settings. va.am: 'off' when turned off there, or 'until:<time>' after the question in the player is closed
   with its X, which hides it for a week */
var AM=(function(){
  var P=NATIVE?(CAP.registerPlugin?CAP.registerPlugin('AppleMusic'):null):window.VAMusicKit?window.VAMusicKit():null,pref='',busy=0,st={auth:'',canPlay:false,canOffer:false};
  try{pref=localStorage.getItem('va.am')||''}catch(e){}
  var got=function(r){if(r){st.auth=r.auth||'';st.canPlay=!!r.canPlay;st.canOffer=!!r.canOffer}return st};
  var call=function(m,o){busy=Date.now();return P?P[m](o||{}):Promise.reject(new Error('No Apple Music here'))};
  if(P){
    P.status().then(function(r){got(r);amDraw()},function(){P=null;if(!S.user)amDraw()}); // an app build without the plugin: previews only
    P.addListener('subscription',function(r){got(r);amDraw()}).catch(function(){});
    /* progress, and a pause or play from the lock screen or Control Center. Right after a tap here, the player may not have caught up yet */
    P.addListener('state',function(r){
      if(!S.full||!S.playing) return;
      if(r.duration)S.dur=r.duration;
      S.prog=S.dur?Math.min(1,r.time/S.dur):0;progUpdate();
      if(r.playing!==S.isPlaying&&Date.now()-busy>1500){S.isPlaying=r.playing;render({keep:1})}
    }).catch(function(){});
    P.addListener('ended',function(){if(S.full&&S.playing){step(1);render({keep:1})}}).catch(function(){});
    if(!NATIVE){
      P.addListener('media',function(){if(S.full)mediaKeys()});
      P.addListener('previews',function(){ // Apple only played its preview: go back to ours
        AM.save('until:'+(Date.now()+7*864e5));
        if(S.full&&S.playing){if(S.isPlaying)startAudio();else dropFull()}
        render({keep:1});toast('Apple Music only gave a preview. Full songs need an active subscription and a browser that can play Apple Music.');
      });
    }
  }
  return {
    here:function(){return !!P},
    web:function(){return !!P&&!NATIVE},
    prepare:function(){if(AM.web())P.prepare()}, // the website: get Apple's sign-in ready before it's tapped
    disconnect:function(){return call('disconnect').then(function(){got({});AM.save('until:'+(Date.now()+7*864e5))})}, // the website only; on iPhone it's in the Settings app
    ready:function(){return !!P&&st.auth==='authorized'&&st.canPlay}, // Apple Music here can play full songs
    on:function(){return AM.ready()&&pref!=='off'},
    pref:function(){return pref},
    save:function(v){pref=v;try{v?localStorage.setItem('va.am',v):localStorage.removeItem('va.am')}catch(e){}},
    /* the question in the player: until full songs are on, its X is tapped, or the phone doesn't allow Apple Music at all */
    ask:function(){var u=/^until:(\d+)$/.exec(pref);return !!P&&(pref===''||!!u&&Date.now()>+u[1])&&!AM.ready()&&st.auth!=='restricted'},
    start:function(){return !!P&&!AM.ready()&&st.auth!=='restricted'}, // the sign-in screen: whenever it isn't connected
    connect:function(){return call('connect').then(got)},
    offer:function(id){return call('offer',id?{id:String(id)}:{})},
    play:function(id){return call('play',{id:String(id)})},
    pause:function(){call('pause').catch(function(){})},
    resume:function(){call('resume').catch(function(){})},
    stop:function(){if(P)call('stop').catch(function(){})},
    seek:function(t){call('seek',{time:t}).catch(function(){})}
  };
})();
function buzz(){if(Native.haptics)Native.haptics.impact({style:'LIGHT'}).catch(function(){})}
function tapeLink(id){return (NATIVE?SITE:location.origin+location.pathname.replace(/index\.html$/,''))+'?tape='+encodeURIComponent(id)}
function openLink(){
  if(!LINK) return;
  var t=tapeBy(LINK); if(t) hydrate(t.songs);
  S.tab='home';S.stack=[{type:'tape',id:LINK}];LINK=null;
}
/* the phone's or browser's own Back (button or swipe) returns to the screen you were on before, whichever tab or page that was, and only
   leaves the app from the first one. Each screen you go to is one entry in the browser's history, and so is whatever is open on top
   (the full player, a menu or a sheet), so Back closes that first.
   After every redraw sync() compares the entry with what's on screen: a new screen adds an entry, tabs included, even Home. Closing what's
   on top and the app's back arrow (Nav.up) step back instead. No other button needs to know about it.
   Each entry holds its tab and pages, with the songs they need, which is enough for Back, Forward and a reload to open them again.
   The address follows the MixTape on screen, so copying it or reloading works too. Not for one that's only on this device */
var Nav=(function(){
  var at=0,going=0,goKey=''; // at: the entry the last sync left us on; going: our own step back, waiting for the browser to finish it
  var fix=false,rising=false,alias={}; // fix: the screen came from this entry, so correct it, don't add one; rising: the back arrow was used; alias: MixTapes' old ids -> new
  try{history.scrollRestoration='manual'}catch(e){}
  var state=function(){return (history.state&&history.state.va)||null};
  /* the Guest DJ notice closes with Confirm, a tap outside it or Escape, but not Back, so it isn't something to step back from */
  var onTop=function(){return !!(S.pop||(S.sheet&&S.sheet.type!=='guest'))};
  /* a song or artist page keeps its song's details: after a reload the library isn't there yet when the page is drawn */
  var ofSong=function(v){return v.type==='song'||v.type==='artist'};
  var packed=function(v){return ofSong(v)&&SB(v.id)?Object.assign({},v,{s:snap(v.id)}):v};
  var renamed=function(v){return v.type==='tape'&&alias[v.id]?Object.assign({},v,{id:alias[v.id]}):v};
  /* a screen as text, to tell two apart. Without the song details, which can change while it's open */
  function keyOf(x){return x.tab+JSON.stringify((x.stack||[]).map(function(v){v=Object.assign({},renamed(v));delete v.s;return v}))}
  var HOME={tab:'home',stack:[]};
  function here(){return S.user?{tab:S.tab,stack:S.stack}:HOME}
  /* d: its place in the trail, 0 being the first. up: the key of the screen before it */
  function write(how,scr,d,up,top){
    var x={tab:scr.tab,stack:scr.stack.map(packed),d:d};
    if(up!=null) x.up=up;
    if(top) x.top=1;
    if(how==='pushState'||JSON.stringify(state())!==JSON.stringify(x)||location.pathname+location.search+location.hash!==url(x)) history[how]({va:x},'',url(x));
    at=d;
  }
  function step(n){
    var id=going=Date.now();goKey=keyOf(here());at+=n;history.go(n);
    setTimeout(function(){if(going===id){going=0;sync()}},1500); // the browser never answered: carry on from where it is
  }
  function url(x){
    var v=x.stack[x.stack.length-1],on=v&&v.type==='tape'&&tapeBy(v.id)&&!Store.needsName(v.id);
    return location.pathname+(on?'?tape='+encodeURIComponent(v.id):'')+location.hash;
  }
  function sync(){
    if(S.booting||LINK||going) return;
    try{
      var st=state(),scr=here(),now=keyOf(scr),top=!!S.user&&onTop(),fixing=fix,up=rising;
      fix=rising=false;
      if(!st){ // a new visit. A shared link opens on its MixTape, with Home behind it
        write('replaceState',HOME,0);
        if(now!==keyOf(HOME)) write('pushState',scr,1,keyOf(HOME));
      }else{
        var same=keyOf(st)===now;
        at=st.d;
        if(!S.user&&st.d){step(-st.d);return} // logged out: nothing to go back to
        if(st.top&&!top&&same){step(-1);return} // closed what was on top
        if(up&&!st.top&&st.d&&st.up===now){step(-1);return}
        if(same||fixing||up||st.top) write('replaceState',scr,st.d,st.up,st.top&&same); // going somewhere from the player or a menu takes its place
        else write('pushState',scr,st.d+1,keyOf(st));
      }
      if(top&&!state().top) write('pushState',scr,at+1,now,true);
    }catch(e){} // no history here (some in-app browsers): the back arrow still works
  }
  /* pages from an entry, for Forward and reloads. A page whose song or MixTape isn't known any more is left out */
  function pages(list){
    return (list||[]).map(function(v){
      v=Object.assign({},renamed(v));
      if(v.s&&!SB(v.id)) unsnap(v.s);
      delete v.s;return v;
    }).filter(function(v){return v.type==='tape'?tapeBy(v.id):ofSong(v)?SB(v.id):true});
  }
  function loadTop(){
    var v=S.stack[S.stack.length-1]; if(!v) return;
    if(v.type==='tape') hydrate(tapeBy(v.id).songs);
    if(v.type==='song') hydrate([v.id]);
    if(v.type==='artist') loadArtist(v.id);
    if(v.type==='album') loadAlbum(v.id);
  }
  window.addEventListener('popstate',function(){
    if(going){going=0;if(keyOf(here())===goKey)fix=true;sync();return}
    if(S.booting||!S.user) return;
    var st=state();
    if(!st||(S.sheet&&S.sheet.type==='guest')){sync();return}
    Drag.drop();
    var wasX=S.tab==='x'&&!S.stack.length,to=pages(st.stack);
    /* a MixTape deleted since has nothing to show, so Back passes it by */
    if(st.d&&st.d<at&&to.length<(st.stack||[]).length){at=st.d;history.back();return}
    closeSheet();
    S.stack=to;S.tab=st.tab;fix=true;
    var isX=S.tab==='x'&&!S.stack.length;
    if(isX&&!wasX) xEnter(); else if(wasX&&!isX) xLeave();
    at=st.d;loadTop();render({keep:1});
  });
  /* after a reload: back to where you were. False when this is a new visit */
  function restore(){
    var st=state(); if(!st) return false;
    S.tab=SHOW_X||st.tab!=='x'?st.tab:'home';S.stack=pages(st.stack);fix=true;loadTop();return true;
  }
  return {sync:sync,restore:restore,up:function(){rising=true},rename:function(ids){Object.assign(alias,ids)}};
})();
function shareText(t){return '"'+t.title+'", a MixTape by '+dn(t.owner==='me'?S.user.name:(DB(t.owner)||{name:t.owner}).name)+' on Various Artists by DD'}
/* the rows of the share sheet. Apps with no web link for sharing (Instagram, TikTok, Discord…) are reached through More apps or Copy link */
function shareRows(t){
  var u=tapeLink(t.id),x=shareText(t),e=encodeURIComponent,both=e(x+'\n'+u);
  var touch=window.matchMedia&&matchMedia('(pointer:coarse)').matches;
  var out=function(icon,label,href,web){
    return '<a class="srow" href="'+esc(href)+'"'+(web?' target="_blank" rel="noopener noreferrer"':'')+'><span class="ico">'+ic(icon,22)+'</span>'+label+(web?'<span class="sr"> (opens in a new tab)</span>':'')+'</a>';
  };
  return '<button class="srow" data-a="sharecopy:'+t.id+'"><span class="ico">'+ic('link',22)+'</span>Copy link</button>'+
   (touch?out('chat','Messages','sms:?&body='+both):'')+
   out('wa','WhatsApp','https://wa.me/?text='+both,1)+
   out('mail','Email','mailto:?subject='+e(x)+'&body='+both)+
   out('fb','Facebook','https://www.facebook.com/sharer/sharer.php?u='+e(u),1)+
   out('xcom','X','https://x.com/intent/post?text='+e(x)+'&url='+e(u),1)+
   (navigator.share||Native.share?'<button class="srow" data-a="sharemore:'+t.id+'"><span class="ico">'+DOTS+'</span>More apps</button>':'');
}
function copyText(s){
  if(navigator.clipboard&&navigator.clipboard.writeText) return navigator.clipboard.writeText(s);
  return Promise.reject(new Error('no clipboard'));
}
/* a guest's own MixTape: give it a DJ name, then go straight on to sharing it */
function claimAndShare(f){
  var id=f.dataset.tape,name=$('#djname').value.trim(),pw=$('#djpass').value,er=$('#djerr'),btn=f.querySelector('button[type=submit]');
  if(btn.disabled) return;
  er.textContent='';
  if(!name){er.textContent='Enter a DJ name first.';$('#djname').focus();return}
  if(RUDE(name)){er.textContent=RUDE_NAME;$('#djname').focus();return}
  var sh=S.sheet,who=S.user;
  btn.disabled=true;btn.textContent='Saving…';
  Promise.resolve().then(function(){return Store.claimName(name,pw)}).then(function(r){
    var re=function(x){return r.ids[x]||x};
    var own=function(l){return l.filter(function(x){return S.given.indexOf(x)<0}).map(re)};
    S.user=r.user;S.likedTapes=own(S.likedTapes);S.pinned=own(S.pinned);S.order=S.order.map(re);S.given=[];S.givenAt={};
    S.tapes.forEach(function(t){t.id=re(t.id)});
    S.stack.forEach(function(v){if(v.type==='tape')v.id=re(v.id)});Nav.rename(r.ids);
    if(S.playing&&/^tp/.test(S.playing.ctxKey))S.playing.ctxKey='tp'+re(S.playing.ctxKey.slice(2));
    var next=S.sheet===sh?{type:'share',id:re(id),saved:true}:S.sheet;
    /* the MixTapes are safely saved by now, so if reading the account back fails, carry on with what's on screen */
    return Store.load(r.user).then(applyLoad,function(e){console.warn(e)}).then(function(){S.sheet=next;render({keep:1});if(!next||!next.saved)toast('Saved as '+esc(r.user.name))});
  }).catch(function(e){
    btn.disabled=false;btn.textContent='Save and share';er.textContent=friendly(e);
    if(S.user!==who||S.sheet!==sh) return;
    var bad=e&&/password|credential/.test(e.code||'')?$('#djpass'):/taken|reserved|bad-name/.test(e&&e.code||'')?$('#djname'):null; if(bad) bad.focus();
  });
}
document.addEventListener('submit',function(e){
  if(e.target.id==='nameform'){e.preventDefault();claimAndShare(e.target)}
  if(e.target.id==='delform'){e.preventDefault();act('delacct',[])}
  if(e.target.id==='premform'){e.preventDefault();act('premsend',[])}
});
 
/* one genre, style or mood: its hot songs and its MixTapes */
function viewTag(kind,k){
  var label=tagLabel(kind,k), tapes=tapesFor(kind,k), songs=songsFor(kind,k,tapes);
  var key='tg'+kind+k, ids=songs.map(function(s){return s.id});
  var what=kind==='g'?'Genre':kind==='st'?'Style':'Mood';
  return topbar(label)+
   '<div class="pagehead" style="padding-top:4px"><p>'+what+' · '+songs.length+' songs · '+tapes.length+' MixTapes</p></div>'+
   (tapes.length?'<section style="padding-top:14px"><div class="sh"><h2>Hot MixTapes</h2><div class="cap">Most liked first</div></div><div class="hrow hs" aria-label="MixTapes in '+esc(label)+'">'+tapes.slice(0,HOT_N).map(hotCard).join('')+'</div></section>':'')+
   '<section class="sec"><div class="sh" style="padding-bottom:4px"><h2>Hot songs</h2><div class="cap">'+esc(label)+'</div></div>'+
   (songs.length?More.list(songs,S.more[key]||50,50,function(s,i){return row(s,{rank:i+1,key:key,list:ids})},function(n){S.more[key]=n}):'<div class="empty"><b>No songs here yet</b>The library is tagged every few hours. Check back soon.</div>')+'</section>';
}
/* a MixTape's styles: the ones at least two of its songs share, so one stray song doesn't put it under a style */
function tapeStyles(t){
  var n={};t.songs.forEach(function(id){var x=SB(id);((x&&x.st)||[]).forEach(function(k){n[k]=(n[k]||0)+1})});
  return Object.keys(n).filter(function(k){return n[k]>1});
}
/* a MixTape's decades: the ones at least a third of its songs come from, since most tapes mix eras on purpose and one old song
   doesn't make it a 60s tape. 'mix' (Across the decades) is five or more decades, or none that leads. Nothing until half its songs have a year */
function tapeDecs(t){
  var n={},k=0;t.songs.forEach(function(id){var y=songYear(id);if(y){var d=decOf(y);n[d]=(n[d]||0)+1;k++}});
  if(!k||k*2<t.songs.length)return [];
  var ds=Object.keys(n),out=ds.filter(function(d){return n[d]*3>=k});
  return ds.length>4||!out.length?out.concat('mix'):out;
}
var POPD=Object.assign({mix:'Across the decades'},DECL);
/* The MixTapes tab, and See More from Home: every MixTape, most liked first, with Charts' decade, genre and style filters */
function viewPopular(isTab){
  var g=S.popG,d=S.popD,st=S.popS,V=CHARTS.vocab||{styles:{}};
  var all=popularTapes().filter(function(t){return t.songs.length}).map(function(t){return {t:t,d:tapeDecs(t)}});
  var inD=all.filter(function(x){return !d.length||d.some(function(k){return x.d.indexOf(k)>=0})}).map(function(x){return x.t});
  var inGenre=function(k){return tapesFor('g',k).filter(function(t){return inD.indexOf(t)>=0})};
  var inG=(g==='all'?inD:inGenre(g)).map(function(t){return {t:t,st:g==='all'?[]:tapeStyles(t)}});
  var ts=inG.filter(function(x){return !st.length||st.some(function(k){return hasStyle(x,k)})}).map(function(x){return x.t});
  var gs=genreOrder().filter(function(k){return k===g||inGenre(k).length}), ds=['mix'].concat(DECS).filter(function(k){return all.some(function(x){return x.d.indexOf(k)>=0})});
  var chips=(ds.length?'<div class="chips hs" role="group" aria-label="Decades, pick any"><button class="cb" data-a="pd:any" aria-pressed="'+(!d.length)+'">Any decade</button>'+ds.map(function(k){return '<button class="cb" data-a="pd:'+k+'" aria-pressed="'+(d.indexOf(k)>=0)+'">'+POPD[k]+'</button>'}).join('')+'</div>':'')+
    '<div class="chips hs" role="group" aria-label="Genre"><button class="cb" data-a="pg:all" aria-pressed="'+(g==='all')+'">All genres</button>'+gs.map(function(k){return '<button class="cb" data-a="pg:'+k+'" aria-pressed="'+(g===k)+'">'+G[k]+'</button>'}).join('')+'</div>'+
    (g==='all'?'':styleChips(inG,V.styles,st,'All '+G[g],'ps',g));
  var tag=[ds.filter(function(k){return d.indexOf(k)>=0}).map(function(k){return POPD[k]}).join(' + '),st.map(function(k){return tagLabel('st',k)}).join(', ')].filter(Boolean).join(' · ');
  var sub=g==='all'&&!d.length?'Every MixTape, most liked first.':ts.length+(g==='all'?'':' '+G[g])+' MixTape'+(ts.length===1?'':'s')+(tag?' · '+tag:'')+', most liked first.';
  return (isTab?'<div class="pagehead"><h1>MixTapes</h1>':topbar('Hot MixTapes')+'<div class="pagehead" style="padding-top:4px">')+'<p>'+esc(sub)+'</p></div>'+chips+
   (ts.length?'':'<div class="empty"><b>No MixTapes here yet</b>Try another decade, genre or style.</div>')+autoTiles(ts,'popular',24);
}
/* See More from Home's Most Mixed: every song in a MixTape, most MixTapes first */
function viewMixed(){
  var mm=mostMixed(),ids=mm.map(function(m){return m.id});
  return topbar('Most Mixed')+'<div class="pagehead" style="padding-top:4px"><p>Songs in the most MixTapes.</p></div>'+
   (mm.length?More.list(mm,S.more.mixed||50,50,function(m,i){return row(SB(m.id),{rank:i+1,key:'mx',list:ids,full:1})},function(n){S.more.mixed=n}):'<div class="empty"><b>No songs yet</b>Songs show up here once they are in a MixTape.</div>');
}
/* ---------- artists and albums, straight from Apple ----------
   ARTISTS is keyed by the song whose artist was tapped, ALBUMS by Apple's album id ('s'+song id until that is known).
   Each entry is {data} once loaded, {fail:1} if Apple could not be reached, or {} while loading. */
var ARTISTS={},ALBUMS={},BYAID={};
var albumId=function(s){return s.al||+(/\/album\/[^\/]*\/(\d+)/.exec(s.url||'')||[])[1]||0};
function pageReady(type,id){var top=S.stack[S.stack.length-1];if(S.user&&top&&top.type===type&&top.id===id)render({keep:true})}
function loadArtist(sid){
  var c=ARTISTS[sid]; if(c&&!c.fail) return;
  ARTISTS[sid]={};var s=SB(sid);
  (s.aid?Promise.resolve(s.aid):VAApi.artistOf(sid,s.a.split(/,| & | feat\.? /)[0])).then(function(aid){
    return BYAID[aid]||VAApi.artist(aid).then(function(d){
      d.songs=topTracks(keepSongs(d.songs),d);
      var al=editions(d.albums),small=function(a){return / - (Single|EP)$/.test(a.t)};
      d.singles=al.filter(small);d.albums=al.filter(function(a){return !small(a)});
      return BYAID[aid]=d;
    });
  }).then(function(d){ARTISTS[sid]={data:d}},function(){ARTISTS[sid]={fail:1}}).then(function(){pageReady('artist',sid)});
}
function loadAlbum(id){
  var c=ALBUMS[id]; if(c&&!c.fail) return;
  ALBUMS[id]={};
  (id.charAt(0)==='s'?VAApi.lookup(id.slice(1)).then(function(x){if(!x||!x.al)throw new Error('no album');return x.al}):Promise.resolve(id)).then(VAApi.album).then(function(d){
    d.songs=keepSongs(d.songs);ALBUMS[id]={data:d};
  }).catch(function(){ALBUMS[id]={fail:1}}).then(function(){pageReady('album',id)});
}
/* The library's most-listened songs by them lead, then Apple's order, their own songs before ones they feature on.
   One row per song: live takes and remixes only when the song itself isn't there. The search also finds songs *called* the artist's name; those go */
function topTracks(list,d){
  var seen={},plain={},me=nrm(d.name),words=function(s){return (' '+nrm(s)+' ').indexOf(' '+me+' ')>=0};
  var lead=SONGS.filter(function(x){return x.ls>=1e5&&(x.aid?x.aid===d.id:primaryArtist(x.a)===primaryArtist(d.name))}).sort(function(a,b){return b.ls-a.ls});
  lead.forEach(function(x){x.aid=d.id});
  list=lead.concat(list.filter(function(x){return x.aid===d.id||words(x.a)||words((/\b(?:feat|ft|with)\b.*/i.exec(x.t)||[''])[0])}));
  list.forEach(function(x){if(!VARIANT.test(nrm(x.t)))plain[baseTitle(x.t)]=1});
  list=list.filter(function(x){var k=baseTitle(x.t);if(seen[k]||(VARIANT.test(nrm(x.t))&&plain[k]))return false;return seen[k]=1});
  return list.filter(function(x){return x.aid===d.id}).concat(list.filter(function(x){return x.aid!==d.id}));
}
/* deluxe, remastered and clean editions from the same year collapse into the most popular one; a clean twin beats an explicit one */
function editions(list){
  var by={},out=[];
  list.forEach(function(a){
    var k=baseTitle(a.t.replace(/ - (Single|EP)$/,''))+'|'+a.y+'|'+(/ - Single$/.test(a.t)?1:0),i=by[k];
    if(i==null){by[k]=out.length;out.push(a)}
    else if(out[i].e&&!a.e&&a.n===out[i].n&&a.t===out[i].t)out[i]=a;
  });
  return out;
}
function applePending(c,again){
  return c&&c.fail?'<div class="empty"><b>Can\'t reach Apple Music</b>Check your connection and try again.<div style="margin-top:14px"><button class="pill" data-a="'+again+'">Try again</button></div></div>':waiting('Loading from Apple Music');
}
var albumGrid=function(list){return '<div class="tgrid" style="padding-top:4px">'+list.map(function(a){
  var t=a.t.replace(/ - (Single|EP)$/,'');
  return '<button class="tg" data-a="album:'+a.id+'" title="'+esc(a.t)+'"><div class="c" style="'+sart(a)+'"></div><div class="n ell">'+esc(t)+'</div><div class="b">'+(a.y||'')+'</div></button>'}).join('')+'</div>'};
function viewArtist(top){
  var sid=top.id,s=SB(sid),c=ARTISTS[sid],d=c&&c.data;
  var head=function(name,sub,im){return topbar('')+'<div style="text-align:center;padding:4px 20px 0"><div class="av" style="'+sartBig(im)+';width:132px;height:132px;margin:0 auto"></div><h1 style="font-size:var(--t26);font-weight:700;margin-top:12px;overflow-wrap:anywhere">'+esc(name)+'</h1><div class="muted" style="font-size:var(--t14);margin-top:2px">'+esc(sub)+'</div></div>'};
  if(!d) return head(s.a,'',s)+applePending(c,'retry:artist:'+sid);
  var ids=d.songs.map(function(x){return x.id}),k='ar'+d.id,tc=capped(k,d.songs,10),ac=capped(k+'a',d.albums,9),sc=capped(k+'s',d.singles,6);
  return head(d.name,d.genre,d.albums[0]||d.songs[0]||s)+
    (ids.length?'<div class="acts"><button class="pill" data-a="play:'+ids[0]+':'+k+'">'+PLAY+' Play</button></div>':'')+
    '<section style="padding-top:8px"><div class="sh" style="padding-bottom:4px"><h2>Top tracks</h2></div>'+
    (ids.length?tc.items.map(function(x,i){return row(x,{rank:i+1,key:k,list:ids,sub:x.aid===d.id?esc(x.an||x.a):''})}).join('')+tc.btn:'<div class="empty" style="padding:8px 20px">No songs with previews.</div>')+'</section>'+
    (d.albums.length?'<section class="sec"><div class="sh"><h2>Albums</h2></div>'+albumGrid(ac.items)+ac.btn+'</section>':'')+
    (d.singles.length?'<section class="sec"><div class="sh"><h2>Singles and EPs</h2></div>'+albumGrid(sc.items)+sc.btn+'</section>':'');
}
function viewAlbum(top){
  var c=ALBUMS[top.id],d=c&&c.data; if(!d) return topbar('')+applePending(c,'retry:album:'+top.id);
  var ids=d.songs.map(function(x){return x.id}),k='al'+d.id,first=d.songs.filter(function(x){return x.aid===d.aid})[0];
  return topbar('')+'<div class="tcover" style="'+sartBig(d)+'"></div>'+
    '<div class="tmeta"><h1>'+esc(d.t)+'</h1><div class="by">by '+(first?'<button class="nlink" data-a="artist:'+first.id+'"><span class="nt">'+esc(d.a)+'</span></button>':esc(d.a))+'</div><span class="cnt">'+[d.y,d.songs.length+(d.songs.length===1?' song':' songs')].filter(Boolean).join(' · ')+'</span></div>'+
    (ids.length?'<div class="acts"><button class="pill" data-a="play:'+ids[0]+':'+k+'">'+PLAY+' Play</button></div>'+d.songs.map(function(x,i){return row(x,{rank:i+1,key:k,list:ids})}).join(''):'<div class="empty">No songs with previews.</div>');
}
/* a song and the MixTapes it's in. Each one shows its other songs' artwork, the ones you like first, so a DJ with your taste stands out */
function viewSong(top){
  var s=SB(top.id),k=songKey(s),list=tapesWith(s),liked=!!S.liked[s.id],y=songYear(s.id),key='sg'+s.id;
  var on=S.playing&&!S.playing.fresh&&S.playing.songId===s.id,mine={};
  likedIds().forEach(function(id){if(SB(id))mine[songKey(SB(id))]=1});
  CTX[key]=[s.id];
  var tape=function(t){
    var own=function(id){return mine[songKey(SB(id))]?0:1};
    var arts=tapeArts(t,t.songs.filter(function(id){return SB(id)&&songKey(SB(id))!==k}).sort(function(a,b){return own(a)-own(b)})).slice(0,6);
    return '<button class="itp" data-a="tape:'+t.id+':'+s.id+'" data-lp="tapemore:'+t.id+'"><div class="n">'+esc(t.title)+'</div>'+
      '<div class="b byl"><span class="lks">'+ic('heart',11,{fill:'currentColor',sw:0}).replace('<svg','<svg style="vertical-align:-1px;margin-right:3px"')+likeCount(t.id)+' ·</span>'+ownerHtml(t,1)+'</div>'+
      (arts.length?'<div class="strip">'+arts.map(function(id){var x=SB(id),l=!own(id);
        return '<div class="art" title="'+esc(x.t+' · '+x.a)+'" style="'+sart(x)+'">'+(l?'<i>'+ic('heart',11,{fill:'currentColor',sw:0})+'<span class="sr">You like '+esc(x.t)+'</span></i>':'')+'</div>'}).join('')+'</div>':'')+'</button>';
  };
  return topbar('')+'<div class="shead"><div class="art" title="'+esc(s.t)+'" style="'+sartBig(s)+'"></div><div class="tx"><h1>'+esc(s.t)+'</h1><div class="ar">'+artistHtml(s,1)+'</div>'+albumLine(s)+(y?'<div class="alb">'+y+'</div>':'')+'</div></div>'+
    '<div class="acts" style="justify-content:flex-start"><button class="pill" data-a="'+(on?'toggle':'play:'+s.id+':'+key)+'">'+(on&&S.isPlaying?PAUSE+' Pause':PLAY+' Play')+'</button>'+
    '<button class="round'+(liked?' on':'')+'" data-a="like:'+s.id+'" aria-label="'+(liked?'Unlike':'Like')+'" aria-pressed="'+liked+'">'+ic('heart',22,{fill:liked?'currentColor':'none'})+'</button>'+
    '<button class="round" data-a="more:'+s.id+':" aria-label="More options">'+DOTS+'</button></div>'+
    (list.length?'<div class="sh" style="padding-top:14px;padding-bottom:4px"><h2>Appears in '+nTapes(list.length,tapeTag(s).more)+'</h2></div>'+
      More.list(list,S.more[key]||24,24,tape,function(n){S.more[key]=n}):'<div class="empty"><b>No MixTapes</b>This song isn\'t on any MixTape right now.</div>');
}
function viewDj(id){
  /* your own page shows what others see: your name, avatar and MixTapes */
  var self=id===S.user.name.toLowerCase();
  var d=djOf(id), bl=!self&&isBlocked(id);
  var ts=S.tapes.filter(function(t){return t.owner===(self?'me':id)}), tc=capped('dj'+id,ts,9);
  return topbar('',self?'':'<button class="ib" style="color:var(--text)" data-a="djmore:'+esc(id)+'" aria-label="Report or block this DJ">'+DOTS+'</button>')+
   '<div style="text-align:center;padding:4px 20px 0"><div class="av" style="'+AVK(d.av[0],d.av[1])+';width:96px;height:96px;margin:0 auto"></div><h1 style="font-size:var(--t24);font-weight:700;margin-top:12px">'+esc(dn(d.name))+'</h1><div class="muted" style="font-size:var(--t14);margin-top:2px">'+[d.style,isPrem(d)?CROWN+'Premium · up to 20 songs':''].filter(Boolean).join(' · ')+'</div></div>'+
   (bl?'<div class="empty"><b>You blocked this DJ</b>Their MixTapes are hidden from you.<div style="margin-top:14px"><button class="pill ghost" data-a="unblock:'+esc(id)+':keep">Unblock</button></div></div>':'')+
   (bl?'':'<div class="sh" style="padding-top:22px"><h2>MixTapes</h2><div class="cap">'+ts.length+'</div></div><div class="tgrid" style="padding-top:0">'+
   tc.items.map(function(t){return '<button class="tg" data-a="tape:'+t.id+'" data-lp="tapemore:'+t.id+'" title="'+esc(t.title)+'"><div class="c" style="'+coverStyle(t)+'"></div><div class="n ell2">'+esc(t.title)+'</div><div class="b">'+t.songs.length+' songs</div></button>'}).join('')+'</div>'+tc.btn);
}
 
/* Settings: full songs on or off, or the way to connect. The website can disconnect here too; on iPhone that's in the Settings app */
function amSettings(){
  if(!AM.here()) return '';
  if(!AM.ready()) AM.prepare();
  return '<div class="cap2">Apple Music</div><div class="card">'+(AM.ready()
   ?'<button class="crow" data-a="amtoggle" role="switch" aria-checked="'+AM.on()+'"><span>Play full songs</span><span class="muted">'+(AM.on()?'On':'Off')+'</span></button>'+
     (AM.web()?'<button class="crow" data-a="amleave"><span>Disconnect Apple Music</span></button>':'')
   :'<button class="crow" data-a="amconnect"><span>Connect Apple Music</span>'+ic('back',18).replace('<svg','<svg style="transform:rotate(180deg)"')+'</button>')+
   '<div class="help" style="padding:0 16px 12px">'+(AM.ready()?'Songs play in full with your Apple Music subscription. Off plays 30-second previews.':'Apple Music subscribers can play full songs instead of 30-second previews.')+'</div></div>';
}
function viewSettings(){
  var seg=['system','light','dark'].map(function(v){return '<button data-a="theme:'+v+'" aria-pressed="'+(S.vt===v)+'">'+v[0].toUpperCase()+v.slice(1)+'</button>'}).join('');
  return topbar('Settings')+
   '<div class="cap2">Appearance</div><div class="card" style="padding:12px"><div class="seg">'+seg+'</div><div class="help">System follows your phone. The choice is remembered in this prototype until you reload.</div></div>'+
   '<div class="cap2">Profile</div><div class="card"><button class="crow" data-a="customize"><span style="display:flex;align-items:center;gap:12px">'+ic('brush',20)+'Avatar and banner</span>'+ic('back',18).replace('<svg','<svg style="transform:rotate(180deg)"')+'</button></div>'+
   amSettings()+'<div class="cap2">Privacy</div><div class="card"><button class="crow" data-a="blockedlist"><span>Blocked DJs</span><span class="muted">'+S.blocked.length+'</span></button></div>'+
   '<div class="cap2">Search</div><div class="card"><button class="crow" data-a="histclear"><span>Clear Recent Searches</span><span class="muted">'+RECENT.length+'</span></button></div>'+'<div class="cap2">Account</div><div class="card"><div class="crow"><span>DJ name</span><b>'+nameLink(S.user)+'</b></div><div class="crow"><span>Name status</span><span class="muted">'+(isGuest()?'Shared':(S.user.protected?'Locked with a password':'Open: anyone can edit'))+'</span></div><div class="crow"><span>MixTape limit</span><span class="muted">'+(S.user.premium?20:12)+' songs</span></div>'+
    (canAsk()?'<button class="crow" data-a="premask"><span>'+CROWN+(S.asked?'Premium requested':'Request Premium')+'</span>'+ic('back',18).replace('<svg','<svg style="transform:rotate(180deg)"')+'</button>':'')+'</div>'+
   '<div style="padding:4px 20px"><button class="pill ghost" style="width:100%" data-a="logout">'+ic('logout',20)+' Log out</button></div>'+
   (!isGuest()&&S.user.name.toLowerCase()!=='djdustin'?'<div style="padding:4px 20px"><button class="pill ghost" style="width:100%;color:var(--danger)" data-a="askdelacct">'+ic('trash',20)+' Delete account</button></div>':'')+
   '<p class="help" style="padding:16px 28px">Songs, charts and 30-second previews come from Apple Music. Apple and Apple Music are trademarks of Apple Inc., registered in the U.S. and other countries.</p>'+
   '<div class="cap2">About</div><div class="card">'+
    '<a class="crow" style="color:inherit;text-decoration:none" href="'+LEGAL.terms+'" target="_blank" rel="noopener"><span>Terms of Use<span class="sr"> (opens in a new tab)</span></span>'+ic('back',18).replace('<svg','<svg style="transform:rotate(180deg)"')+'</a>'+
    '<a class="crow" style="color:inherit;text-decoration:none" href="'+LEGAL.privacy+'" target="_blank" rel="noopener"><span>Privacy Policy<span class="sr"> (opens in a new tab)</span></span>'+ic('back',18).replace('<svg','<svg style="transform:rotate(180deg)"')+'</a>'+
    '<a class="crow" style="color:inherit;text-decoration:none" href="mailto:'+LEGAL.email+'?subject='+encodeURIComponent('Various Artists by DD')+'"><span>Contact</span><span class="muted">'+LEGAL.email+'</span></a></div>'+
   '<p class="help" style="padding:0 28px 24px">'+OWNER+'</p>';
}
 
/* StudioX is hidden from the tab bar for now; set this to true to bring the tab back */
var SHOW_X=false;
/* ---------- StudioX: a locked door. Entering from the tab bar plays a power-down transition (xEnter),
   then the room lights up in stages. The keycard reader always denies. ---------- */
var X={go:false,reader:'',denied:false,notYet:false,sw:false,timers:[],navUntil:0};
var SX_MUTE_ON='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
var SX_MUTE_OFF='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
function xLcd(){return X.reader==='sx-r-read'?'READING':X.reader==='sx-r-deny'?'DENIED':'LOCKED'}
function xSoundOn(){return !!XA.beat&&!S.xMuted}
function viewX(){
  var go=X.go; X.go=false;
  var sw=function(l){return l.map(function(c){return '<div class="sxw'+(c<0?' rev':'')+' sxc'+Math.abs(c)+'"></div>'}).join('')};
  var smoke=[['g',60,122],['v',120,126],['g',180,122],['b',90,118],['g',160,118],['p',70,128],['g',200,126],['v',135,130],['g',100,120],['b',175,120],['p',145,128],['g',115,128]]
    .map(function(m,i){return '<div class="sxm sxm-'+m[0]+' sxm'+(i+1)+'" style="left:'+m[1]+'px;top:'+m[2]+'px"></div>'}).join('');
  var panel='position:absolute;left:18px;width:164px;border:1px solid #1E242B;box-shadow:inset 0 1px 0 rgba(255,255,255,.03),inset 0 -1px 0 rgba(0,0,0,.5)';
  var on=xSoundOn();
  return '<div class="xscene in'+(go?' go':'')+'"><div class="sx-x"><div class="sx-shake"><div class="sx-room sx-bg"></div><div class="sx-stage">'+
    '<div class="sx-room">'+
      '<div class="sx-floor"></div>'+
      '<div style="position:absolute;left:86px;top:190px;width:218px;height:400px;border:5px solid #171A1F;border-bottom:0;box-shadow:0 0 0 1px #0A0B0D,inset 0 0 0 1px #22272E"></div>'+
      '<div style="position:absolute;left:95px;top:200px;width:200px;height:387px;background:linear-gradient(90deg,#12161B,#191E24 55%,#11151A)">'+
        '<div style="'+panel+';top:20px;height:150px"></div><div style="'+panel+';top:190px;height:175px"></div>'+
        '<div class="sx-mono" style="position:absolute;left:52px;top:70px;width:96px;height:22px;border:1px solid #262C33;background:#0F1216;display:flex;align-items:center;justify-content:center;font-size:9px;letter-spacing:.3em;color:#6B737D">STUDIOX</div>'+
        '<div style="position:absolute;left:170px;top:196px;width:10px;height:40px;border-radius:5px;background:linear-gradient(#3A414A,#20252B)"></div>'+
        '<div style="position:absolute;left:148px;top:210px;width:30px;height:7px;border-radius:4px;background:linear-gradient(#4A525C,#2A3038);box-shadow:0 2px 3px rgba(0,0,0,.6)"></div>'+
      '</div>'+
      '<div class="sx-hue sx-edge" style="left:94px"></div><div class="sx-hue sx-edge" style="left:295px"></div>'+
      '<div class="sx-signbox"><div class="sx-sign sx-mono">IN SESSION</div><div class="sx-sign sx-signlit sx-mono">IN SESSION</div></div>'+
      '<div style="position:absolute;left:308px;top:327px;width:64px;height:136px;border-radius:12px;background:rgba(0,0,0,.45);filter:blur(4px)"></div>'+
      '<button class="sx-reader '+X.reader+'" data-a="swipe" aria-label="Swipe keycard">'+
        '<span style="position:absolute;left:4px;top:4px;width:10px;height:118px;border-radius:5px;background:linear-gradient(rgba(255,255,255,.07),transparent)"></span>'+
        '<span class="sx-screw" style="top:5px"></span><span class="sx-screw" style="bottom:5px"></span>'+
        '<span style="position:absolute;left:5px;top:15px;width:34px;height:18px;border-radius:2px;background:#050607;box-shadow:inset 0 1px 3px rgba(0,0,0,.9),0 0 0 1px #2A2F35;display:flex;align-items:center;justify-content:center"><span class="sx-lcd sx-mono">'+xLcd()+'</span></span>'+
        '<span class="sx-leda"></span><span class="sx-ledr"></span>'+
        '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#5B636D" stroke-width="1.8" stroke-linecap="round" aria-hidden="true" style="position:absolute;left:11px;top:58px"><path d="M8 7a7 7 0 0 1 0 10M11.5 4.5a11 11 0 0 1 0 15M5 9.5a3.5 3.5 0 0 1 0 5"/></svg>'+
        '<span class="sx-mono" style="position:absolute;left:6px;top:100px;font-size:6px;letter-spacing:.1em;color:#4B535D">VA·SEC</span>'+
        '<span style="position:absolute;left:42px;top:22px;width:7px;height:84px;border-radius:3px;background:linear-gradient(90deg,#050607,#14171B);box-shadow:inset 1px 0 2px rgba(0,0,0,.9),inset -1px 0 0 rgba(255,255,255,.06)"></span>'+
      '</button>'+
    '</div>'+
    '<div class="sx-spill"><div class="sx-lights" style="position:absolute;inset:0;overflow:hidden;opacity:.65"><div style="position:absolute;inset:0;background:radial-gradient(ellipse 45% 70% at 50% 0%,rgba(230,228,255,.35),transparent 75%)"></div>'+sw([1,-5,3,-6,4,-7])+'</div></div>'+
    '<div class="sx-fan"><div class="sx-hue" style="position:absolute;inset:0;background:radial-gradient(ellipse 50% 100% at 50% 100%,rgba(139,124,246,.22),transparent 72%)"></div></div>'+
    '<div class="sx-slit"><div class="sx-lights" style="position:absolute;inset:0"><div class="sx-pulse" style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(255,255,255,.15),rgba(255,255,255,.6),rgba(255,255,255,.15))"></div>'+sw([1,-2,3,-4,5,-6,7])+'</div>'+
      '<div class="sx-feet"><span></span><span></span></div></div>'+
    '<div aria-hidden="true" style="position:absolute;left:0;top:430px;width:390px;height:336px;pointer-events:none">'+smoke+'</div>'+
    '<div class="sx-haze"></div>'+
    '<div class="sx-card" aria-hidden="true"><div style="position:absolute;left:0;top:0;width:5px;height:46px;background:#1A1D21"></div><div style="position:absolute;left:7px;top:5px;width:20px;height:12px;border-radius:2px;background:linear-gradient(110deg,#FF5A5F,#FFD84D,#4ADE80,#38BDF8,#8B7CF6,#F472B6);opacity:.9"></div><div style="position:absolute;left:8px;top:24px;font-family:var(--f-head);font-size:8px;font-weight:700;color:#1A1D21">VA</div><div style="position:absolute;left:8px;top:35px;width:16px;height:2px;background:#9AA1AA"></div></div>'+
    '<div style="position:absolute;left:0;right:0;top:408px;text-align:center;pointer-events:none"><span class="sx-whisper sx-mono" aria-hidden="true">YOU WEREN\'T SUPPOSED TO FIND THIS</span></div>'+
    '<div class="sx-ui sx-status" role="status">'+
      (X.denied?'<div class="sx-mono sx-deny">ACCESS DENIED</div>':'<div class="sx-mono sx-idle">SWIPE YOUR CARD ↗</div>')+
      '<div class="sx-count">'+S.xCount.toLocaleString('en-US')+' denied today</div>'+
      (X.notYet?'<div class="sx-mono sx-notyet">…NOT YET.</div>':'')+
    '</div>'+
   '</div></div>'+
   '<div class="sx-ui sx-head"><div class="sx-mono" style="font-size:var(--t11);letter-spacing:.2em;color:#9BA3AD">STUDIOX · LEVEL −2</div><h1>Restricted area</h1><p>Something big is being made in here.</p></div>'+
   '<button class="sx-ui sx-mute" data-a="xmute" aria-label="'+(on?'Mute':'Unmute')+'">'+(on?SX_MUTE_ON:SX_MUTE_OFF)+'</button>'+
  '</div></div>';
}
/* scale the 390×766 door stage down to fit short screens; it sits on top of the tab bar,
   and everything from the IN SESSION sign (y≈150) down must clear the heading */
function xFit(){
  var sc=document.querySelector('.xscene'); if(!sc) return;
  var hd=sc.querySelector('.sx-head'), hb=hd?hd.offsetTop+hd.offsetHeight+10:140;
  var nh=$('#nav').offsetHeight||78, s=Math.min(1,(sc.clientHeight-nh-hb)/616,sc.clientWidth/390);
  sc.style.setProperty('--sxnav',nh+'px'); sc.style.setProperty('--sxs',Math.max(.5,s).toFixed(3));
}
window.addEventListener('resize',xFit);
function xReduced(){return window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches}
function xClear(){X.timers.forEach(clearTimeout);X.timers=[];X.sw=false}
function xLater(fn,ms){X.timers.push(setTimeout(fn,ms))}
/* called from the tab bar before the X view renders: freeze the current screen and power it down */
function xEnter(){
  xClear(); X.go=true; X.reader=''; X.denied=false; X.notYet=false;
  X.navUntil=Date.now()+4900;
  xMusic(1.9);
  if(xReduced()) return;
  var ph=$('#phone'), out=document.createElement('div'), home=document.createElement('div');
  out.className='sx-out'; out.setAttribute('aria-hidden','true'); out.inert=true; home.className='sx-home';
  ['#screen','#mini','#nav'].forEach(function(s){
    var o=$(s); if(!o||o.style.display==='none') return;
    /* ids are kept so the frozen copy styles exactly like the original; it comes later in the DOM, so $('#…') still finds the live one */
    var c=o.cloneNode(true); home.appendChild(c); c._st=o.scrollTop;
  });
  out.appendChild(home);
  out.insertAdjacentHTML('beforeend','<div class="sx-tear"></div><div class="sx-vig"></div>');
  ph.appendChild(out);
  Array.prototype.forEach.call(home.children,function(c){if(c._st)c.scrollTop=c._st});
  setTimeout(function(){out.remove()},1000);
}
/* leaving: the next screen flickers back on */
function xLeave(){
  xClear(); xStop();
  if(xReduced()) return;
  setTimeout(function(){
    ['#screen','#nav','#mini'].forEach(function(s){var o=$(s);o.classList.remove('sx-back');void o.offsetWidth;o.classList.add('sx-back')});
    setTimeout(function(){['#screen','#nav','#mini'].forEach(function(s){$(s).classList.remove('sx-back')})},850);
  },0);
}
function xUpd(){
  var r=document.querySelector('.xscene'); if(!r) return;
  var rd=r.querySelector('.sx-reader'); rd.className='sx-reader '+X.reader;
  r.querySelector('.sx-lcd').textContent=xLcd();
  r.querySelector('.sx-status').innerHTML=(X.denied?'<div class="sx-mono sx-deny">ACCESS DENIED</div>':'<div class="sx-mono sx-idle">SWIPE YOUR CARD ↗</div>')+
    '<div class="sx-count">'+S.xCount.toLocaleString('en-US')+' denied today</div>'+(X.notYet?'<div class="sx-mono sx-notyet">…NOT YET.</div>':'');
  xMuteBtn();
}
function xMuteBtn(){
  var b=document.querySelector('.sx-mute'); if(!b) return;
  var on=xSoundOn(); b.setAttribute('aria-label',on?'Mute':'Unmute'); b.innerHTML=on?SX_MUTE_ON:SX_MUTE_OFF;
}
function xSwipe(){
  var r=document.querySelector('.xscene'); if(!r||X.sw) return;
  xClear(); X.sw=true; X.reader=''; X.denied=false; X.notYet=false;
  r.classList.remove('sw-on'); void r.offsetWidth; r.classList.add('sw-on'); xUpd();
  xLater(function(){X.reader='sx-r-read';xUpd()},280);
  xLater(function(){X.reader='sx-r-deny';X.denied=true;S.xCount++;xUpd();if(xSoundOn())xLevel(.04,.1)},880);
  xLater(function(){X.notYet=true;xUpd()},2600);
  xLater(function(){if(xSoundOn())xLevel(.8,1.2)},3000);
  xLater(function(){X.sw=false;X.reader='';r.classList.remove('sw-on');xUpd()},3500);
}

/* ---------- people walking past behind the door: two feet each, seen in the light gap ----------
   One foot stays planted while the other swings past it and lands a step ahead; then, after a beat with both
   feet down, the back one goes. As a back foot pushes off, light slips in under its rising heel first.
   Faster walkers take bigger strides. At most two people at once; no walkers with reduced motion. */
var XW={list:[],raf:0,scene:null,clock:0,last:0,next:0,lastKind:''};
/* feet are 26px long; v is px/s, T one full two-step cycle, so each step is v*T/2 (slow ≈28px, normal ≈38px, hurried ≈78px) */
var XW_T={slow:{v:32,T:1.75,swing:.3},norm:{v:60,T:1.27,swing:.34},fast:{v:152,T:1.02,swing:.42}};
var XW_MIX=[['slow',.3],['norm',.3],['fast',.4]], XW_F=26, XW_PAD=8;
function xwEase(p){return p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2}
function xwCl(v){return Math.max(0,Math.min(1,v))}
function xwStart(){if(!XW.raf&&!xReduced())XW.raf=requestAnimationFrame(xwFrame)}
function xwEl(parent){var e=document.createElement('i');parent.appendChild(e);return e}
function xwSpawn(sc){
  /* keep the paces mixed: never repeat the last walker's pace or match whoever is still walking */
  var busy={},pool=[],sum=0,kind='norm';
  busy[XW.lastKind]=1; XW.list.forEach(function(w){busy[w.kind]=1});
  XW_MIX.forEach(function(m){if(!busy[m[0]]){pool.push(m);sum+=m[1]}});
  if(!pool.length){pool=XW_MIX;sum=1}
  var r=Math.random()*sum;
  for(var j=0;j<pool.length;j++){if((r-=pool[j][1])<0){kind=pool[j][0];break}}
  XW.lastKind=kind;
  var t=XW_T[kind],slit=sc.querySelector('.sx-slit');
  var w={kind:kind,v:t.v,T:t.T,swing:t.swing,dir:Math.random()<.5?1:-1,t0:XW.clock,feet:[]};
  w.reach=t.v*t.T+XW_F+40;
  for(var i=0;i<2;i++)w.feet.push(xwEl(slit));
  XW.list.push(w);
}
/* where foot i is at time t: its front (toe) edge, length, how far the heel has lifted, and how far off the floor it is */
function xwFoot(w,t,i){
  var L=w.v*w.T,c=t/w.T-(i?.5:0),n=Math.floor(c),p=c-n,base=n*L+(i?L/2:0),stand=1-w.swing,peel=.3;
  if(p<stand){var k=xwEase(xwCl((p-(stand-peel))/peel));return {front:base+XW_F,width:XW_F*(1-.2*k),heel:k,toe:0,lift:k*.3}}
  var q=(p-stand)/w.swing,land=xwEase(xwCl((q-.62)/.38)),air=Math.sin(Math.PI*Math.min(q,.85)/.85)*(1-land);
  return {front:base+XW_F+L*xwEase(q),width:XW_F*(.6+.4*land),heel:(1-land)*(1-q*.6),toe:(1-land)*.8,lift:.3+.7*air};
}
/* soft only at the sides: heel end fades as it lifts, toe end stays darkest */
function xwPaint(e,dir,total,pad,o){
  var P=pad/total*100,body=100-2*P,toeSoft=P*(1+o.lift),heelEnd=P+body*(.08+.6*o.heel);
  var c=function(a){return 'rgba(4,5,6,'+a.toFixed(3)+')'};
  e.style.background='linear-gradient('+(dir>0?90:270)+'deg,transparent '+(P*.2).toFixed(1)+'%,'+c(o.a*(1-.85*o.heel))+' '+(P+1).toFixed(1)+'%,'+
    c(o.a*(1-.15*o.heel))+' '+heelEnd.toFixed(1)+'%,'+c(o.a*(1-.25*o.toe))+' '+(100-toeSoft).toFixed(1)+'%,transparent 100%)';
}
function xwFrame(ms){
  XW.raf=0;
  var sc=document.querySelector('.xscene'); if(!sc){XW.list=[];XW.scene=null;return}
  if(sc!==XW.scene){XW.scene=sc;XW.list=[];XW.clock=0;XW.last=ms;XW.next=sc.classList.contains('go')?5:1.5}
  XW.clock+=Math.min(.1,(ms-XW.last)/1000); XW.last=ms;
  if(XW.clock>XW.next){if(XW.list.length<2)xwSpawn(sc);XW.next=XW.clock+3+Math.random()*4}
  XW.list=XW.list.filter(function(w){
    var t=XW.clock-w.t0,mid=0;
    w.feet.forEach(function(f,i){
      var fp=xwFoot(w,t,i),left=-w.reach+fp.front-fp.width;
      if(w.dir<0)left=200-left-fp.width;
      mid+=(left+fp.width/2)/2;
      var tot=fp.width+2*XW_PAD;
      f.style.width=tot+'px'; f.style.transform='translateX('+(left-XW_PAD)+'px)';
      xwPaint(f,w.dir,tot,XW_PAD,{a:1-fp.lift*.4,heel:fp.heel,toe:fp.toe,lift:fp.lift});
    });
    var done=w.dir>0?mid>200+w.reach:mid<-w.reach;
    if(done)w.feet.forEach(function(e){e.remove()});
    return !done;
  });
  XW.raf=requestAnimationFrame(xwFrame);
}

/* ---------- opening splash: the full logo over a loader a fifth of its width ----------
   The loader is a flat line that starts to roll from the left, then gets faster, more jagged and more random as the app loads. From VFROM on, the line bends into the V^ of the logo, and at VTO it's all there. It stays jagged and keeps moving to the end.
   step(x) adds a finished loading step's share; they come to .9, and finish() does the rest. Between steps the line creeps toward the next one, so it never looks stuck. */
var SPLOGO='<svg viewBox="11 14 477 177" fill="var(--accent)" role="img" aria-label="Various Artists by DD"><g><polygon points="274.14 62.35 264.6 85.6 251.91 62.35 243.85 62.35 261.53 96.84 267.33 96.84 281.99 62.35 274.14 62.35"/><path d="M292.33,88.58h12.89l3.4,8.26h7.9l-14.66-34.49h-5.96l-14.66,34.49h7.68l3.4-8.26ZM298.81,72.5l4.17,10.34h-8.39l4.22-10.34Z"/><path d="M329.5,83.5h3.42l9.27,13.34h8.71l-10.1-14.3c4.02-1.43,6.4-4.96,6.4-9.59,0-5.13-3.11-10.6-11.83-10.6h-13.67v34.49h7.81v-13.34ZM329.5,68.21h4.75c3.48,0,5.25,1.62,5.25,4.8s-1.77,4.69-5.25,4.69h-4.75v-9.49Z"/><rect x="357.41" y="62.35" width="7.81" height="34.49"/><path d="M390.95,61.4c-10.69,0-18.75,7.82-18.75,18.19s8.06,18.19,18.75,18.19,18.58-7.82,18.58-18.19-7.99-18.19-18.58-18.19ZM390.95,91.38c-6.34,0-10.61-4.73-10.61-11.78s4.26-11.78,10.61-11.78,10.44,4.73,10.44,11.78-4.2,11.78-10.44,11.78Z"/><path d="M430.24,97.79c10.07,0,15.85-6.16,15.85-16.91v-18.53h-7.64v18.31c0,6.82-2.72,10.27-8.1,10.27s-8.1-3.46-8.1-10.27v-18.31h-7.92v18.53c0,10.59,5.95,16.91,15.91,16.91Z"/><path d="M466.24,91.49c-4.44,0-7.88-2.38-9.98-4.38l-.59-.57-1.88,6.45.24.21c1.83,1.61,5.86,4.31,12.22,4.31,5.87,0,12.72-2.83,12.72-10.83,0-6.06-3.45-9.51-11.54-11.54-4.72-1.15-5.37-2.65-5.37-4.09,0-2.13,1.73-3.35,4.75-3.35s6.33,1.46,8.37,2.82l.56.37,1.75-5.72-.27-.21c-2.75-2.13-6.62-3.4-10.35-3.4-7.21,0-12.05,3.99-12.05,9.93,0,5.47,3.43,9.09,10.2,10.75,5.62,1.38,6.65,2.8,6.65,5.1,0,2.51-2.13,4.13-5.42,4.13Z"/><g><path d="M295.78,110.3l-13.79,32.45h7.22l3.2-7.77h12.13l3.2,7.77h7.43l-13.79-32.45h-5.61ZM294.53,129.58l3.97-9.73,3.93,9.73h-7.9Z"/><path d="M344.03,120.28c0-4.82-2.92-9.98-11.13-9.98h-12.86v32.45h7.35v-12.55h3.22l8.72,12.55h8.19l-9.5-13.45c3.78-1.35,6.02-4.67,6.02-9.02ZM331.85,124.74h-4.47v-8.93h4.47c3.28,0,4.94,1.52,4.94,4.52s-1.66,4.41-4.94,4.41Z"/><polygon points="348.44 116.23 359.1 116.23 359.1 142.75 366.44 142.75 366.44 116.23 377.1 116.23 377.1 110.3 348.44 110.3 348.44 116.23"/><rect x="383.35" y="110.3" width="7.35" height="32.45"/><path d="M410.72,122.34c-4.44-1.08-5.05-2.49-5.05-3.85,0-2,1.63-3.15,4.47-3.15s5.96,1.37,7.88,2.65l.53.35,1.64-5.38-.26-.2c-2.58-2-6.22-3.2-9.74-3.2-6.78,0-11.34,3.76-11.34,9.35,0,5.15,3.23,8.55,9.6,10.12,5.29,1.3,6.26,2.63,6.26,4.79,0,2.36-2,3.89-5.1,3.89-4.17,0-7.41-2.24-9.39-4.12l-.56-.53-1.77,6.07.23.2c1.72,1.51,5.51,4.06,11.5,4.06,5.52,0,11.97-2.67,11.97-10.19,0-5.7-3.25-8.95-10.86-10.85Z"/><polygon points="424.05 116.23 434.71 116.23 434.71 142.75 442.05 142.75 442.05 116.23 452.71 116.23 452.71 110.3 424.05 110.3 424.05 116.23"/><path d="M468.1,122.34c-4.44-1.08-5.05-2.49-5.05-3.85,0-2,1.63-3.15,4.47-3.15s5.96,1.37,7.88,2.65l.53.35,1.64-5.38-.26-.2c-2.58-2-6.22-3.2-9.74-3.2-6.78,0-11.34,3.76-11.34,9.35,0,5.15,3.23,8.55,9.6,10.12,5.29,1.3,6.26,2.63,6.26,4.79,0,2.36-2,3.89-5.1,3.89-4.17,0-7.41-2.24-9.39-4.12l-.56-.53-1.77,6.07.23.2c1.72,1.51,5.51,4.06,11.5,4.06,5.52,0,11.97-2.67,11.97-10.19,0-5.7-3.25-8.95-10.86-10.85Z"/></g></g><g><path d="M396.21,158.35c.41.67.61,1.43.61,2.26,0,.78-.2,1.51-.61,2.17s-.97,1.19-1.69,1.57c.85.29,1.55.82,2.11,1.58.56.77.84,1.62.84,2.54,0,.83-.21,1.6-.62,2.3-.42.7-.97,1.25-1.66,1.63-.35.19-.74.34-1.18.43s-1.01.14-1.73.14h-7.01v-16.7h6.67c1.06,0,1.9.16,2.52.48.75.38,1.33.91,1.74,1.58ZM395.46,162.41c.34-.54.5-1.14.5-1.8,0-.74-.19-1.38-.58-1.93-.38-.55-.87-.96-1.46-1.21-.45-.19-1.2-.29-2.26-.29h-5.52v6.86h5.95c.83,0,1.5-.13,1.99-.38.58-.29,1.03-.7,1.37-1.25ZM396.08,170.41c.35-.58.53-1.22.53-1.91s-.18-1.37-.55-1.96c-.37-.58-.86-1.02-1.49-1.31-.48-.22-1.13-.34-1.94-.34h-6.48v7.22h6.17c.61,0,1.09-.03,1.44-.1s.66-.16.91-.29c.59-.3,1.06-.75,1.42-1.33Z"/><path d="M402.97,156.29l5.93,8.93,5.88-8.93h1.06l-6.5,9.86v6.84h-.89v-6.84l-6.53-9.86h1.06Z"/><path d="M438.39,172.99v-16.7h6.22c1.22,0,2.34.3,3.37.91,1.03.61,1.85,1.43,2.46,2.46.61,1.03.91,2.16.91,3.37v3.22c0,1.22-.3,2.34-.91,3.37-.61,1.03-1.43,1.85-2.46,2.46-1.03.61-2.16.91-3.37.91h-6.22Z"/><path d="M456.14,172.99v-16.7h6.22c1.22,0,2.34.3,3.37.91,1.03.61,1.85,1.43,2.46,2.46.61,1.03.91,2.16.91,3.37v3.22c0,1.22-.3,2.34-.91,3.37-.61,1.03-1.43,1.85-2.46,2.46-1.03.61-2.16.91-3.37.91h-6.22Z"/></g><path d="M60.72,145.53h47.82L184.03,14.78h-12.7l-69.15,119.74L58.89,59.53H11.07l49.65,86ZM89.74,134.02h-16.97l-36.95-64h16.97l36.95,64Z"/><path d="M219.32,59.53h-47.77l-75.49,130.74h12.7l69.15-119.74,43.29,75h47.77l-49.65-86ZM190.34,71.03h16.97l36.95,64h-16.97l-36.95-64Z"/><path d="M177.79,102.8c-10.68,0-19.33,8.65-19.33,19.33s8.65,19.33,19.33,19.33,19.33-8.65,19.33-19.33-8.65-19.33-19.33-19.33ZM177.79,128.66c-3.61,0-6.53-2.92-6.53-6.53s2.92-6.53,6.53-6.53,6.53,2.92,6.53,6.53-2.92,6.53-6.53,6.53Z"/></svg>';
/* the waveform: p is how far along it is, from 0 to 1, and now the time on its own clock (waveClock).
   These say where along the way things happen (.5 is halfway): by AWAKE the whole line is moving, it's a smooth wave until SMOOTH and all jagged peaks by JAGGED,
   and the V^ starts to form at VFROM and is done at VTO. Before VFROM there's no sign of it, and from VTO on it holds, still jagged and moving. It's meant to be easy to miss, so it comes near the end and doesn't hold */
var AWAKE=.05,SMOOTH=.065,JAGGED=.345,VFROM=.84,VTO=1;
function vPart(p){return Math.max(0,Math.min(1,(p-VFROM)/(VTO-VFROM)))}
var STILL=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
function wavePath(p,now){
  var SUB=4,TALL=11,BANDS=32,MORE=1.6,CUP=.8; // points drawn per peak, full height, peaks at the start, how many more by the end (1 is twice as many), how far the line bends into the V^
  function ease(x){x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
  function noise(i,k){var n=Math.sin(i*127.1+k*311.7)*43758.5453;return n-Math.floor(n)}
  /* the V^ from the logo: 1 at the bottom of the V, -1 at the top of the ^, 0 at both ends */
  function cup(x){return x<.27?x/.27:x<.73?(.5-x)/.23:(x-1)/.27}
  /* it wakes up as a smooth rolling wave, then turns into jagged peaks (chaos). Later the line bends into the V^ while more peaks come in (bend), and the peaks favor it too (lean) */
  var t=STILL?0:now,v=vPart(p),chaos=ease((p-SMOOTH)/(JAGGED-SMOOTH)),lean=ease(v*1.5),bend=ease(v);
  var bands=BANDS*(1+MORE*bend),low=.1+.1*Math.min(1,p/JAGGED),pts='M2 16H5',j,end=Math.ceil(bands/2*SUB);
  /* how far the tip of peak i is from the middle, 1 being full height down. Counted from the center, so new ones come in at both ends */
  function tip(i){
    var k=Math.floor(t/110),f=t/110-k,r=low+(1-low)*(noise(i,k)*(1-f)+noise(i,k+1)*f);
    var d=i&1?1:-1,c=cup(Math.max(0,Math.min(1,.5+(i+.5)/bands))),mid=CUP*bend*c,along=d*c;
    /* peaks that go along with the shape get longer toward its two points; of the others, a few still reach half height */
    var to=along>0?mid+d*(.25+.5*along)*(.5+.5*r):mid+(d*.55-mid)*Math.pow(r,1.5);
    return d*r*(1-lean)+to*lean;
  }
  for(j=1-end;j<end;j++){
    var u=j/SUB,x=.5+u/bands,q=Math.floor(u-.5),g=u-.5-q; // between peaks q and q+1
    var zig=(tip(q)*(1-g)+tip(q+1)*g)*Math.min(1,2*x*bands,2*(1-x)*bands);
    var wave=.62*Math.sin(x*Math.PI*6-t*.008)*Math.min(1,x*6,(1-x)*6); // tapers into the flat ends
    var on=ease((p/AWAKE*1.5-x)/.5); // the line wakes up from the left
    pts+='L'+(5+50*x).toFixed(3)+' '+(16+TALL*on*(wave*(1-chaos)+zig*chaos)).toFixed(2);
  }
  return pts+'L55 16H58';
}
/* draws the waveform on a clock of its own that runs faster as the V^ forms: normal speed until then, almost twice that at the end.
   Adding the time up frame by frame keeps the line from jumping when the speed changes */
function waveClock(){
  var t=0,last=0;
  return function(p,now){
    t=last?t+Math.max(0,Math.min(60,now-last))*(1+.92*Math.pow(vPart(p),3)):now; last=now;
    return wavePath(p,t);
  };
}
var WAVE='<svg class="wave" viewBox="0 0 60 32" aria-hidden="true"><path d="M2 16H58"/></svg>';
function viewSplash(){return '<div class="splash"><div class="spl" role="status" aria-label="Loading">'+SPLOGO+WAVE+'</div></div>'}
var Splash=(function(){
  var LENGTH=3600; // ms: the shortest the splash can be. Loading sets the pace when it takes longer
  var p=0,goal=.2,last=0,end=null,wave=waveClock();
  function draw(now){
    var path=$('.spl .wave path'); if(!path&&last) return; // the app is showing
    var dt=last?Math.min(60,now-last):0;last=now;
    if(end) p=Math.min(1,end.p+(now-end.t)/LENGTH);
    else p+=Math.min(dt/LENGTH,(goal-p)*dt/500);
    if(path) path.setAttribute('d',wave(p,now));
    requestAnimationFrame(draw);
  }
  return {
    start:function(){requestAnimationFrame(draw)},
    step:function(x){goal+=x},
    /* plays what's left, then resolves. On a timer, because a hidden tab draws no frames */
    finish:function(){return new Promise(function(ok){
      end={p:p,t:performance.now()};
      setTimeout(ok,document.hidden?0:(1-p)*LENGTH);
    })}
  };
})();
/* ---------- long lists: more loads by itself at the bottom (Charts, Search, Hot MixTapes, Most Mixed, genre and style pages, and what you've liked) ----------
   The list ends in the same waveform. When it comes into view above the player bar it plays once, then the next ones are added
   under those already there, without redrawing them. They are already on the device, so TIME is only there for the animation. */
var More=(function(){
  var TIME=720,next=null,eye=null,busy=null;
  /* the first n of a list, with the waveform after them if there are more. grow(n) remembers how many are showing; grid is the class
     of a box to put them in, which the waveform stays out of */
  function list(all,n,step,html,grow,grid){
    next=function(){var from=n;n+=step;grow(n);return {html:all.slice(from,n).map(function(s,i){return html(s,from+i)}).join(''),more:all.length>n,grid:grid}};
    var first=all.slice(0,n).map(function(s,i){return html(s,i)}).join('');
    return (grid?'<div class="'+grid+'">'+first+'</div>':first)+(all.length>n?'<div class="morew" role="status" aria-label="Loading more">'+WAVE+'</div>':'');
  }
  function play(el){
    if(busy===el) return;
    busy=el;
    var t0=performance.now(),path=el.querySelector('path'),wave=waveClock();
    (function draw(now){
      if(busy!==el||!el.isConnected) return;
      path.setAttribute('d',wave(Math.max(0,Math.min(1,(now-t0)/TIME)),now));
      requestAnimationFrame(draw);
    })(t0);
    setTimeout(function(){
      if(busy!==el) return;
      busy=null;
      if(!el.isConnected) return; // the list was redrawn; its new waveform takes over
      var r=next();
      if(r.grid)el.previousElementSibling.insertAdjacentHTML('beforeend',r.html);else el.insertAdjacentHTML('beforebegin',r.html);
      if(!r.more){eye.disconnect();el.remove();return}
      path.setAttribute('d','M2 16H58');
      watch(); // look again, in case it's still in view
    },TIME);
  }
  /* after every redraw: keep an eye on the waveform at the end of the list, if there is one */
  function watch(){
    if(eye) eye.disconnect();
    var el=$('#screen .morew'); if(!el) return;
    eye=new IntersectionObserver(function(es){if(es[es.length-1].isIntersecting)play(el)},{root:$('#screen'),rootMargin:'0px 0px -140px 0px'});
    eye.observe(el);
  }
  return {list:list,watch:watch};
})();
/* the waveform while Apple Music answers: there's no telling how long, so it builds up and then keeps moving until the page is redrawn */
function waiting(what,cls){return '<div class="waitw'+(cls?' '+cls:'')+'" role="status" aria-label="'+what+'">'+WAVE+'</div>'}
var Wait=(function(){
  var t0=0,last=0,on=false,wave=waveClock();
  function draw(now){
    var ps=document.querySelectorAll('.waitw path'); if(!ps.length){on=false;return}
    if(now-last>400)t0=now; // a new wait; a redraw in the middle of one carries on from where it was
    last=now;
    var d=wave(1-Math.exp((t0-now)/700),now);
    ps.forEach(function(p){p.setAttribute('d',d)});
    requestAnimationFrame(draw);
  }
  return {start:function(){if(!on&&$('.waitw')){on=true;requestAnimationFrame(draw)}}};
})();
function waves(){More.watch();Wait.start()}
function viewSignin(){
  return '<div class="signin">'+LOGO(150,103)+'<h1>Who\'s playing?</h1><p>Pick a DJ name, or leave it blank to join as Guest DJ. You can start building MixTapes right away.</p>'+
   '<form id="sf" style="width:100%" novalidate><label class="l2" for="uname">DJ name <span class="muted" style="font-weight:400">(optional)</span></label>'+
   '<input id="uname" name="username" class="field" autocomplete="username" autocapitalize="off" spellcheck="false" maxlength="20" placeholder="GuestDJ">'+
   '<label class="l2" for="upass">Want to lock this name with a password?</label>'+
   '<input id="upass" name="password" class="field" type="password" placeholder="Optional" autocomplete="current-password">'+
   '<div class="help" id="uhelp">Without a password, anyone who signs in as this name can edit its playlists.</div><div class="err" id="uerr" role="alert"></div>'+
   '<button class="pill" type="submit" style="width:100%;margin-top:6px">Continue</button><div id="amstart">'+amStart()+'</div>'+
   '<p class="help" style="text-align:center;margin-top:14px">By continuing you agree to the '+legalLink('terms','Terms of Use')+' and '+legalLink('privacy','Privacy Policy')+'. There is no tolerance for objectionable content or abusive DJs.</p></form><div class="credit">'+siteLink()+'</div></div>';
}
 
/* ---------- sheets / overlays ---------- */
/* Move up / Move down in a ⋯ menu: the same as dragging, for keyboards and screen readers. The menu stays open, so it can be pressed again */
function moveRows(a,i,n,where){
  if(i<0||n<2) return '';
  return [['up','Move up',-1,i>0],['down','Move down',1,i<n-1]].map(function(m){
    return '<button class="srow'+(m[3]?'':' dis')+'" data-a="'+a+':'+m[2]+'" aria-disabled="'+!m[3]+'" aria-label="'+m[1]+where+', now '+(i+1)+' of '+n+'"><span class="ico">'+ic(m[0],22)+'</span>'+m[1]+where+'<span class="rt">'+(i+1)+' of '+n+'</span></button>';
  }).join('');
}
function sheetHtml(){
  var sh=S.sheet; if(!sh) return '';
  var wrap=function(inner){return '<div class="scrim" data-a="close"></div><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>'+inner+'</div>'};
  if(sh.type==='song'){
    var s=SB(sh.id), liked=!!S.liked[s.id], inT=tapesWith(s), top1=S.stack[S.stack.length-1];
    return wrap('<div style="display:flex;gap:12px;align-items:center;padding:0 20px 10px"><div class="art" title="'+esc(s.t)+'" style="width:44px;height:44px;border-radius:9px;'+sart(s)+'"></div><div style="min-width:0"><div class="ell" title="'+esc(s.t)+'" style="font-weight:600">'+esc(s.t)+'</div><div class="ell muted" style="font-size:var(--t13)">'+artistHtml(s,1)+'</div></div></div>'+
     tagRow(songTags(s),'padding:0 20px 12px')+
     '<button class="srow" data-a="add:'+s.id+'"><span class="ico">'+ic('plus',22)+'</span>Add to MixTape</button>'+
     '<button class="srow" data-a="like:'+s.id+':keep"><span class="ico" style="color:'+(liked?'var(--hi)':'')+'">'+ic('heart',22,{fill:liked?'currentColor':'none'})+'</span>'+(liked?'Remove from liked music':'Add to liked music')+'</button>'+
     (onApple(s)?'<button class="srow" data-a="artist:'+s.id+'"><span class="ico">'+ic('user',22)+'</span>Go to artist</button><button class="srow" data-a="albumof:'+s.id+'"><span class="ico">'+ic('note',22)+'</span>Go to album</button>':'')+
     (inT.length&&!(top1&&top1.type==='song'&&top1.id===s.id)?'<button class="srow" data-a="intapes:'+s.id+'"><span class="ico">'+ic('tape',22)+'</span>'+(inT.length===1?'Go to MixTape':'Show MixTapes<span class="rt">'+inT.length+'</span>')+'</button>':'')+
     (sh.tape?moveRows('movesong:'+s.id+':'+sh.tape,tapeBy(sh.tape).songs.indexOf(s.id),tapeBy(sh.tape).songs.length,'')+'<button class="srow danger" data-a="rmsong:'+s.id+':'+sh.tape+'"><span class="ico" style="color:inherit">'+ic('trash',22)+'</span>Remove from this MixTape</button>':''));
  }
  if(sh.type==='add'){
    var s2=SB(sh.id), ts=addTargets();
    var rows=ts.map(function(t){
      var has=t.songs.indexOf(s2.id)>=0, full=t.songs.length>=limitOf(t);
      return '<button class="srow'+(full&&!has?' dis':'')+'" data-a="addto:'+t.id+':'+s2.id+'" title="'+esc(t.title)+'"><div class="sm" style="'+coverStyle(t)+'"></div><span class="ell2" style="flex:1;min-width:0">'+esc(t.title)+'</span><span class="rt">'+(has?ic('check',20,{sw:2.4}).replace('<svg','<svg style="vertical-align:middle;color:var(--hi)"')+' Added':(full?'Full':t.songs.length+'/'+limitOf(t)))+'</span></button>';
    }).join('');
    var create=sh.creating?'<div style="padding:4px 20px 10px;display:flex;gap:8px"><input id="newname" class="field" maxlength="40" placeholder="MixTape name" style="height:44px"><button class="pill" data-a="create:'+s2.id+'" style="flex:none;height:44px">Create</button></div>':
      '<button class="srow" data-a="newfor:'+s2.id+'"><span class="ico" style="color:var(--text)">'+ic('plus',22,{sw:2.4})+'</span><b>New MixTape</b></button>';
    return wrap('<h3>Add to MixTape</h3><div class="muted ell" title="'+esc(s2.t)+'" style="padding:0 20px 8px;font-size:var(--t13)">'+esc(s2.t)+' · '+esc(s2.a)+'</div>'+create+rows);
  }
  /* your liked songs that weren't on this MixTape when the list opened; tap to add, tap again to take it back off */
  if(sh.type==='addliked'){
    var at=tapeBy(sh.id),alim=limitOf(at),afull=at.songs.length>=alim;
    var als=likedIds().filter(function(id){return SB(id)&&sh.had.indexOf(id)<0}),ac=capped('addliked',als,50);
    return wrap('<h3>Add liked music</h3><div class="muted" style="padding:0 20px 8px;font-size:var(--t13);display:flex;gap:12px"><span class="ell2" style="flex:1;min-width:0">'+esc(at.title)+'</span><span aria-live="polite" style="flex:none">'+at.songs.length+'/'+alim+' songs'+(afull?' · full':'')+'</span></div>'+
     (als.length?ac.items.map(function(id){
       var x=SB(id),has=at.songs.indexOf(id)>=0,off=afull&&!has;
       return '<button class="srow'+(off?' dis':'')+'"'+(off?' disabled':'')+' data-a="likedpick:'+at.id+':'+id+'" aria-pressed="'+has+'" title="'+esc(x.t)+'"><div class="sm" style="'+sart(x)+'"></div><span style="flex:1;min-width:0"><span class="ell" style="display:block">'+esc(x.t)+'</span><span class="ell muted" style="display:block;font-size:var(--t13);font-weight:400">'+esc(x.a)+'</span></span><span class="rt" style="'+(has?'color:var(--hi)':'')+'">'+ic(has?'check':'plus',20,{sw:2.4})+'</span></button>';
      }).join('')+ac.btn:
      '<div class="empty" style="padding-top:20px"><b>'+(likedIds().length?'All your liked music is on this MixTape':'No liked songs yet')+'</b>'+(likedIds().length?'Like more songs, or find some in Search.':'Tap the heart on any song to keep it here.')+'</div>')+
     '<div class="cvfoot"><button class="pill" data-a="close">Done</button></div>');
  }
  if(sh.type==='newtape'){
    return wrap('<h3>New MixTape</h3><div style="padding:4px 20px 10px;display:flex;gap:8px"><input id="newname" class="field" maxlength="40" placeholder="MixTape name" style="height:44px"><button class="pill" data-a="create:" style="flex:none;height:44px">Create</button></div>');
  }
  if(sh.type==='tape'){
    var t=tapeBy(sh.id), liked=S.likedTapes.indexOf(t.id)>=0, pinned=isPinned(t), own=t.owner==='me';
    return wrap('<h3>'+esc(t.title)+'</h3>'+
     '<button class="srow" data-a="liketape:'+t.id+':keep"><span class="ico" style="color:'+(liked?'var(--hi)':'')+'">'+ic('heart',22,{fill:liked?'currentColor':'none'})+'</span>'+(liked?'Unlike MixTape':'Like MixTape')+'</button>'+
     '<button class="srow'+(liked||own?'':' dis')+'" data-a="pintape:'+t.id+':keep"><span class="ico">'+ic('pin',22,{fill:pinned?'currentColor':'none'})+'</span>'+(pinned?'Unpin from the top':'Pin to the top on Home')+'</button>'+
     (canPick(t)?'<button class="srow" data-a="covers:'+t.id+'"><span class="ico">'+ic('image',22)+'</span>Choose cover art</button>':'')+
     (S.admin?'<button class="srow" data-a="cover:'+t.id+'"><span class="ico">'+ic('image',22)+'</span>'+(COVERS[t.id]?'Replace cover art':'Upload cover art')+'</button>'+
      (COVERS[t.id]?'<button class="srow" data-a="uncover:'+t.id+'"><span class="ico">'+ic('x',22)+'</span>Remove cover art</button>':''):'')+
     (own?'<button class="srow" data-a="askrename:'+t.id+'"><span class="ico">'+ic('pencil',22)+'</span>Edit name and description</button>':'')+
     (own?moveRows('movetape:'+t.id,orderedTapes().indexOf(t),mineTapes().length,' in My MixTapes'):'')+
     (own?'<button class="srow danger" data-a="askdel:'+t.id+'"><span class="ico" style="color:inherit">'+ic('trash',22)+'</span>Delete MixTape</button>':'')+
     (own?'':'<button class="srow" data-a="report:mixtape:'+t.id+'"><span class="ico">'+ic('flag',22)+'</span>Report MixTape</button>'+
      '<button class="srow danger" data-a="block:'+esc(t.owner)+'"><span class="ico" style="color:inherit">'+ic('block',22)+'</span>Block '+esc(dn(djOf(t.owner).name))+'</button>'));
  }
  if(sh.type==='share'){
    var st=tapeBy(sh.id);
    return wrap('<h3 tabindex="-1">Share '+esc(st.title)+'</h3>'+
     (sh.saved?'<div class="muted" role="status" style="padding:0 20px 8px;font-size:var(--t13)">Saved online as '+esc(S.user.name)+'</div>':'')+
     (sh.manual?'<div style="padding:0 20px 10px"><label class="l2" for="sharelink" style="margin-top:4px">Copying didn\'t work here. Copy this link yourself:</label><input id="sharelink" class="field" readonly value="'+esc(tapeLink(st.id))+'"></div>':'')+
     shareRows(st));
  }
  if(sh.type==='sharename'){
    var gt=tapeBy(sh.id);
    return wrap('<h3 tabindex="-1">Pick a DJ name to share this</h3><form id="nameform" data-tape="'+esc(gt.id)+'" novalidate style="padding:0 20px 6px"><p class="muted" style="margin:0;font-size:var(--t14);line-height:1.45">'+esc(gt.title)+' is only saved on this device. Pick a name and we\'ll save it online, so anyone with the link can play it. Your other MixTapes, likes and pins come with you.</p>'+
     '<label class="l2" for="djname">DJ name</label><input id="djname" name="username" class="field" autocomplete="username" autocapitalize="off" spellcheck="false" maxlength="20" aria-describedby="djerr">'+
     '<label class="l2" for="djpass">Password <span class="muted" style="font-weight:400">(optional)</span></label><input id="djpass" name="password" class="field" type="password" autocomplete="new-password" aria-describedby="djhelp">'+
     '<div class="help" id="djhelp">Locks your name. Without one, anyone who uses this name can edit its MixTapes.</div><div class="err" id="djerr" role="alert"></div>'+
     '<button class="pill" type="submit" style="width:100%;margin-top:6px">Save and share</button><button class="pill ghost" type="button" data-a="close" style="width:100%;margin-top:10px">Not now</button></form>');
  }
  if(sh.type==='covers'){
    var ct=tapeBy(sh.id),up=!!COVERS[ct.id],pk=sh.pick;
    return wrap('<h3>Cover art</h3><div class="cvtop"><div class="cvprev" style="'+collage(ct,pk)+'" role="img" aria-label="Cover preview"></div><div><b aria-live="polite">'+(pk.length?pk.length+' of '+COVER_MAX+' picked':'Automatic')+'</b><p class="help">Pick one for a full cover, or up to four for a grid. With none picked, the first four artworks are used.</p>'+
      (up?'<p class="help">This MixTape has an uploaded picture, which shows instead of these.</p>':'')+'</div></div>'+
     '<div class="cvgrid">'+tapeArts(ct).map(function(id){var x=SB(id),n=pk.indexOf(id)+1;
      return '<button data-a="covpick:'+id+'" aria-pressed="'+(n>0)+'" aria-label="'+esc(x.t+' by '+x.a)+(n?', number '+n:'')+'" title="'+esc(x.t)+'" style="'+sart(x)+'">'+(n?'<span>'+n+'</span>':'')+'</button>'}).join('')+'</div>'+
     '<div class="cvfoot"><button class="pill ghost" data-a="covauto"'+(pk.length?'':' disabled style="opacity:.4"')+'>Use automatic</button><button class="pill" data-a="covsave:'+ct.id+'">Save</button></div>');
  }
  if(sh.type==='likers'){
    return wrap('<h3>Liked by</h3>'+likersOf(tapeBy(sh.id)).map(djOf).map(function(d){
      return '<button class="srow" data-a="dj:'+esc(d.id)+'"><div class="sm" style="'+AVK(d.av[0],d.av[1])+';border-radius:50%"></div>'+nameHtml(d)+(d.style?'<span class="rt">'+esc(d.style)+'</span>':'')+'</button>'}).join(''));
  }
  if(sh.type==='rename'){
    var t3=tapeBy(sh.id),dl=(t3.desc||'').length;
    return wrap('<h3>Edit MixTape</h3><div style="padding:0 20px 10px"><label class="l2" for="newname" style="margin-top:4px">Name</label><input id="newname" class="field" maxlength="40" placeholder="MixTape name" value="'+esc(t3.title)+'" style="height:44px">'+
     '<label class="l2" for="newdesc">Description <span class="muted" style="font-weight:400">(optional)</span></label><textarea id="newdesc" class="field" maxlength="'+DESC_MAX+'" rows="3" aria-describedby="desccount">'+esc(t3.desc||'')+'</textarea><div id="desccount" class="help" style="text-align:right">'+dl+'/'+DESC_MAX+'</div>'+
     '<button class="pill" data-a="rename:'+t3.id+'" style="width:100%;margin-top:8px">Save</button></div>');
  }
  /* after signing in as Guest DJ. Only Confirm closes it: no grab bar, and tapping outside or Escape does nothing */
  if(sh.type==='guest'){
    return '<div class="scrim" data-a="close"></div><div class="sheet" role="alertdialog" aria-modal="true" aria-labelledby="gdt" aria-describedby="gdm" style="padding-top:22px"><h3 id="gdt">Guest DJ</h3>'+
     '<p id="gdm" style="margin:0;padding:0 20px 18px;font-size:var(--t15);line-height:1.45">All activity will only be saved on your local device for a GuestDJ account.</p>'+
     '<div style="padding:0 20px"><button class="pill" data-a="close" style="width:100%">Confirm</button></div></div>';
  }
  if(sh.type==='del'){
    var t2=tapeBy(sh.id);
    return wrap('<h3>Delete "'+esc(t2.title)+'"?</h3><div class="muted" style="padding:0 20px 14px;font-size:var(--t14)">This removes the MixTape and its '+t2.songs.length+' songs list. The songs themselves stay in Search.</div><div style="display:flex;gap:10px;padding:0 20px"><button class="pill ghost" style="flex:1" data-a="close">Cancel</button><button class="pill danger" style="flex:1" data-a="del:'+t2.id+'">Delete</button></div>');
  }
  if(sh.type==='report'){
    var rpT=sh.kind==='dj'?null:tapeBy(sh.id),rpN=sh.kind==='dj'?dn(djOf(sh.id).name):(rpT?rpT.title:'');
    var why=[['offensive','Hateful or offensive'],['sexual','Sexual or graphic'],['harassment','Harassment or bullying'],['spam','Spam or misleading'],['other','Something else']];
    return wrap('<h3>Report '+esc(rpN)+'</h3><div class="muted" style="padding:0 20px 8px;font-size:var(--t14);line-height:1.45">What\'s wrong with '+(sh.kind==='dj'?'this DJ\'s name or picture':'this MixTape')+'? Reports go to VA\'s admin, who can remove it.</div>'+
     '<div role="radiogroup" aria-label="Reason">'+why.map(function(r){var on=sh.reason===r[0];return '<button class="srow" role="radio" aria-checked="'+on+'" data-a="repwhy:'+r[0]+'"><span class="ico" style="color:var(--hi)">'+(on?ic('check',22,{sw:2.4}):'')+'</span>'+r[1]+'</button>'}).join('')+'</div>'+
     '<div style="padding:6px 20px 0"><label class="l2" for="repnote">Anything else? <span class="muted" style="font-weight:400">(optional)</span></label><textarea id="repnote" class="field" rows="3" maxlength="300">'+esc(sh.note||'')+'</textarea><div class="err" id="reperr" role="alert"></div></div>'+
     '<div style="display:flex;gap:10px;padding:0 20px"><button class="pill ghost" style="flex:1" data-a="close">Cancel</button><button class="pill danger" style="flex:1" data-a="sendreport"'+(sh.busy?' disabled':'')+'>'+(sh.busy?'Sending…':'Send report')+'</button></div>');
  }
  if(sh.type==='reported'){
    var rdN=sh.owner?esc(dn(djOf(sh.owner).name)):'',canB=sh.owner&&!isBlocked(sh.owner);
    return wrap('<h3>Thanks for telling us</h3><div class="muted" style="padding:0 20px 14px;font-size:var(--t14);line-height:1.45">Your report was sent.'+(canB?' You can also block '+rdN+', so their MixTapes stop showing for you.':'')+'</div>'+
     '<div style="display:flex;gap:10px;padding:0 20px">'+(canB?'<button class="pill ghost" style="flex:1" data-a="block:'+esc(sh.owner)+'">Block '+rdN+'</button>':'')+'<button class="pill" style="flex:1" data-a="close">Done</button></div>');
  }
  if(sh.type==='djmenu'){
    var dm=djOf(sh.id),dmB=isBlocked(sh.id);
    return wrap('<h3>'+esc(dn(dm.name))+'</h3>'+
     '<button class="srow" data-a="report:dj:'+esc(sh.id)+'"><span class="ico">'+ic('flag',22)+'</span>Report DJ</button>'+
     '<button class="srow'+(dmB?'':' danger')+'" data-a="'+(dmB?'unblock':'block')+':'+esc(sh.id)+'"><span class="ico" style="color:inherit">'+ic('block',22)+'</span>'+(dmB?'Unblock':'Block')+' DJ</button>');
  }
  if(sh.type==='blocked'){
    return wrap('<h3>Blocked DJs</h3>'+(S.blocked.length?S.blocked.map(function(id){var d=djOf(id);
      return '<div class="srow" style="cursor:default"><span class="av" style="'+AVK(d.av[0],d.av[1])+';width:32px;height:32px;flex:none"></span><span class="ell" style="flex:1;min-width:0">'+esc(dn(d.name))+'</span><button class="pill ghost" style="height:36px;padding:0 16px" data-a="unblock:'+esc(id)+':keep">Unblock</button></div>'}).join(''):
     '<div class="muted" style="padding:0 20px 12px;font-size:var(--t14)">No one. Block a DJ from their page or a MixTape\'s ⋯ menu, and their MixTapes stop showing for you.</div>')+
     '<div style="padding:8px 20px 0"><button class="pill" style="width:100%" data-a="close">Done</button></div>');
  }
  if(sh.type==='premium'){
    return wrap('<h3>Request Premium</h3>'+
     '<form id="premform" novalidate><div style="padding:0 20px"><label class="l2" for="prname">Your name:</label><input id="prname" class="field" autocomplete="name" maxlength="80">'+
     '<label class="l2" for="premail">Your email:</label><input id="premail" class="field" type="email" autocomplete="email" maxlength="120">'+
     '<label class="l2" for="prwhy">Briefly state your reason for requesting Premium Access '+CROWN.replace('class="crown"','class="crown" style="margin:0"')+':</label><textarea id="prwhy" class="field" rows="3" maxlength="500"></textarea>'+
     '<div class="help" style="padding-top:2px">Requests are usually approved within 72 hours. Thank You!</div><div class="err" id="prerr" role="alert"></div></div>'+
     '<div style="display:flex;gap:10px;padding:0 20px"><button type="button" class="pill ghost" style="flex:1" data-a="close">Cancel</button><button type="submit" class="pill" style="flex:1">Send request</button></div></form>');
  }
  if(sh.type==='premsent'){
    return wrap('<h3>Premium requested</h3><div class="muted" style="padding:0 20px 14px;font-size:var(--t14);line-height:1.45">DJDustin has your request and may reply to '+esc(S.asked.email)+'. Once you\'re approved, the crown '+CROWN+'shows by your name the next time you open VA.</div>'+
     '<div style="padding:0 20px"><button class="pill" style="width:100%" data-a="close">Done</button></div>');
  }
  if(sh.type==='delacct'){
    var dN=mineTapes().length;
    return wrap('<h3>Delete '+esc(S.user.name)+'?</h3><div class="muted" style="padding:0 20px 12px;font-size:var(--t14);line-height:1.45">This deletes your DJ name, its '+dN+' MixTape'+(dN===1?'':'s')+', your liked music and your profile, for good. It can\'t be undone, and the name becomes free for anyone to take.'+(S.user.protected?'':' Your name is open, so it\'s gone for anyone else who uses it too.')+'</div>'+
     '<form id="delform" novalidate>'+
     (S.user.protected?'<input name="username" autocomplete="username" value="'+esc(S.user.name)+'" readonly tabindex="-1" aria-hidden="true" style="display:none">'+
      '<div style="padding:0 20px"><label class="l2" for="delpw" style="margin-top:0">Password</label><input id="delpw" name="password" class="field" type="password" autocomplete="current-password"></div>':'')+
     '<div style="padding:0 20px"><div class="err" id="delerr" role="alert"></div></div>'+
     '<div style="display:flex;gap:10px;padding:0 20px"><button type="button" class="pill ghost" style="flex:1" data-a="close">Cancel</button><button type="submit" class="pill danger" style="flex:1"'+(sh.busy?' disabled':'')+'>'+(sh.busy?'Deleting…':'Delete account')+'</button></div></form>');
  }
  if(sh.type==='custom'){
    return wrap('<h3>Avatar</h3><div class="pgrid">'+AVPRESETS.map(function(a,i){return '<button data-a="setav:'+i+'" aria-pressed="'+(S.avatar===i)+'" aria-label="Avatar '+(i+1)+'" style="'+AVK(a[0],a[1])+'"></button>'}).join('')+'</div>'+
     '<h3>Banner</h3><div class="pgrid bn">'+BANNERS.map(function(b,i){return '<button data-a="setbn:'+i+'" aria-pressed="'+(S.banner===i)+'" aria-label="Banner '+(i+1)+'" style="'+b()+'"></button>'}).join('')+'</div>'+
     '<div style="padding:0 20px"><button class="pill" style="width:100%" data-a="close">Done</button></div>');
  }
  return '';
}
function popHtml(){
  if(!S.pop) return '';
  return '<div class="scrim" data-a="close" style="background:transparent"></div><div class="pop'+(S.inbox.length?' wide':'')+'" role="menu"><div class="who"><b>'+nameLink(S.user)+'</b>'+(!isGuest()?(isPrem(S.user)?'<span>'+CROWN+'Premium</span>':''):'<span>'+(Store.guestMode()==='edit'?'Editing the default everyone sees':Store.guestMode()==='sandbox'?'Guest DJ · changes stay on this device':'Shared Guest DJ name')+'</span>')+'</div>'+(S.inbox.length?inboxHtml():'')+
   (canAsk()?'<button class="srow" role="menuitem" data-a="premask" style="min-height:46px"><span class="ico">'+CROWN+'</span>'+(S.asked?'Premium requested':'Request Premium')+'</button>':'')+
   (Store.guestMode()==='sandbox'?'<button class="srow" role="menuitem" data-a="guestreset" style="min-height:46px"><span class="ico">'+ic('logout',20)+'</span>Reset to default</button>':'')+
   '<button class="srow" role="menuitem" data-a="settings" style="min-height:46px"><span class="ico">'+ic('gear',20)+'</span>Settings</button>'+
   '<button class="srow" role="menuitem" data-a="logout" style="min-height:46px"><span class="ico">'+ic('logout',20)+'</span>Log out</button></div>';
}
/* the top of the full player: the list the song is playing from, and a tap opens it. A song on its own is just Now playing */
function fromHtml(){
  var f=playFrom(); if(!f) return '<div class="ttl pfrom"><div class="k">Now playing</div></div>';
  var kind='Playing from'+(f.l?' '+f.l:'');
  return '<button class="btn0 pfrom" data-a="from" title="'+esc(f.n)+'" aria-label="'+esc(kind+' '+f.n+(f.at?', song '+f.at:''))+'. Open it"><div class="k">'+kind+'</div><div class="n"><span class="ell">'+esc(f.n)+'</span>'+(f.at?'<span class="at">'+f.at+'</span>':'')+'</div></button>';
}
/* what a song's ⋯ menu does, in the open above the full player's controls, so the player has no ⋯ of its own. Like is the heart by the title */
function playerActs(s){
  var tn=tapeTag(s);
  var b=function(a,icon,label,name){return '<button class="btn0" data-a="'+a+':'+s.id+'" aria-label="'+name+'" title="'+name+'"><span class="i">'+icon+'</span>'+label+'</button>'};
  return tagRow(songTags(s),'',s.id)+'<div class="pacts" role="group" aria-label="Song options">'+
   b('add',ic('plus',24),'Add','Add to MixTape')+
   (onApple(s)?b('artist',ic('user',24),'Artist','Go to artist')+b('albumof',ic('note',24),'Album','Go to album'):'')+
   (tn?b('intapes',ic('tape',24)+'<b>'+(tn.more?'+':'')+tn.n+'</b>',tn.n===1?'MixTape':'MixTapes',(tn.n===1?'Go to':'Show')+' the '+tn.label+' with this song'):'')+'</div>';
}
function playerHtml(){
  if(!S.sheet||S.sheet.type!=='player') return '';
  var s=curSong(); if(!s) return '';
  var liked=!!S.liked[s.id], len=songLen(), el=S.prog*len;
  return '<div class="player" role="dialog" aria-label="Now playing"><div class="top" style="padding:6px 0 0"><button class="ib" style="color:var(--text)" data-a="close" aria-label="Close player">'+ic('down',26)+'</button>'+fromHtml()+'<span class="ib"></span></div>'+
   '<div class="big" title="'+esc(s.t)+'" style="'+sartBig(s)+'"></div>'+
   '<div style="display:flex;align-items:center;gap:8px"><div style="flex:1;min-width:0"><h1 class="ell" title="'+esc(s.t)+'"><span data-mq="'+s.id+'">'+esc(s.t)+'</span></h1><div class="ar ell">'+artistHtml(s,1)+'</div>'+albumLine(s)+'</div><button class="ib heart" data-a="like:'+s.id+'" aria-label="'+(liked?'Unlike':'Like')+'" style="margin-top:20px;color:'+(liked?'var(--hi)':'var(--text)')+'">'+ic('heart',26,{fill:liked?'currentColor':'none'})+'</button></div>'+playerActs(s)+
   '<div class="scrub" data-a="seek" role="slider" aria-label="Seek" aria-valuemin="0" aria-valuemax="'+Math.round(len)+'" aria-valuenow="'+Math.round(el)+'"><i data-prog style="width:'+(S.prog*100)+'%"></i></div>'+
   '<div class="tm"><span data-el>'+clock(el)+'</span><span data-len>'+clock(len)+'</span></div>'+
   '<div class="ctl"><button class="sk" data-a="prev" aria-label="Previous">'+PREV+'</button><button class="pbtn" data-a="toggle" aria-label="'+(S.isPlaying?'Pause':'Play')+'">'+(S.isPlaying?PAUSE:PLAY).replace(/width="22" height="22"/,'width="28" height="28"')+'</button><button class="sk" data-a="next" aria-label="Next">'+NEXT+'</button></div>'+
   '<div style="text-align:center;margin-top:auto;padding-top:18px">'+amAsk()+appleBadge(s)+'<div class="help">'+(S.full?'Full song with your Apple Music subscription.':S.sim?'No preview for this song, so playback is simulated.':'Preview provided courtesy of iTunes.')+'</div></div></div>';
}
/* Apple Music on the sign-in screen, under Continue: the way to connect, or that it's connected */
function amStart(){
  if(AM.on()) return '<div class="help" role="status" style="text-align:center;margin-top:12px">Apple Music is connected. Songs play in full.</div>';
  if(!AM.start()) return '';
  AM.prepare();
  return '<button type="button" class="pill ghost" data-a="amconnect" style="width:100%;margin-top:10px">Connect Apple Music</button>'+
   '<div class="help" style="text-align:center;margin-top:8px">Subscribers can play full songs instead of previews.</div>';
}
/* redraw after Apple Music changes. The sign-in screen only redraws its own part, so what's typed there stays */
function amDraw(){
  if(S.user){render({keep:1});return}
  var b=$('#amstart'); if(b)b.innerHTML=amStart();
}
/* the question in the full player for people who may subscribe to Apple Music. Connecting asks iOS for access, or opens Apple's sign-in on
   the website. On iPhone, someone without a subscription is shown Apple's own trial offer */
function amAsk(){
  if(!AM.ask()) return '';
  AM.prepare();
  return '<div class="amask"><button class="amx" data-a="amno" aria-label="Hide for a week" title="Hide for a week">'+ic('x',16)+'</button><b>Are you an Apple Music subscriber?</b><span>Connect to play full songs instead of previews.</span>'+
   '<div class="acts"><button class="pill" data-a="amconnect">Connect Apple Music</button></div></div>';
}
 
/* ---------- render ---------- */
var lastSig='',scrolls={};
function render(opts){
  if(Drag.busy()) return; // redrawing would drop what's being dragged; it redraws when it lands
  opts=opts||{};
  var top=S.stack[S.stack.length-1];
  var screen=$('#screen'), sig=(S.user?S.tab:'signin')+JSON.stringify(top||{});
  scrolls[lastSig]=screen.scrollTop;
  var keepFocus=Rows?Rows.save(lastSig,sig):null;
  CTX={};
  var html,nonav=false;
  var isX=S.user&&!top&&S.tab==='x';
  /* re-rendering StudioX in place would restart its lights and transition, so keep the live scene */
  var keepX=isX&&sig===lastSig&&!!screen.querySelector('.xscene');
  if(S.booting||!S.user){html=S.booting?viewSplash():viewSignin();nonav=true}
  else if(keepX){html=null}
  else if(top){
    html= top.type==='tape'?viewTape(top.id,top.hit): top.type==='dj'?viewDj(top.id): top.type==='settings'?viewSettings(): top.type==='tag'?viewTag(top.kind,top.key): top.type==='popular'?viewPopular(): top.type==='mixed'?viewMixed(): top.type==='song'?viewSong(top): top.type==='artist'?viewArtist(top): top.type==='album'?viewAlbum(top):'';
  }else{
    html={home:viewHome,charts:viewCharts,x:viewX,tapes:function(){return viewPopular(1)},crate:viewCrate,me:viewMe}[S.tab]();
  }
  if(!nonav&&!isX&&(top||S.tab!=='me')) html=header()+html;
  if(!isX){xStop();xClear()}
  screen.className=(nonav?'nonav':'');
  if(html!==null) screen.innerHTML=html;
  screen.scrollTop=(sig===lastSig||opts.keep)?(scrolls[sig]||0):(scrolls[sig]||0);
  if(S.toTop){S.toTop=false;screen.scrollTop=0}
  if(S.toHit){S.toHit=false;var hr=screen.querySelector('.row.hit')||screen.querySelector('.row.on');if(hr)hr.scrollIntoView({block:'nearest'})}
  screen.classList.toggle('scrolled',screen.scrollTop>4);
  lastSig=sig;
  $('#nav').style.display=nonav?'none':'flex';
  $('#nav').classList.toggle('xnav',!!isX);
  $('#nav').classList.toggle('sx-navgo',!!isX&&Date.now()<X.navUntil);
  if(isX){xFit();xMuteBtn();xwStart()}
  $('#nav').innerHTML=nonav?'':[['home','Home'],['tapes','MixTapes'],['charts','Songs'],['x','StudioX'],['crate','Search'],['me','Me']].filter(function(t){return SHOW_X||t[0]!=='x'}).map(function(t){
    var cur=S.tab===t[0]&&!(top&&0);
    return '<div class="tabw"><button class="tab" data-a="tab:'+t[0]+'" aria-current="'+(cur?'page':'false')+'"><div class="bar"></div>'+ic(t[0],24,{sw:t[0]==='x'?3.2:1.8})+'<div>'+t[1]+'</div></button></div>';
  }).join('');
  var s=curSong();
  $('#mini').style.display=(nonav||!s||isX)?'none':'block';
  $('#mini').innerHTML=(!nonav&&s)?'<div class="mp"><button class="btn0" data-a="player" aria-label="Open player" style="display:flex;align-items:center;gap:12px;flex:1;min-width:0;text-align:left"><div title="'+esc(s.t)+'" style="width:44px;height:44px;border-radius:9px;flex:none;'+sart(s)+'"></div><div class="meta"><div class="t ell" title="'+esc(s.t)+'"><span data-mq="'+s.id+'">'+esc(s.t)+'</span></div><div class="a ell">'+esc(s.a)+'</div></div></button>'+
    '<button class="pbtn" data-a="toggle" aria-label="'+(S.isPlaying?'Pause':'Play')+'">'+(S.isPlaying?PAUSE:PLAY).replace(/width="22" height="22"/,'width="20" height="20"')+'</button><div class="track"><i data-prog style="width:'+(S.prog*100)+'%"></i></div></div>':'';
  var drawn=renderLayer();
  if(Rows)Rows.restore(sig,keepFocus);
  waves();scrollTitles();Nav.sync();
  var nn=$('#newname'); if(nn&&drawn) setTimeout(function(){nn.focus();if(nn.value)nn.select()},60);
  wireSignin();
  if(S.user&&CHARTS.deep&&CHARTS.full&&!CHARTS.deepAt&&wantsDeep())loadDeep(); // this view needs the deep cuts too
}

/* the playing song's title, in the mini-player and the full player: when it doesn't fit it waits, scrolls to its end, waits and scrolls back.
   Redraws (a like, pause) replace the title, so each scroll is timed from when the song first showed and carries on from there */
var TITLE_WAIT=2000,TITLE_SPEED=30,titleAt={id:null,t:0}; // ms at each end, px per second
function scrollTitles(){
  if(STILL) return;
  document.querySelectorAll('[data-mq]').forEach(function(el){
    var box=el.parentNode;
    if(el.mq){el.mq.cancel();el.mq=null}
    box.classList.remove('mq');
    if(titleAt.id!==el.dataset.mq) titleAt={id:el.dataset.mq,t:performance.now()};
    if(!el.animate||box.scrollWidth<=box.clientWidth) return;
    box.classList.add('mq');
    var by=el.offsetWidth-box.clientWidth+16; // 16: clear of the faded edge
    var go=by/TITLE_SPEED*1000,all=2*(TITLE_WAIT+go),end='translateX(-'+by+'px)';
    el.mq=el.animate([{transform:'none',offset:0},{transform:'none',offset:TITLE_WAIT/all},{transform:end,offset:(TITLE_WAIT+go)/all},
      {transform:end,offset:(2*TITLE_WAIT+go)/all},{transform:'none',offset:1}],{duration:all,iterations:Infinity});
    el.mq.currentTime=performance.now()-titleAt.t;
  });
}
window.addEventListener('resize',scrollTitles);
if(document.fonts&&document.fonts.ready) document.fonts.ready.then(scrollTitles);

/* player, menus and popups. They slide in only when they open: redrawing one that is already up (a like, play, skip)
   must not replay that, move its scroll, drop keyboard focus or reload the Apple badge.
   A sheet with a name or description being typed is not redrawn at all until it is saved or closed: a song ending or a preview
   loading behind it would wipe the text. Returns true if the layer was redrawn */
var lastLayer='',lastSheet=null;
function renderLayer(){
  var layer=$('#layer'),sh=S.sheet;
  if(sh&&sh===lastSheet&&layer.querySelector('#newname,#djname,#prname')) return false;
  var was=lastSheet,sharing=function(x){return !!x&&/^share/.test(x.type)};
  lastSheet=sh;
  var key=sh?sh.type+(sh.type==='player'?'':':'+(sh.id||'')):S.pop?'pop':'';
  var same=!!key&&key===lastLayer,box=same&&layer.querySelector('.player,.sheet,.inbox'),y=box?box.scrollTop:0;
  var act=document.activeElement,foc=same&&layer.contains(act)&&act.dataset.a,amb=same&&layer.querySelector('.amb');
  lastLayer=key;
  layer.classList.toggle('still',same);
  layer.innerHTML=playerHtml()||(sheetHtml()+popHtml());
  /* the share sheets and the Guest DJ notice keep the keyboard and screen readers inside until they close; sharing then goes back to the button that opened it */
  var guest=!!sh&&sh.type==='guest';
  ['#screen','#mini','#nav','#toplink'].forEach(function(s){var o=$(s);if(o)o.inert=sharing(sh)||guest}); // no #toplink in the iOS app
  if(guest&&!same) layer.querySelector('.pill').focus({preventScroll:true});
  if(sharing(sh)&&!same) layer.querySelector('.sheet h3').focus({preventScroll:true});
  else if(sharing(was)&&!sh){var sb=$('#screen [data-a^="share:"]');if(sb)sb.focus({preventScroll:true})}
  if(!same) return true;
  box=layer.querySelector('.player,.sheet,.inbox'); if(box) box.scrollTop=y;
  var nb=layer.querySelector('.amb'); if(amb&&nb&&nb.href===amb.href) nb.replaceWith(amb);
  if(foc) Array.prototype.some.call(layer.querySelectorAll('[data-a]'),function(b){if(b.dataset.a===foc){b.focus({preventScroll:true});return true}});
  return true;
}

/* ---------- side-scrolling rows (.hs): keep position + focus across renders, arrow keys, mouse wheel ----------
   Each row is one Tab stop (roving tabindex). Left/Right move between items, Home/End jump to the ends;
   Home's two-row grid (.fgrid) also takes Up/Down. A vertical mouse wheel over a row scrolls it sideways
   until it reaches an end, then the page scrolls again. */
var Rows=(function(){
  var pos={},cur={},rev={}; // rev: a row's data-rev when its scroll was saved; a different one now means start from the left
  function key(r){return r.id||r.getAttribute('aria-label')||r.className.split(' ')[0]}
  function items(r){return Array.prototype.filter.call(r.children,function(c){return c.matches('button,[data-a]')})}
  function inView(r,it){var a=r.getBoundingClientRect(),b=it.getBoundingClientRect();return b.right>a.left+4&&b.left<a.right-4}
  function setCurrent(r,it){items(r).forEach(function(c){c.tabIndex=c===it?0:-1});cur[key(r)]=it&&it.dataset.a}
  /* Home's MixTape rows fade out on the right while there is more to see; the fade shrinks away at the end */
  function fade(r){if(r.matches('.fgrid,.hrow'))r.style.setProperty('--fade',Math.max(0,Math.min(64,r.scrollWidth-r.clientWidth-r.scrollLeft))+'px')}
  window.addEventListener('resize',function(){$$('.hs').forEach(fade)});
  /* key() uses the label, so a fresh row needs it before its saved scroll can be found */
  function label(r){
    if(!r.getAttribute('role'))r.setAttribute('role','toolbar');
    if(!r.getAttribute('aria-label')){var h=r.parentNode&&r.parentNode.querySelector('h2');if(h)r.setAttribute('aria-label',h.textContent)}
  }
  function init(r){
    fade(r);
    var its=items(r); if(!its.length) return;
    var want=cur[key(r)],pick=null;
    its.forEach(function(c){if(!pick&&want&&c.dataset.a===want)pick=c});
    if(pick&&!inView(r,pick))pick=null;
    if(!pick)its.forEach(function(c){if(!pick&&c.getAttribute('aria-pressed')==='true'&&inView(r,c))pick=c});
    if(!pick)its.forEach(function(c){if(!pick&&inView(r,c))pick=c});
    setCurrent(r,pick||its[0]);
  }
  /* before render: remember each row's scroll and which control had focus */
  function save(oldSig,newSig){
    $$('.hs').forEach(function(r){pos[oldSig+'|'+key(r)]=r.scrollLeft;rev[oldSig+'|'+key(r)]=r.dataset.rev});
    var a=document.activeElement; if(!a||a===document.body) return null;
    var inNav=!!a.closest('#nav'),inScreen=!!a.closest('#screen');
    if(!inNav&&!(inScreen&&oldSig===newSig)) return null;
    return {a:a.dataset.a,id:a.id,s:a.selectionStart,e:a.selectionEnd};
  }
  function restore(sig,f){
    $$('.hs').forEach(function(r){label(r);var k=sig+'|'+key(r),p=pos[k];if(p&&rev[k]===r.dataset.rev)r.scrollLeft=p;init(r)});
    if(!f) return;
    var el=f.a?document.querySelector('#screen [data-a="'+f.a+'"],#nav [data-a="'+f.a+'"]'):f.id?document.getElementById(f.id):null;
    if(!el||el===document.activeElement) return;
    el.focus({preventScroll:true});
    if(f.s!=null&&el.setSelectionRange){try{el.setSelectionRange(f.s,f.e)}catch(_){}}
  }
  function $$(s){return Array.prototype.slice.call(document.querySelectorAll(s))}

  document.addEventListener('focusin',function(e){
    var r=e.target.parentNode; if(r&&r.classList&&r.classList.contains('hs'))setCurrent(r,e.target);
  });
  /* when a row is scrolled by wheel/trackpad, move its Tab stop to an item that is on screen */
  document.addEventListener('scroll',function(e){
    var r=e.target; if(r.id==='screen'){r.classList.toggle('scrolled',r.scrollTop>4);return}
    if(!r.classList||!r.classList.contains('hs')) return;
    fade(r);
    clearTimeout(r._rt); r._rt=setTimeout(function(){
      var its=items(r),c=its.filter(function(x){return x.tabIndex===0})[0];
      if(c&&(c===document.activeElement||inView(r,c))) return;
      var v=its.filter(function(x){return inView(r,x)})[0]; if(v)setCurrent(r,v);
    },120);
  },true);
  document.addEventListener('keydown',function(e){
    if(e.altKey||e.ctrlKey||e.metaKey) return;
    var it=e.target,r=it&&it.parentNode;
    if(!r||!r.classList||!r.classList.contains('hs')||it.matches('input,textarea,select')) return;
    var its=items(r),i=its.indexOf(it),n=its.length,grid=r.classList.contains('fgrid'),step=grid?2:1,j=-1;
    if(i<0) return;
    switch(e.key){
      case 'ArrowRight': j=i+step; if(j>=n&&grid&&Math.floor((n-1)/2)>Math.floor(i/2))j=n-1; break;
      case 'ArrowLeft': j=i-step; break;
      case 'ArrowDown': if(grid&&i%2===0)j=i+1; break;
      case 'ArrowUp': if(grid&&i%2===1)j=i-1; break;
      case 'Home': j=0; break;
      case 'End': j=n-1; break;
      default: return;
    }
    if(j<0||j>=n){ if(e.key==='ArrowLeft'||e.key==='ArrowRight')e.preventDefault(); return }
    e.preventDefault();
    setCurrent(r,its[j]); its[j].focus();
  });
  /* vertical wheel → sideways. A wheel stream that started over the page keeps scrolling the page,
     so passing over a row mid-scroll never catches you. Trackpad sideways swipes are left to the browser. */
  var last={t:0,row:null};
  document.addEventListener('wheel',function(e){
    var r=e.target.closest&&e.target.closest('.hs'),now=Date.now(),cont=now-last.t<250;
    var prev=last.row; last.t=now;
    if(!r||e.shiftKey||e.ctrlKey||Math.abs(e.deltaX)>=Math.abs(e.deltaY)||r.scrollWidth<=r.clientWidth+1){last.row=null;return}
    if(cont&&prev!==r){last.row=null;return}
    var d=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?r.clientWidth:1),max=r.scrollWidth-r.clientWidth;
    if((d>0&&r.scrollLeft>=max-1)||(d<0&&r.scrollLeft<=0)){last.row=null;return}
    e.preventDefault(); last.row=r;
    r.scrollLeft+=d;
  },{passive:false});
  /* mouse click-and-drag scrolls a row sideways (touch already does this natively).
     A press that moves less than 5px is still a click; after a real drag the click is swallowed. */
  var drag=null,eatClick=false;
  document.addEventListener('pointerdown',function(e){
    if(e.pointerType!=='mouse'||e.button!==0) return;
    var r=e.target.closest&&e.target.closest('.hs');
    if(!r||r.scrollWidth<=r.clientWidth+1||e.target.closest('input,textarea,select')) return;
    drag={r:r,x:e.clientX,s:r.scrollLeft,on:false};
  });
  window.addEventListener('pointermove',function(e){
    if(!drag) return;
    if(!(e.buttons&1)){endDrag();return}
    var dx=e.clientX-drag.x;
    if(!drag.on){ if(Math.abs(dx)<5) return; drag.on=true; drag.r.classList.add('dragging') }
    e.preventDefault();
    drag.r.scrollLeft=drag.s-dx;
  });
  function endDrag(){
    if(!drag) return;
    if(drag.on){ drag.r.classList.remove('dragging'); eatClick=true; setTimeout(function(){eatClick=false},0) }
    drag=null;
  }
  window.addEventListener('pointerup',endDrag);
  window.addEventListener('pointercancel',endDrag);
  window.addEventListener('blur',endDrag);
  window.addEventListener('click',function(e){ if(eatClick){eatClick=false;e.preventDefault();e.stopPropagation()} },true);
  document.addEventListener('dragstart',function(e){ if(e.target.closest&&e.target.closest('.hs'))e.preventDefault() });
  return {save:save,restore:restore};
})();
 
/* ---------- actions ---------- */
/* a MixTape's title in a toast, opening it; with a song, it's the one outlined there. A link rather than a button, so a long title can wrap */
function toastTape(t,sid){return '<a href="'+esc(tapeLink(t.id))+'" data-a="toasttape:'+t.id+(sid!=null?':'+sid:'')+'">'+esc(t.title)+'</a>'}
function toast(msg,undo){
  var t=$('#toast'); t.innerHTML='<div class="toast"><span>'+msg+'</span>'+(undo?'<button data-a="undo">Undo</button>':'')+'</div>';
  S._undo=undo||null; clearTimeout(toast.t);
  toast.t=setTimeout(function(){t.innerHTML='';S._undo=null},4200);
}
var AU=new Audio();AU.preload='auto';
var retried='';
function startAudio(){
  var sg=curSong(); if(!sg) return;
  S.prog=0;S.sim=false;S.playing.fresh=false;
  if(AM.on()&&/^\d+$/.test(sg.id)){AU.pause();fullSong(sg);return}
  if(S.full){S.full=false;AM.stop()}
  if(!sg.prev&&String(sg.id).charAt(0)==='p'){AU.pause();AU.removeAttribute('src');S.sim=true;return}
  retried='';
  /* set src and play inside the tap, so phones allow it; a stale preview link is refreshed on error */
  if(sg.prev){AU.src=sg.prev;var pr=AU.play();if(pr&&pr.catch)pr.catch(function(){});return}
  refreshPreview(sg);
}
/* a full song that's paused when full songs go away: Play starts it over as a preview */
function dropFull(){S.full=false;S.prog=0;S.playing.fresh=true;AM.stop()}
/* the whole song, played by Apple Music. blocked: the browser wants another tap on Play first. One that isn't on Apple Music in this country plays its preview instead */
function fullSong(sg){
  S.full=true;S.dur=0;
  AM.play(sg.id).then(function(r){
    if(curSong()!==sg||!S.full) return;
    S.dur=(r&&r.duration)||0;if(r&&r.blocked)S.isPlaying=false;if(!S.isPlaying)AM.pause();
    if(AM.web())mediaKeys();
    render({keep:1});
  },function(){
    if(curSong()!==sg||!S.full) return;
    S.full=false;
    if(sg.prev){AU.src=sg.prev;if(S.isPlaying){var pr=AU.play();if(pr&&pr.catch)pr.catch(function(){})}}else refreshPreview(sg);
    render({keep:1});
  });
}
/* how long the playing song is: a full song's own length, otherwise the preview's 30 seconds */
function songLen(){return S.full?(S.dur||0):(!S.sim&&AU.duration&&isFinite(AU.duration))?AU.duration:30}
function clock(t){t=Math.max(0,Math.floor(t||0));return Math.floor(t/60)+':'+('0'+t%60).slice(-2)}
function refreshPreview(sg){
  VAApi.lookup(sg.id).then(function(r){
    if(curSong()!==sg) return;
    if(r&&r.prev){sg.prev=r.prev;AU.src=r.prev;if(!S.isPlaying)return;var pr=AU.play();if(pr&&pr.catch)pr.catch(function(){S.isPlaying=false;render({keep:1})})}
    else{S.sim=true;AU.pause()}
  }).catch(function(){S.sim=true;render({keep:1})});
}
AU.addEventListener('error',function(){var sg=curSong();if(sg&&retried!==sg.id&&AU.src){retried=sg.id;refreshPreview(sg)}});
function progUpdate(){
  var d=songLen(), w=(S.prog*100)+'%';
  document.querySelectorAll('[data-prog]').forEach(function(n){n.style.width=w});
  var el=document.querySelector('[data-el]'); if(el)el.textContent=clock(S.prog*d);
  var ln=document.querySelector('[data-len]'); if(ln)ln.textContent=clock(d);
}
AU.addEventListener('timeupdate',function(){if(S.sim||S.full||!S.isPlaying)return;var d=(AU.duration&&isFinite(AU.duration))?AU.duration:30;S.prog=Math.min(1,AU.currentTime/d);progUpdate()});
AU.addEventListener('ended',function(){if(S.full)return;step(1);render({keep:1})});
/* the lock screen, Control Center, headphones and media keys: the song's name and artwork, play and pause, next and previous */
function mediaMeta(){
  var ms=navigator.mediaSession,sg=curSong(); if(!ms||!sg||typeof MediaMetadata==='undefined') return;
  var big=sg.art?String(sg.art).replace('300x300','600x600'):'';
  try{ms.metadata=new MediaMetadata({title:sg.t,artist:sg.a,album:'Various Artists by DD',artwork:big?[{src:big,sizes:'600x600',type:'image/jpeg'}]:[]})}catch(e){}
}
/* set again for every song on the website, because MusicKit puts its own in their place */
function mediaKeys(){
  if(!navigator.mediaSession) return;
  var msAct=function(a,fn){try{navigator.mediaSession.setActionHandler(a,fn)}catch(e){}};
  msAct('play',function(){if(S.playing&&!S.isPlaying)act('toggle',[])});
  msAct('pause',function(){if(S.isPlaying)act('toggle',[])});
  msAct('nexttrack',function(){act('next',[])});
  msAct('previoustrack',function(){act('prev',[])});
  if(S.full){mediaMeta();navigator.mediaSession.playbackState=S.isPlaying?'playing':'paused'}
}
if(navigator.mediaSession){
  mediaKeys();
  AU.addEventListener('play',function(){mediaKeys();mediaMeta();navigator.mediaSession.playbackState='playing'});
  AU.addEventListener('pause',function(){navigator.mediaSession.playbackState='paused'});
}
/* what a list is called and how to get back to it, noted when a song in it is tapped: its page is the one on screen then.
   l: the kind of list, n: its name, a and p: the action that opens it, or set: what to put back (tab, filters, search) */
function listFrom(key){
  var top=S.stack[S.stack.length-1]||{},k=key.slice(0,2),c;
  var keep=function(tab,names){var o={tab:tab};names.forEach(function(n){o[n]=S[n]});return JSON.parse(JSON.stringify(o))};
  if(key==='seed'||key==='ht') return {n:'Hot Tracks',a:'hottracks',p:[]};
  if(key==='mm'||key==='mx') return {n:'Most Mixed',a:'mixed',p:[]};
  if(key==='liked') return {n:'Liked music',set:{tab:'me',meTab:'liked'}};
  if(key==='ch') return {l:'Songs',set:keep('charts',['chartL','chartE','chartD','chartG','chartS','chartN']),
    n:[LISTS[S.chartL].label,S.chartD.length?DECS.filter(function(x){return S.chartD.indexOf(x)>=0}).map(function(x){return DECL[x]}).join(' + '):S.chartE==='all'?'':ERAL[S.chartE],
      S.chartG==='all'?'':G[S.chartG],S.chartS.map(function(x){return tagLabel('st',x)}).join(', ')].filter(Boolean).join(' · ')};
  if(key==='cr0'||key==='cr1') return {l:'Search',set:keep('crate',['crateQ','digG','digS']),
    n:key==='cr1'?'“'+S.crateQ.trim()+'”':S.digG.length?S.digG.map(function(g){return G[g]}).join(' + '):'Trending now'};
  if(k==='tg'&&top.type==='tag') return {l:top.kind==='g'?'genre':top.kind==='st'?'style':'mood',n:tagLabel(top.kind,top.key),a:'tagview',p:[top.kind,top.key]};
  if(k==='ar'&&top.type==='artist'&&(c=ARTISTS[top.id])&&c.data) return {l:'artist',n:c.data.name,a:'artist',p:[top.id]};
  if(k==='al'&&top.type==='album'&&(c=ALBUMS[top.id])&&c.data) return {l:'album',n:c.data.t,a:'album',p:[top.id],num:1};
  return null;
}
/* the list playing now, or null when there's only the one song. MixTapes are looked up each time, so a new name or song count shows.
   Only MixTapes and albums say which song this is (3 of 12): a count on the long lists makes the library feel limited */
function playFrom(){
  var p=S.playing,f,i,n; if(!p||p.ctx.length<2) return null;
  if(/^tp/.test(p.ctxKey)){
    var t=tapeBy(p.ctxKey.slice(2)); if(!t) return null;
    f={l:'MixTape',n:t.title,a:'tape',p:[t.id]};i=t.songs.indexOf(p.songId);n=t.songs.length;
  }else{
    if(!p.from) return null;
    f=Object.assign({},p.from);i=f.num?p.ctx.indexOf(p.songId):-1;n=p.ctx.length;
  }
  if(i>=0) f.at=(i+1)+' of '+n;
  return f;
}
/* your MixTape changed while it's playing: what comes next follows. A playing song that was taken off keeps its place until it's over */
function syncPlaying(t){
  var p=S.playing; if(!t||!p||p.ctxKey!=='tp'+t.id) return;
  var l=t.songs.slice();
  if(l.indexOf(p.songId)<0) l.splice(Math.max(0,p.ctx.indexOf(p.songId)),0,p.songId);
  p.ctx=l;
}
function play(songId,key){
  var list=CTX[key]||[songId]; if(list.indexOf(songId)<0) list=[songId];
  S.playing={songId:songId,ctx:list.slice(),ctxKey:key,from:listFrom(key)};S.isPlaying=true;startAudio();
}
function step(d){
  if(!S.playing) return;
  var c=S.playing.ctx, i=c.indexOf(S.playing.songId); if(i<0)i=0;
  var n=(i+d+c.length)%c.length;
  S.playing.songId=c[n];
  if(/^tp/.test(S.playing.ctxKey)) syncPlaying(tapeBy(S.playing.ctxKey.slice(2)));
  S.isPlaying=true;startAudio();
}
function addSong(tid,sid){
  var t=tapeBy(tid); if(!t||t.songs.indexOf(sid)>=0||t.songs.length>=limitOf(t)) return false;
  t.songs.push(sid);t.updated=Date.now();setLastTape(tid);return true;
}
function newTape(name){
  var id=Store.newId();
  var t={id:id,title:name,owner:'me',genre:'pop',songs:[],updated:Date.now()};
  S.tapes.push(t);S.likedTapes.unshift(id);setLastTape(id);return t;
}
/* new song order for your own MixTape; if it's playing, what comes next follows */
function moveSong(t,sid,to){
  if(!t||t.owner!=='me'||t.songs.indexOf(sid)<0) return;
  t.songs=moved(t.songs,sid,to);
  persistTape(t);
}
function moveTape(id,to){S.order=moved(orderedTapes().map(function(t){return t.id}),id,to);S.orderAt=Date.now();persistProfile()}
function moved(list,id,to){var l=list.filter(function(x){return x!==id});l.splice(Math.max(0,to),0,id);return l}
function closeSheet(){S.sheet=null;S.pop=false}
/* back to the login screen: after Log out, or once the account is deleted */
function leave(){S.user=null;S.admin=false;S.asked=null;stopInbox();S.tapes=[];S.hidden=[];S.blocked=[];S.liked={};S.likedTapes=[];S.pinned=[];S.order=[];S.playing=null;S.stack=[];S.tab='home';closeSheet();S.isPlaying=false;AU.pause();if(S.full){S.full=false;AM.stop()}xStop();seedPlaying()}
/* while editing the Guest DJ default: its liked and pinned MixTapes come from DJDustin's account (store.js), so they can't be changed here */
function followsHost(){
  if(Store.guestMode()!=='edit') return false;
  closeSheet();toast('Guest DJ\'s likes and pins follow DJDustin. Change them there.');return true;
}
function go(v){S.stack.push(v);closeSheet()}
 
function toTop(){$('#screen').scrollTo({top:0,behavior:STILL?'auto':'smooth'})}
function act(a,p,el,e){
  switch(a){
    case 'totop': toTop();return;
    case 'home': p=['home']; // the logo: same as the Home tab
    /* falls through */
    case 'tab':
      if(p[0]===S.tab&&!S.stack.length){if(S.tab==='crate')focusSearch();toTop();return} // already here: back to the top
      var wasX=S.tab==='x'&&!S.stack.length, toX=p[0]==='x';
      if(toX&&!wasX) xEnter(); else if(wasX&&!toX) xLeave();
      S.tab=p[0];S.stack=[];closeSheet();break;
    case 'xmute':
      if(xSoundOn()){S.xMuted=true;xStop()}else{S.xMuted=false;xMusic(0)}
      xMuteBtn();break;
    case 'back': S.stack.pop();Nav.up();break;
    case 'intapes': // the page with a song's MixTapes, or straight to the MixTape when there's only one
      var iw=tapesWith(SB(p[0]));if(!iw.length)return;
      var it=S.stack[S.stack.length-1];
      if(it&&it.type==='song'&&it.id===p[0]){closeSheet();break} // already on it, from the player or the ⋯ menu
      if(iw.length>1){var nv={type:'song',id:p[0]};if(tapeTag(SB(p[0])).more)nv.from=hereTape();hydrate([p[0]]);go(nv);break}
      p=[iw[0].id,p[0]];
    /* falls through */
    case 'toasttape':
      if(a==='toasttape'){e.preventDefault();$('#toast').innerHTML='';S._undo=null}
    /* falls through */
    case 'tape': var ht=tapeBy(p[0]);if(ht)hydrate(ht.songs);go(p[1]?{type:'tape',id:p[0],hit:p[1]}:{type:'tape',id:p[0]});if(p[1])S[a==='toasttape'?'toHit':'toTop']=true;break; // a song just added is scrolled to; from a song's MixTapes, it opens at the top
    case 'dj': go({type:'dj',id:p[0]});break;
    case 'artist': go({type:'artist',id:p[0]});loadArtist(p[0]);break;
    case 'album': go({type:'album',id:p[0]});loadAlbum(p[0]);break;
    case 'albumof': var ao=albumId(SB(p[0])),ak=ao?String(ao):'s'+p[0];go({type:'album',id:ak});loadAlbum(ak);break;
    case 'settings': // the account menu is on the Settings page too
      if((S.stack[S.stack.length-1]||{}).type==='settings') closeSheet(); else go({type:'settings'});
      break;
    case 'tagview':
      var tv=tapesFor(p[0],p[1]),sv=songsFor(p[0],p[1],tv).slice(0,10).map(function(x){return x.id});
      tv.slice(0,HOT_N).forEach(function(x){sv=sv.concat(x.songs.slice(0,4))});hydrate(sv);
      go({type:'tag',kind:p[0],key:p[1]});break;
    case 'popular': S.popG='all';S.popD=[];S.popS=[];delete S.more.popular;go({type:'popular'});break;
    case 'pg': S.popG=p[0];S.popS=[];delete S.more.popular;break;
    case 'pd': S.popD=pickMany(S.popD,p[0]);delete S.more.popular;break;
    case 'ps': S.popS=pickMany(S.popS,p[0]);delete S.more.popular;break;
    case 'mixed': hydrate(mostMixed().slice(0,60).map(function(m){return m.id}));go({type:'mixed'});break;
    case 'hottracks': // Charts, Hot now, no filters
      S.chartL='hot';S.chartE='all';S.chartD=[];S.chartG='all';S.chartS=[];S.chartN=50;
      S.tab='charts';S.stack=[];closeSheet();break;
    case 'account': S.pop=!S.pop;break;
    case 'retry': (p[0]==='artist'?loadArtist:loadAlbum)(p[1]);break;
    case 'close': closeSheet();break;
    case 'play': play(p[0],p[1]);break;
    case 'playrow': // a song in a list: tap to play, tap again to pause or resume. Tapped in another list, what comes next is from that one
      if(!S.playing||S.playing.fresh||S.playing.songId!==p[0]){play(p[0],p[1]);break}
      var pl=CTX[p[1]];if(pl&&pl.indexOf(p[0])>=0){S.playing.ctx=pl.slice();S.playing.ctxKey=p[1];S.playing.from=listFrom(p[1])}
      act('toggle',[],el,e);return;
    case 'playtape': var t=tapeBy(p[0]);CTX['tp'+t.id]=t.songs.slice();play(t.songs[0],'tp'+t.id);break;
    case 'toggle':
      if(!S.playing)break;
      S.isPlaying=!S.isPlaying;
      if(S.playing.fresh)startAudio();
      else if(S.full){if(S.isPlaying)AM.resume();else AM.pause()}
      else if(!S.sim){ if(S.isPlaying){ if(!AU.src||AU.ended)startAudio(); else{var tp=AU.play();if(tp&&tp.catch)tp.catch(function(){})} } else AU.pause(); }
      break;
    case 'next': step(1);break;
    case 'prev': step(-1);break;
    case 'player': S.sheet={type:'player'};break;
    case 'from': // the list the playing song is from, with that song in view
      var fr=playFrom(),ft=S.stack[S.stack.length-1]||{}; if(!fr)return;
      S.toHit=true;
      if(fr.a){
        if(fr.a===(ft.type==='tag'?'tagview':ft.type)&&(ft.type==='tag'?ft.kind===fr.p[0]&&ft.key===fr.p[1]:ft.type==='mixed'||ft.id===fr.p[0])){closeSheet();break} // already on it
        act(fr.a,fr.p,el,e);return;
      }
      Object.assign(S,JSON.parse(JSON.stringify(fr.set)));S.stack=[];closeSheet();
      if(S.tab==='crate'&&S.cs.q!==S.crateQ.trim())crateSearchSoon(0);
      break;
    case 'seek': var r=el.getBoundingClientRect();S.prog=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));if(S.full){if(S.dur)AM.seek(S.prog*S.dur)}else if(!S.sim&&AU.duration&&isFinite(AU.duration))AU.currentTime=S.prog*AU.duration;break;
    case 'like':
      var id=p[0]; if(S.liked[id]){delete S.liked[id]}else{likeSong(id);buzz()}
      persistProfile();
      if(p[1]==='keep'){closeSheet()}
      break;
    case 'more': S.sheet={type:'song',id:p[0],tape:p[1]||''};break;
    case 'amconnect': // Connect Apple Music: iOS asks for access the first time; then full songs, Apple's trial offer, or where to allow it
      AM.connect().then(function(r){
        if(r.auth==='authorized'&&r.canPlay){
          AM.save('');toast('Full songs are on.');
          if(S.playing&&S.isPlaying&&!S.full){var ps=curSong();if(ps&&/^\d+$/.test(ps.id))startAudio()} // the preview playing now goes full
        }
        else if(r.auth==='authorized'&&r.canOffer){var os=curSong();AM.offer(os&&/^\d+$/.test(os.id)?os.id:'').catch(function(){})}
        else if(!r.auth) toast('Apple Music isn\'t connected. If no sign-in window opened, allow pop-ups for this site and try again.'); // the website: closed or blocked
        else if(r.auth==='denied') toast('Apple Music access is off for Various Artists by DD. Turn it on in the Settings app, under Privacy &amp; Security, Media &amp; Apple Music.');
        else toast('This Apple Account can\'t play full songs. Previews keep playing.');
        amDraw();
      },function(){toast('Couldn\'t reach Apple Music. Try again in a moment.')});
      return;
    case 'amno': AM.save('until:'+(Date.now()+7*864e5));break; // the X on the question in the player: back in a week
    case 'amtoggle': // Settings: full songs on or off. What's playing switches over from the start
      AM.save(AM.pref()==='off'?'':'off');
      if(S.playing&&S.isPlaying&&(S.full||AM.on()))startAudio();
      break;
    case 'amleave': // Settings on the website: sign this browser out of Apple Music. What's playing goes back to its preview
      AM.disconnect().then(function(){
        if(S.full&&S.playing){if(S.isPlaying)startAudio();else dropFull()}
        render({keep:1});toast('Apple Music is disconnected on this browser.');
      },function(e){console.warn(e);toast('Couldn\'t reach Apple Music. Try again in a moment.')});
      return;
    case 'add': S.sheet={type:'add',id:p[0]};break;
    case 'newfor': S.sheet={type:'add',id:p[0],creating:true};break;
    case 'addto':
      var tt=tapeBy(p[0]),sid=p[1];
      if(tt.songs.indexOf(sid)>=0){toast('Already on '+esc(tt.title));break}
      if(addSong(tt.id,sid)){persistTape(tt);closeSheet();buzz();toast('Added to '+toastTape(tt,sid),function(){tt.songs=tt.songs.filter(function(x){return x!==sid});persistTape(tt)});}
      break;
    case 'addliked':
      var alT=tapeBy(p[0]); if(!alT||alT.owner!=='me')return;
      delete S.more.addliked;S.sheet={type:'addliked',id:alT.id,had:alT.songs.slice()};break;
    case 'likedpick':
      var lpT2=tapeBy(p[0]),lpS=p[1]; if(!lpT2||lpT2.owner!=='me'||!S.sheet||S.sheet.type!=='addliked')return;
      if(lpT2.songs.indexOf(lpS)>=0){lpT2.songs=lpT2.songs.filter(function(x){return x!==lpS})}
      else if(!addSong(lpT2.id,lpS))return;
      persistTape(lpT2);break;
    case 'create':
      var nm=($('#newname')||{}).value; nm=(nm||'').trim();
      if(!nm){toast('Name your MixTape first');return}
      if(RUDE(nm)){toast(RUDE_MSG);return}
      var nt=newTape(nm),sid2=p[0]!==''?p[0]:null;
      closeSheet();
      if(sid2!=null){addSong(nt.id,sid2);persistTape(nt);persistProfile();toast('Added to '+toastTape(nt,sid2),function(){nt.songs=[];persistTape(nt)})}
      else{persistTape(nt);persistProfile();toast('Created '+toastTape(nt))}
      break;
    case 'newtape': S.sheet={type:'newtape'};break;
    case 'rmsong':
      var rt=tapeBy(p[1]),rs=p[0],ri=rt.songs.indexOf(rs);rt.songs.splice(ri,1);closeSheet();persistTape(rt);
      toast('Removed from '+esc(rt.title),function(){rt.songs.splice(ri,0,rs);persistTape(rt)});break;
    case 'movesong':
      var msT=tapeBy(p[1]),msI=msT?msT.songs.indexOf(p[0]):-1,msN=msI+(+p[2]);
      if(msI<0||msN<0||msN>=msT.songs.length)return;
      moveSong(msT,p[0],msN);break;
    case 'movetape':
      var mvL=orderedTapes(),mvI=mvL.indexOf(tapeBy(p[0])),mvN=mvI+(+p[1]);
      if(mvI<0||mvN<0||mvN>=mvL.length)return;
      moveTape(p[0],mvN);break;
    case 'liketape':
      if(followsHost())break;
      var lid=p[0],li=S.likedTapes.indexOf(lid);
      if(li>=0){S.likedTapes.splice(li,1);delete S.likedAt[lid];if(!onHome(tapeBy(lid)))S.pinned=S.pinned.filter(function(x){return x!==lid})}else{S.likedTapes.unshift(lid);S.likedAt[lid]=Date.now();buzz()}
      persistProfile();
      if(p[1]==='keep')closeSheet();break;
    case 'pintape':
      if(followsHost())break;
      var pid=p[0];if(!onHome(tapeBy(pid)))break;
      var pi=S.pinned.indexOf(pid);
      if(pi>=0){S.pinned.splice(pi,1);toast('Unpinned')}else{S.pinned.push(pid);toast('Pinned to the top on Home')}
      persistProfile();
      if(p[1]==='keep')closeSheet();break;
    case 'share':
      var shT=tapeBy(p[0]); if(!shT)return;
      S.sheet={type:Store.needsName(shT.id)?'sharename':'share',id:shT.id};break;
    case 'sharecopy':
      var scS=S.sheet,scI=p[0];
      copyText(tapeLink(scI)).then(function(){if(S.sheet===scS)closeSheet();toast('Link copied');render({keep:1})},function(){
        if(S.sheet!==scS) return;
        S.sheet={type:'share',id:scI,manual:true};render({keep:1});
        var sl=$('#sharelink'); if(sl){sl.focus();sl.select()}
      });
      return;
    case 'sharemore':
      var smT=tapeBy(p[0]); if(!smT)return;
      (Native.share?Native.share.share({title:smT.title,text:shareText(smT),url:tapeLink(smT.id),dialogTitle:'Share MixTape'}).catch(function(er){if(/cancel/i.test(er&&er.message||''))er={name:'AbortError'};throw er}):
       navigator.share({title:smT.title,text:shareText(smT),url:tapeLink(smT.id)})).then(function(){closeSheet();render({keep:1})},function(er){
        if(er&&er.name!=='AbortError') toast('Your share menu didn\'t open. Try Copy link.');
      });
      return;
    case 'tapemore': S.sheet={type:'tape',id:p[0]};break;
    case 'covers':
      var cvT=tapeBy(p[0]); if(!cvT||!canPick(cvT))return;
      S.sheet={type:'covers',id:cvT.id,pick:tapeArts(cvT,onTape(cvT,cvT.cover))};break;
    case 'covpick':
      var pks=S.sheet&&S.sheet.pick; if(!pks)return;
      var pkI=pks.indexOf(p[0]);
      if(pkI>=0)pks.splice(pkI,1);
      else if(pks.length>=COVER_MAX){toast('Four is the most. Tap a picked one to remove it.');return}
      else pks.push(p[0]);
      renderLayer();return;
    case 'covauto': if(S.sheet&&S.sheet.pick)S.sheet.pick=[];renderLayer();return;
    case 'covsave':
      var csT=tapeBy(p[0]),csN=((S.sheet&&S.sheet.pick)||[]).slice();
      closeSheet(); if(!csT||csT.owner!=='me')break;
      var csO=(csT.cover||[]).slice(); if(csN.join()===csO.join())break;
      csT.cover=csN;csT.updated=Date.now();persistTape(csT);
      toast(csN.length?'Cover art updated':'Cover art set to automatic',function(){csT.cover=csO;persistTape(csT)});break;
    case 'cover': if(!S.admin)return;closeSheet();pickCover(p[0]);break;
    case 'uncover':
      var cv=COVERS[p[0]]; closeSheet(); if(!S.admin||!cv)break;
      Store.deleteCover(p[0]).then(function(){
        setCover(p[0],null);render({keep:1});
        toast('Cover art removed',function(){saveCover(p[0],cv.img).catch(coverFail)});
      }).catch(coverFail);break;
    case 'askdel': S.sheet={type:'del',id:p[0]};break;
    case 'likers': if(!likeCount(p[0]))return;S.sheet={type:'likers',id:p[0]};break;
    case 'askrename': S.sheet={type:'rename',id:p[0]};break;
    case 'rename':
      var rnT=tapeBy(p[0]),rn=(($('#newname')||{}).value||'').trim(),rd=(($('#newdesc')||{}).value||'').replace(/\s+/g,' ').trim().slice(0,DESC_MAX);
      if(!rnT||rnT.owner!=='me'){closeSheet();break}
      if(!rn){toast('Name your MixTape first');return}
      if(RUDE(rn)||RUDE(rd)){toast(RUDE_MSG);return}
      var rnOld=rnT.title,rdOld=rnT.desc||'';
      closeSheet();
      if(rn===rnOld&&rd===rdOld)break;
      rnT.title=rn;rnT.desc=rd;rnT.updated=Date.now();persistTape(rnT);
      toast(rn!==rnOld?'Renamed to '+esc(rn):rd?'Description saved':'Description removed',function(){rnT.title=rnOld;rnT.desc=rdOld;persistTape(rnT)});break;
    case 'del':
      var delT=tapeBy(p[0]); if(delT&&delT.owner==='me'){Store.deleteTape(p[0]).catch(saveFail);if(S.admin&&COVERS[p[0]])Store.deleteCover(p[0]).catch(saveFail)}
      S.tapes=S.tapes.filter(function(x){return x.id!==p[0]});S.likedTapes=S.likedTapes.filter(function(x){return x!==p[0]});S.pinned=S.pinned.filter(function(x){return x!==p[0]});S.order=S.order.filter(function(x){return x!==p[0]});
      S.stack=S.stack.filter(function(v){return !(v.type==='tape'&&v.id===p[0])});persistProfile();closeSheet();toast('MixTape deleted');break;
    case 'sug': pickSuggestion(+p[0]);return;
    case 'sugclear': clearRecent();suggClose();return;
    case 'histclear': clearRecent();toast('Recent searches cleared');break;
    case 'cl': S.chartL=p[0];S.chartN=50;break;
    case 'cs': S.chartS=pickMany(S.chartS,p[0]);S.chartN=50;break;
    case 'cg': S.chartG=p[0];S.chartS=[];S.chartN=50;break;
    case 'ce': S.chartE=p[0];S.chartN=50;if(p[0]!=='all')S.chartD=S.chartD.filter(function(k){return decEra(k)===p[0]});break;
    case 'cd': S.chartD=pickMany(S.chartD,p[0]);S.chartN=50;break;
    case 'showmore': S.more[p[0]]=(S.more[p[0]]||+p[1])+(+p[1]);break;
    case 'dg': // a third genre replaces the one picked first
      var dgI=S.digG.indexOf(p[0]);
      S.digG=p[0]==='all'?[]:dgI>=0?S.digG.filter(function(k){return k!==p[0]}):S.digG.concat(p[0]).slice(-DIGMAX);
      Object.keys(S.digS).forEach(function(k){if(S.digG.indexOf(k)<0)delete S.digS[k]});
      S.digG.forEach(digFetch);delete S.more.cr1;break;
    case 'ds': S.digS[p[0]]=pickMany(S.digS[p[0]]||[],p[1]);delete S.more.cr1;break;
    case 'metab': S.meTab=p[0];break;
    case 'theme': S.vt=p[0];applyTheme();break;
    case 'customize': S.sheet={type:'custom'};break;
    case 'setav': S.avatar=+p[0];persistProfile();break;
    case 'setbn': S.banner=+p[0];persistProfile();break;
    case 'undo': if(S._undo){S._undo();S._undo=null;$('#toast').innerHTML=''}break;
    case 'logout': Store.signOut().catch(function(){});leave();break;
    case 'report': S.sheet={type:'report',kind:p[0],id:p[1]};break;
    case 'repwhy': if(!S.sheet||S.sheet.type!=='report')return;S.sheet.note=($('#repnote')||{}).value||'';S.sheet.reason=p[0];renderLayer();return;
    case 'sendreport':
      var rs=S.sheet; if(!rs||rs.type!=='report'||rs.busy)return;
      rs.note=(($('#repnote')||{}).value||'').trim();
      if(!rs.reason){var re1=$('#reperr');if(re1)re1.textContent='Pick what\'s wrong first.';return}
      var rT=rs.kind==='mixtape'?tapeBy(rs.id):null,rO=rs.kind==='dj'?rs.id:(rT&&rT.owner!=='me'?rT.owner:'');
      rs.busy=true;renderLayer();
      Store.report({kind:rs.kind,target:rs.id,owner:rO,title:rT?rT.title:djOf(rs.id).name,reason:rs.reason,note:rs.note}).then(function(){
        if(S.sheet!==rs)return;S.sheet={type:'reported',owner:rO===S.user.name.toLowerCase()?'':rO};render({keep:1});
      },function(e){console.warn(e);if(S.sheet!==rs)return;rs.busy=false;renderLayer();var re2=$('#reperr');if(re2)re2.textContent=friendly(e)});
      return;
    case 'block':
      var bO=p[0];if(!bO||bO===S.user.name.toLowerCase())break;
      setBlock(bO,true);closeSheet();toast('Blocked '+esc(dn(djOf(bO).name))+'. Their MixTapes are hidden.',function(){setBlock(bO,false);render({keep:1})});break;
    case 'unblock': setBlock(p[0],false);if(p[1]!=='keep')closeSheet();toast('Unblocked '+esc(dn(djOf(p[0]).name)));break;
    case 'djmore': S.sheet={type:'djmenu',id:p[0]};break;
    case 'blockedlist': S.sheet={type:'blocked'};break;
    case 'premask': if(!canAsk())return;closeSheet();S.sheet={type:S.asked?'premsent':'premium'};break;
    case 'premsend': // the form isn't redrawn while it's open (renderLayer), so its button is changed here
      var ps=S.sheet; if(!ps||ps.type!=='premium'||ps.busy)return;
      var pe=$('#prerr'),pb=$('#premform [type=submit]'),pn=$('#prname').value.trim(),pm=$('#premail').value.trim(),pw=$('#prwhy').value.trim(),pu=S.user;
      pe.textContent='';
      var px=!pn?['#prname','Enter your name.']:!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(pm)?['#premail',pm?'Check your email address.':'Enter your email.']:!pw?['#prwhy','Enter your reason.']:null;
      if(px){pe.textContent=px[1];$(px[0]).focus();return}
      ps.busy=true;pb.disabled=true;pb.textContent='Sending…';
      Store.askPremium({real:pn,email:pm,reason:pw}).then(function(r){
        if(S.user!==pu)return;S.asked=r;
        if(S.sheet===ps)S.sheet={type:'premsent'};
        render({keep:1});
      },function(er){
        console.warn(er);ps.busy=false;if(S.sheet!==ps)return;pb.disabled=false;pb.textContent='Send request';
        pe.textContent=er&&er.code==='permission-denied'?'Could not send that. Someone else using this name may already have a request waiting.':friendly(er);
      });
      return;
    case 'premyes': answerPrem(p[0],true);return;
    case 'premno': answerPrem(p[0],false);return;
    case 'askdelacct': if(isGuest())return;S.sheet={type:'delacct'};break;
    case 'delacct':
      var ds=S.sheet; if(!ds||ds.type!=='delacct'||ds.busy)return;
      var dpw=($('#delpw')||{}).value||'';
      if(S.user.protected&&!dpw){var de1=$('#delerr');if(de1)de1.textContent='Enter your password.';return}
      ds.busy=true;renderLayer();
      Store.deleteAccount(dpw).then(function(){leave();render();toast('Your account and its MixTapes were deleted.')},function(e){
        console.warn(e);if(S.sheet!==ds)return;ds.busy=false;renderLayer();var de2=$('#delerr');if(de2)de2.textContent=friendly(e);
      });
      return;
    case 'guestreset': S.pop=false;Store.resetGuest().then(function(){return Store.load(S.user)}).then(function(d){applyLoad(d);S.stack=[];S.tab='home';render();toast('Back to the Guest DJ default.')}).catch(saveFail);break;
    case 'swipe': xSwipe();break;
  }
  render({keep:1});
  if(a==='tab'&&S.tab==='crate') focusSearch();
}
function applyTheme(){
  var r=document.documentElement;
  if(S.vt==='system') r.removeAttribute('data-vt'); else r.setAttribute('data-vt',S.vt);
}
 
document.addEventListener('click',function(e){
  var el=e.target.closest('[data-a]'); if(!el) return;
  var lp=el.closest('[data-lp]'); // the press may have started on the DJ name inside a card
  if(lp&&lp.dataset.lpFired){delete lp.dataset.lpFired;e.preventDefault();return}
  /* Safari doesn't focus buttons on click; focus row items so arrow keys work right after a click */
  if(el.parentNode&&el.parentNode.classList&&el.parentNode.classList.contains('hs')&&document.activeElement!==el)el.focus({preventScroll:true});
  var parts=el.dataset.a.split(':');
  act(parts[0],parts.slice(1),el,e);
});
/* long press on a MixTape card opens its menu, headed by the full title (touch has no hover tooltip) */
var lpT=null,lpX=0,lpY=0;
document.addEventListener('pointerdown',function(e){
  var el=e.target.closest('[data-lp]'); if(!el) return;
  if(e.pointerType!=='mouse'&&el.dataset.drag) return; // a hold lifts it instead; Drag opens the menu if it's let go in place
  clearTimeout(lpT);lpX=e.clientX;lpY=e.clientY;
  lpT=setTimeout(function(){Drag.drop();el.dataset.lpFired='1';var p=el.dataset.lp.split(':');act(p[0],p.slice(1),el,e)},480);
});
['pointerup','pointercancel','pointerleave'].forEach(function(n){document.addEventListener(n,function(){clearTimeout(lpT)})});
/* a resting finger wobbles a little; only a real move cancels the press */
document.addEventListener('pointermove',function(e){if(Math.abs(e.clientX-lpX)>5||Math.abs(e.clientY-lpY)>5)clearTimeout(lpT)});
document.addEventListener('contextmenu',function(e){var el=e.target.closest('[data-lp]');if(el||Drag.touching()){e.preventDefault()}});

/* ---------- drag to reorder: songs on your own MixTape and My MixTapes on the Me page ----------
   Anything with data-drag="kind:id[:MixTape]" moves among its data-drag siblings, in a list or a grid.
   Mouse: press and move. Touch and pen: hold until it lifts, then move; a swipe before that scrolls the page as usual.
   The others slide with transforms only, and nothing is redrawn until it lands, so the order changes once, on the drop. */
var Drag=(function(){
  var HOLD=300,EDGE=56,d=null,eat=0,screen=$('#screen');
  var still=window.matchMedia?matchMedia('(prefers-reduced-motion:reduce)'):{matches:false};
  function busy(){return !!d&&d.up}
  function touching(){return !!d&&!d.mouse}
  function forget(){if(d&&!d.up){clearTimeout(d.t);d=null}}
  function lift(){
    if(!d||d.up) return;
    clearTimeout(d.t);
    var its=d.el.isConnected?Array.prototype.filter.call(d.el.parentNode.children,function(c){return c.dataset&&c.dataset.drag}):[];
    if(its.length<2){ if(d.mouse||!d.el.dataset.lp)d=null; else d.solo=true; return }
    d.its=its;d.from=d.to=its.indexOf(d.el);d.top=screen.scrollTop;d.up=true;
    /* where each place is, as if the page never scrolled; they stay put while the items move between them */
    d.at=its.map(function(c){var b=c.getBoundingClientRect();return {x:b.left,y:b.top,w:b.width,h:b.height}});
    d.list=d.at.every(function(b){return Math.abs(b.x-d.at[0].x)<2});
    d.el.classList.add('lifted');$('#phone').classList.add('sorting');
    if(!d.mouse&&navigator.vibrate){try{navigator.vibrate(12)}catch(_){}}
    place();d.raf=requestAnimationFrame(edge);
  }
  /* move the lifted one with the pointer and the rest into the gaps */
  function place(){
    var dx=d.list?0:d.px-d.x,dy=d.py-d.y+screen.scrollTop-d.top,me=d.at[d.from],best=1/0,to=d.to;
    d.el.style.transform='translate('+dx+'px,'+dy+'px) scale(1.02)';
    d.at.forEach(function(b,i){var q=Math.pow(b.x-me.x-dx,2)+Math.pow(b.y-me.y-dy,2);if(q<best){best=q;to=i}});
    if(to===d.to) return;
    d.to=to;
    d.its.forEach(function(c,i){
      if(i===d.from) return;
      var j=i>d.from&&i<=to?i-1:i<d.from&&i>=to?i+1:i;
      c.style.transform=j===i?'':'translate('+(d.at[j].x-d.at[i].x)+'px,'+(d.at[j].y-d.at[i].y)+'px)';
    });
  }
  /* near the top or bottom of what can be seen, the page scrolls: faster the closer to the edge */
  function edge(){
    if(!d||!d.up||d.done) return;
    var bar=screen.querySelector('.top.stick'),mini=$('#mini'),box=screen.getBoundingClientRect();
    var a=bar?bar.getBoundingClientRect().bottom:box.top,z=(mini.offsetHeight?mini:$('#nav')).getBoundingClientRect().top;
    var v=d.py<a+EDGE?(d.py-a-EDGE):d.py>z-EDGE?(d.py-z+EDGE):0,was=screen.scrollTop;
    if(v&&(d.py-d.y)*v>0){screen.scrollTop=was+Math.max(-12,Math.min(12,v/5));if(screen.scrollTop!==was)place()}
    d.raf=requestAnimationFrame(edge);
  }
  /* let go. keep: use the new order; otherwise everything goes back */
  function drop(keep){
    if(!d||d.done) return;
    if(!d.up){forget();return}
    var g=d,to=keep?g.to:g.from;g.done=true;cancelAnimationFrame(g.raf);
    if(!keep&&g.to!==g.from) g.its.forEach(function(c){if(c!==g.el)c.style.transform=''});
    g.el.classList.add('landing');
    g.el.style.transform='translate('+(g.at[to].x-g.at[g.from].x)+'px,'+(g.at[to].y-g.at[g.from].y)+'px)';
    if(to!==g.from) save(g.el.dataset.drag.split(':'),to);
    setTimeout(function(){
      $('#phone').classList.remove('sorting');
      g.its.forEach(function(c){c.style.transform='';c.classList.remove('lifted','landing')});
      d=null;render({keep:1});
    },still.matches?0:170);
  }
  function save(k,to){if(k[0]==='song')moveSong(tapeBy(k[2]),k[1],to);else moveTape(k[1],to)}
  document.addEventListener('pointerdown',function(e){
    eat=0;
    if(d){ if(!d.up)forget(); return } // a second finger calls it off
    var el=e.target.closest&&e.target.closest('[data-drag]'),mouse=e.pointerType==='mouse';
    /* holding a little long on the heart or ⋯ should still press it */
    if(!el||!e.isPrimary||(mouse&&e.button!==0)||(!mouse&&e.target.closest('.ib'))) return;
    d={el:el,id:e.pointerId,mouse:mouse,x:e.clientX,y:e.clientY,px:e.clientX,py:e.clientY,up:false};
    if(!mouse) d.t=setTimeout(lift,HOLD);
  });
  window.addEventListener('pointermove',function(e){
    if(!d||d.done||e.pointerId!==d.id) return;
    if(d.mouse&&!(e.buttons&1)){drop(false);return}
    d.px=e.clientX;d.py=e.clientY;
    var far=Math.abs(d.px-d.x)>5||Math.abs(d.py-d.y)>5;
    if(!d.up){
      if(!far) return;
      if(!d.mouse){ if(d.solo||Math.abs(d.px-d.x)>8||Math.abs(d.py-d.y)>8)forget(); return }
      lift(); if(!d) return;
    }
    if(far) d.moved=true;
    e.preventDefault();place();
  });
  window.addEventListener('pointerup',function(e){
    if(eat===1/0) eat=Date.now()+350;
    if(!d||d.done||e.pointerId!==d.id) return;
    var el=d.el,held=d.up||d.solo,moved=d.moved,menu=!d.mouse&&held&&!moved&&el.dataset.lp;
    if(moved||menu) eat=Date.now()+350; // the click that follows isn't a tap
    if(d.up) drop(!!moved); else forget();
    if(menu){var p=el.dataset.lp.split(':');act(p[0],p.slice(1),el,e)}
  });
  window.addEventListener('pointercancel',function(e){if(d&&e.pointerId===d.id)drop(false)});
  window.addEventListener('blur',function(){drop(false)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&busy()&&!d.done){e.stopPropagation();eat=1/0;drop(false)}},true); // still pressed: the click comes whenever it's let go
  window.addEventListener('click',function(e){if(Date.now()<eat){eat=0;e.preventDefault();e.stopPropagation()}},true);
  /* once it has lifted, the finger moves it and not the page. This has to be a touch listener: pointer events can't stop a scroll */
  screen.addEventListener('touchmove',function(e){if(d&&d.up&&e.cancelable)e.preventDefault()},{passive:false});
  return {busy:busy,touching:touching,drop:function(){drop(false)}};
})();
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&(S.sheet||S.pop)){closeSheet();render({keep:1})}});
 
/* Enter in a text field outside a <form> presses the action button beside it (e.g. MixTape name -> Create). Search (#q) has its own handler. */
document.addEventListener('keydown',function(e){
  var t=e.target;
  if(e.key!=='Enter'||e.isComposing||e.shiftKey||!t||t.tagName!=='INPUT'||t.form||t.id==='q') return;
  var btn=t.parentNode&&t.parentNode.querySelector('button[data-a]');
  if(btn&&!btn.disabled){e.preventDefault();btn.click()}
});
document.addEventListener('focusin',function(e){if(e.target.id==='q')suggestSoon()});
document.addEventListener('focusout',function(e){if(e.target.id==='q')setTimeout(function(){if(document.activeElement!==$('#q'))suggStop()},140)});
document.addEventListener('mousedown',function(e){if(e.target.closest&&e.target.closest('#sugg'))e.preventDefault()});
/* with the dropdown open, the first tap on the songs only closes it, so clicking off it doesn't start one. Noted on the press, as the
   box losing focus can close the dropdown before the click comes. Genres, tabs and the player still work right away */
var offSugg=false;
document.addEventListener('pointerdown',function(e){offSugg=!!(e.target.closest&&e.target.closest('#cres.under'))},true);
document.addEventListener('click',function(e){
  if(!offSugg||!e.detail) return; // no detail: pressed with the keyboard
  offSugg=false;
  if(!e.target.closest('#cres')) return;
  e.preventDefault();e.stopPropagation();
  suggStop();$('#q').blur();
},true);
document.addEventListener('keydown',function(e){
  if(!e.target||e.target.id!=='q') return;
  var q=e.target,sg=S.sg,n=sg.items.length;
  if(e.key==='ArrowDown'&&n){e.preventDefault();sg.open=true;sg.active=(sg.active+1)%n;suggUpdate();var el=$('#sg'+sg.active);if(el&&el.scrollIntoView)el.scrollIntoView({block:'nearest'})}
  else if(e.key==='ArrowUp'&&n){e.preventDefault();sg.active=sg.active<=0?n-1:sg.active-1;suggUpdate()}
  else if(e.key==='Enter'){
    e.preventDefault();
    if(sg.active>=0){pickSuggestion(sg.active)}else{commitSearch(q.value);searchDone()}
  }
  else if(e.key==='Escape'){if(!$('#sugg').hidden)e.preventDefault();suggStop()} // with the dropdown open it only closes that; the browser's own Escape empties the box
});
document.addEventListener('input',function(e){
  if(e.target.id==='q'){S.crateQ=e.target.value;crateSearchSoon(900);suggestSoon()}
  if(e.target.id==='newdesc')$('#desccount').textContent=e.target.value.length+'/'+DESC_MAX;
  if(e.target.id==='uname') pwOff();
});
/* The password is off while the name is empty (that's Guest DJ) or GuestDJ: dimmed, skipped by Tab, and a tap on it goes to the name.
   It is never truly disabled, because password managers skip a disabled field and would fill a saved name without its password */
/* Chrome keeps a value it autofilled out of .value until the first tap or key, so a field it filled counts as filled */
function autofilled(el){try{return el.matches(':autofill')}catch(e){try{return el.matches(':-webkit-autofill')}catch(e2){return false}}}
function pwOff(){
  var n=$('#uname'),pw=$('#upass'),h=$('#uhelp'); if(!n||!pw) return false;
  var v=n.value.trim(),guest=v.toLowerCase()==='guestdj',off=guest||(!v&&!autofilled(n)&&!autofilled(pw));
  pw.classList.toggle('off',off);pw.setAttribute('aria-disabled',off);pw.tabIndex=off?-1:0;
  if(guest)pw.value='';
  h.textContent=guest?'Guest DJ is a shared name, so passwords are off.':off?'Type a DJ name first to lock it with a password.':'Without a password, anyone who signs in as this name can edit its playlists.';
  return off;
}
function wireSignin(){
  var f=$('#sf'); if(!f||f._w) return; f._w=1;
  pwOff();
  $('#upass').addEventListener('focus',function(){if(pwOff())$('#uname').focus()}); // checked again here: autofill may have come in since
  setTimeout(pwOff,600); // Chrome fills saved logins a moment after the page draws, often without an input event
  f.addEventListener('submit',function(e){
    e.preventDefault();
    var v=$('#uname').value.trim(),pw=$('#upass').value,err=$('#uerr'),btn=f.querySelector('button[type=submit]');
    var name=v===''?'GuestDJ':v;
    if(RUDE(name)){err.textContent=RUDE_NAME;$('#uname').focus();return}
    err.textContent='';btn.disabled=true;btn.textContent='Signing in…';
    Promise.resolve().then(function(){return Store.signIn(name,name.toLowerCase()==='guestdj'?'':pw)}).then(function(r){
      S.user=r.user;
      return Store.load(r.user).then(function(d){return DATA_READY.then(function(){applyLoad(d);S.tab='home';S.stack=[];openLink();
        if(isGuest()&&Store.guestMode()!=='edit')S.sheet={type:'guest'}; // an admin editing the default does save online
        render();if(r.notice)toast(esc(r.notice))})});
    }).catch(function(e){
      S.user=null;btn.disabled=false;btn.textContent='Continue';err.textContent=friendly(e);
      if(e&&e.code==='need-password'){var pi=$('#upass');if(pi)pi.focus()}
    });
  });
}
 
/* ---------- playback simulation + StudioX sound ---------- */
setInterval(function(){
  if(!S.sim||!S.isPlaying||!S.playing) return;
  S.prog+=.2/30;
  if(S.prog>=1){step(1);render({keep:1});return}
  progUpdate();
},200);
 
/* muffled club behind the door: 120 bpm kick + a sawtooth bassline, all through a 150 Hz low-pass */
var XA={ac:null,lp:null,master:null,beat:null,step:0,off:null};
function xAudio(){
  if(XA.ac) return true;
  var C=window.AudioContext||window.webkitAudioContext; if(!C) return false;
  try{
    XA.ac=new C();
    XA.lp=XA.ac.createBiquadFilter();XA.lp.type='lowpass';XA.lp.frequency.value=150;XA.lp.Q.value=.8;
    XA.master=XA.ac.createGain();XA.master.gain.value=0;
    XA.lp.connect(XA.master);XA.master.connect(XA.ac.destination);
    return true;
  }catch(e){return false}
}
function xLevel(v,sec){
  if(!XA.master) return;
  var t=XA.ac.currentTime,g=XA.master.gain;
  g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(v,t+sec);
}
function xKick(t){
  var o=XA.ac.createOscillator(),g=XA.ac.createGain();
  o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(40,t+.16);
  g.gain.setValueAtTime(1,t);g.gain.exponentialRampToValueAtTime(.001,t+.32);
  o.connect(g);g.connect(XA.lp);o.start(t);o.stop(t+.35);
}
function xBass(t,f){
  var o=XA.ac.createOscillator(),g=XA.ac.createGain();
  o.type='sawtooth';o.frequency.setValueAtTime(f,t);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.35,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.28);
  o.connect(g);g.connect(XA.lp);o.start(t);o.stop(t+.3);
}
function xTick(){
  var t=XA.ac.currentTime+.06,s=(XA.step++)%16;
  if(s%4===0)xKick(t);
  if(s===3||s===11)xBass(t,55);
  if(s===7)xBass(t,65.4);
  if(s===14)xBass(t,49);
}
/* start the loop, fading in after `delay` seconds; only while the page is visible and focused, and not muted */
function xMusic(delay){
  if(S.xMuted||document.hidden||!document.hasFocus()||!xAudio()) return;
  clearTimeout(XA.off);
  try{XA.ac.resume()}catch(e){}
  clearInterval(XA.beat);XA.step=0;XA.beat=setInterval(xTick,125);
  var t=XA.ac.currentTime,g=XA.master.gain;
  g.cancelScheduledValues(t);g.setValueAtTime(0,t);g.setValueAtTime(0,t+delay);g.linearRampToValueAtTime(.8,t+delay+1.6);
}
function xStop(){
  if(!XA.beat) return;
  xLevel(0,.25);clearInterval(XA.beat);XA.beat=null;
  clearTimeout(XA.off);XA.off=setTimeout(function(){try{if(!XA.beat&&XA.ac.state==='running')XA.ac.suspend()}catch(e){}},400);
}
/* StudioX sound only plays while the tab is open, visible and focused; it comes back with the speaker button */
function xGuard(force){
  if(force===true||document.hidden||!document.hasFocus()){xStop();xMuteBtn()}
}
document.addEventListener('visibilitychange',function(){xGuard()});
window.addEventListener('blur',function(){xGuard(true)});
window.addEventListener('pagehide',function(){xGuard(true)});
 
/* the player starts on Hot Tracks' #1, ready to play. fresh: not played yet, so its row isn't marked Now playing */
function seedPlaying(){var ids=hotTracks().map(function(x){return x.id});S.prog=0;S.playing=ids.length?{songId:ids[0],ctx:ids,ctxKey:'seed',from:listFrom('seed'),fresh:true}:null}
function seedTapes(){seedPlaying()}
var DATA_READY=VAApi.loadCharts().then(function(d){
  if(!d||!d.songs||!d.songs.length) throw new Error('empty');
  d.songs.forEach(function(x){x.tone=TONE_G[x.g]||'graphite';CAT[x.id]=x});
  SONGS=d.songs.slice();
  CHARTS={all:d.all||d.songs.map(function(x){return x.id}),decades:d.decades||[],eraCutoff:d.eraCutoff||2000,vocab:d.vocab||null,hot:{},updated:d.updated,live:true};
  CHARTS.all.forEach(function(id,i){CHARTS.hot[id]=i+1});
  CHARTS.parts=d.parts||null;CHARTS.full=!d.parts; // older charts.json carried every song
  CHARTS.deep=d.deep||null;CHARTS.deepAt=0; // songs past the core, by genre; deepAt: 1 loading, 2 loaded
  if(d.vocab&&d.vocab.genres)Object.keys(d.vocab.genres).forEach(function(k){if(G[k])G[k]=d.vocab.genres[k]});
}).catch(function(){
  CHARTS={all:SAMPLE.map(function(x){return x.id}),hot:{},updated:null,live:false};
}).then(seedTapes);
/* After the first screen, load the rest of the library (one file per genre) and swap it in as SONGS, in build order (o).
   Songs already in CAT from charts.json keep their objects, so links fetched since stay. A genre file that fails is skipped. */
function loadLibrary(){
  if(!CHARTS.live||CHARTS.full||!CHARTS.parts) return;
  var gs=Object.keys(CHARTS.parts).filter(function(g){return CHARTS.parts[g]>0}),got=[];
  return Promise.all(gs.map(function(g){return VAApi.loadPart(g).then(function(p){got=got.concat(p.songs||[])},function(){})})).then(function(){
    CHARTS.full=true;
    if(got.length){
      got.sort(function(a,b){return a.o-b.o});
      var seen={},all=got.map(function(x){
        seen[x.id]=1;var c=CAT[x.id];if(c&&c.o!=null)return c;
        x.tone=TONE_G[x.g]||'graphite';CAT[x.id]=x;return x;
      });
      SONGS.forEach(function(x){if(!seen[x.id])all.push(x)}); // charts.json songs whose genre file failed
      SONGS=all;originals();
    }
    var top=S.stack[S.stack.length-1];
    if(S.user&&(top?top.type==='tag'||top.type==='popular':S.tab==='charts'||S.tab==='tapes'||S.tab==='crate'))render({keep:true});
    if(S.user&&wantsDeep())loadDeep();
  });
}
/* Songs past the core (library/deep-<genre>.json) load the first time a view needs the whole library: search, a tag, an
   artist, a list of popular songs or a filtered chart. render() asks for them. They join SONGS in build order (o), the
   same way loadLibrary does; a file that fails is skipped. */
function wantsDeep(){
  var top=S.stack[S.stack.length-1];
  if(top) return top.type==='tag'||top.type==='popular'||top.type==='artist';
  return S.tab==='crate'||S.tab==='tapes'||(S.tab==='charts'&&!(S.chartL==='hot'&&S.chartE==='all'&&!S.chartD.length&&!S.chartS.length&&S.chartG==='all'));
}
function loadDeep(){
  if(!CHARTS.live||!CHARTS.full||!CHARTS.deep||CHARTS.deepAt) return;
  CHARTS.deepAt=1;
  var gs=Object.keys(CHARTS.deep).filter(function(g){return CHARTS.deep[g]>0}),got=[];
  return Promise.all(gs.map(function(g){return VAApi.loadPart('deep-'+g).then(function(p){got=got.concat(p.songs||[])},function(){})})).then(function(){
    CHARTS.deepAt=2;
    if(got.length){
      var have={},all=SONGS.slice();
      all.forEach(function(x){have[x.id]=1});
      got.forEach(function(x){
        if(have[x.id])return;have[x.id]=1;
        var c=CAT[x.id];if(c&&c.o!=null){all.push(c);return}
        x.tone=TONE_G[x.g]||'graphite';CAT[x.id]=x;all.push(x);
      });
      all.sort(function(a,b){return (a.o==null?1e9:a.o)-(b.o==null?1e9:b.o)});
      SONGS=all;originals();
    }
    if(S.user&&wantsDeep())render({keep:true});
  });
}
DATA_READY.then(loadLibrary);
if(!NATIVE){$('.stage').classList.add('web');$('.stage').insertAdjacentHTML('afterbegin',siteLink('toplink'))}
render();
Splash.start();
DATA_READY.then(function(){Splash.step(.25)}); // the charts
Store.resume().then(function(u){
  /* a shared link opens right on its MixTape: with no name yet, as Guest DJ */
  return u||!LINK?u:Store.signIn('GuestDJ','').then(function(r){return r.user});
}).then(function(u){
  Splash.step(.25); // who's signed in
  if(!u) return;
  S.user=u;
  return Store.load(u).then(function(d){Splash.step(.2);return DATA_READY.then(function(){applyLoad(d);if(Nav.restore())LINK=null;else openLink()})});
}).catch(function(){S.user=null}).then(Splash.finish).then(function(){S.booting=false;render()});
})();
 