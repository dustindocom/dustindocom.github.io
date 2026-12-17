/* Starter data shared by the app (local demo mode) and the admin seeding page. Tapes and songs live in seed-tapes.js. */
(function(w){
'use strict';
var D=w.VASeedTapes, DESC=w.VASeedDesc||{};
/* original release year of each starter song: {track id: year} */
var YEARS={};Object.keys(w.VASeedYears||{}).forEach(function(y){w.VASeedYears[y].split(' ').forEach(function(id){YEARS[id]=+y})});
/* id (lowercase name), name, style, avatar [tone, pattern], premium (up to 20 songs) */
var DJS=[
{id:"crateking_ray",name:"CrateKing_Ray",style:"Hip-Hop",av:["ochre","record"],premium:true},
{id:"velvetvee",name:"velvetvee",style:"R&B / Soul",av:["mauve","split"],premium:true},
{id:"honeyjune",name:"honeyjune",style:"Country / Pop",av:["sand","stripes"],premium:true},
{id:"mateo.fm",name:"mateo.fm",style:"Latin",av:["ochre","record"],premium:true},
{id:"auntiekeisha",name:"AuntieKeisha",style:"R&B / Soul",av:["teal","dots"],premium:true},
{id:"lofi.lena",name:"lofi.lena",style:"Electronic",av:["slate","rings"],premium:true},
{id:"big_randy",name:"BIG_RANDY",style:"Rock / Alt",av:["graphite","split"],premium:true},
{id:"juniper.skye",name:"Juniper.Skye",style:"Pop / Indie",av:["sage","stripes"],premium:true},
{id:"nightshiftnia",name:"NightShiftNia",style:"R&B / Soul",av:["rose","rings"]},
{id:"static_rae",name:"Static_Rae",style:"Rock / Alt",av:["mauve","stripes"]},
{id:"bluenotebenji",name:"BlueNoteBenji",style:"Jazz / Funk / Blues",av:["slate","rings"]},
{id:"bassline.theo",name:"Bassline.Theo",style:"Electronic",av:["teal","stripes"]},
{id:"lunaverde",name:"LunaVerde",style:"Latin",av:["clay","dots"]},
{id:"sunnymae",name:"SunnyMae",style:"Pop / Indie",av:["graphite","dots"]},
{id:"kofi.waves",name:"Kofi.Waves",style:"Afrobeats / Reggae",av:["sage","split"]},
{id:"jess.k",name:"jess.k",style:"Pop / Indie",av:["graphite","rings"]},
{id:"marcooo",name:"marcooo",style:"Hip-Hop",av:["sage","split"]},
{id:"dadjokesdave",name:"dadjokesdave",style:"Rock / Alt",av:["clay","stripes"]},
{id:"priya.plays",name:"priya.plays",style:"Pop / Indie",av:["rose","record"]},
{id:"tunde.wav",name:"tunde.wav",style:"Afrobeats / Reggae",av:["mauve","dots"]},
{id:"kayla_b",name:"KAYLA_B",style:"Pop / Hip-Hop",av:["sand","rings"]},
{id:"sadboyseb",name:"sadboyseb",style:"Rock / Alt",av:["ochre","split"]},
{id:"rosa.mx",name:"rosa.mx",style:"Latin",av:["teal","stripes"]},
{id:"ghostofjosh",name:"ghostofjosh",style:"Electronic",av:["slate","record"]},
{id:"mrspatterson",name:"MrsPatterson",style:"Pop / Indie",av:["graphite","dots"]},
{id:"coach.dre",name:"coach.dre",style:"Hip-Hop",av:["sage","rings"]},
{id:"nina.ny",name:"nina.ny",style:"Hip-Hop / Electronic",av:["clay","split"]},
{id:"willow.wren",name:"willow.wren",style:"Country / Folk",av:["rose","stripes"]},
{id:"hank_fiddle",name:"Hank_Fiddle",style:"Country / Folk",av:["mauve","record"]},
{id:"zoeyxo",name:"ZoeyXO",style:"Pop / Indie",av:["sand","dots"]},
{id:"oliiiver",name:"oliiiver",style:"Rock / Pop",av:["ochre","rings"]},
{id:"tallguykev",name:"tallguykev",style:"Hip-Hop",av:["teal","split"]},
{id:"lou.sixty",name:"Lou.Sixty",style:"Rock / Pop",av:["slate","stripes"]},
{id:"amara.af",name:"amara.af",style:"Afrobeats / Reggae",av:["graphite","record"]},
{id:"deshawndidit",name:"DeShawnDidIt",style:"Hip-Hop",av:["sage","dots"]},
{id:"kenji.k",name:"kenji.k",style:"Pop / Electronic",av:["clay","rings"]},
{id:"mo_rivera",name:"Mo_Rivera",style:"Latin / R&B",av:["rose","split"]},
{id:"tromboneterry",name:"TromboneTerry",style:"Jazz / Funk / Blues",av:["clay","record"],premium:true},
{id:"rollerrinkron",name:"RollerRinkRon",style:"Disco / R&B",av:["mauve","rings"],premium:true},
{id:"ravemom.deb",name:"ravemom.deb",style:"Electronic",av:["teal","record"],premium:true},
{id:"miss_opal",name:"miss_opal",style:"Jazz / Funk / Blues",av:["rose","dots"]},
{id:"simone.says",name:"simone.says",style:"R&B / Soul",av:["sand","record"]},
{id:"tess.in.boots",name:"tess.in.boots",style:"Country / Pop",av:["ochre","stripes"]},
{id:"cabin_cal",name:"Cabin_Cal",style:"Country / Folk",av:["sage","record"]},
{id:"nightbus.ola",name:"nightbus.ola",style:"Electronic",av:["slate","split"]},
{id:"selecta.marcia",name:"selecta.marcia",style:"Afrobeats / Reggae",av:["teal","rings"]},
{id:"biasgroup.bea",name:"biasgroup.bea",style:"K-Pop",av:["sand","split"]},
{id:"grandma_riff",name:"Grandma_Riff",style:"Rock / Metal",av:["graphite","stripes"]},
{id:"beat.tape.bilal",name:"beat.tape.bilal",style:"Hip-Hop",av:["slate","dots"]},
{id:"understudy.em",name:"understudy.em",style:"Pop / Musicals",av:["ochre","dots"]},
{id:"vinylvince",name:"VinylVince",style:"Rock / Classic Rock",av:["clay","record"],premium:true},
{id:"brunchbabe.tay",name:"brunchbabe.tay",style:"Pop / R&B",av:["rose","dots"],premium:true},
{id:"kwame.selects",name:"kwame.selects",style:"Afrobeats / Amapiano",av:["ochre","split"],premium:true},
{id:"reina.del.perreo",name:"reina.del.perreo",style:"Latin / Reggaeton",av:["mauve","stripes"],premium:true},
{id:"soulfulsandra",name:"SoulfulSandra",style:"R&B / Soul",av:["sand","rings"],premium:true},
{id:"emo.eli",name:"emo.eli",style:"Rock / Emo",av:["graphite","split"],premium:true},
{id:"nashville.nate",name:"Nashville.Nate",style:"Country",av:["sand","record"],premium:true},
{id:"housegirl.imani",name:"housegirl.imani",style:"Electronic / House",av:["teal","dots"],premium:true},
{id:"gymratgabe",name:"GymRatGabe",style:"Hip-Hop / Workout",av:["slate","stripes"],premium:true},
{id:"abuela.carmen",name:"Abuela.Carmen",style:"Latin / Boleros",av:["rose","rings"],premium:true},
{id:"yachtrockrich",name:"YachtRockRich",style:"Soft Rock / Yacht",av:["teal","stripes"],premium:true},
{id:"mixtape.maya",name:"mixtape.maya",style:"Pop / Indie",av:["sage","dots"],premium:true},
{id:"boombap.bishop",name:"BoomBap.Bishop",style:"Hip-Hop",av:["graphite","record"],premium:true},
{id:"truckstop.tammy",name:"TruckstopTammy",style:"Country / Classic Country",av:["clay","stripes"]},
{id:"skaterboi.dev",name:"skaterboi.dev",style:"Rock / Punk",av:["slate","split"]},
{id:"quiet.quinn",name:"quiet.quinn",style:"Pop / Indie Folk",av:["sage","rings"]},
{id:"uncle.ray.bbq",name:"UncleRay_BBQ",style:"R&B / Funk",av:["ochre","rings"]},
{id:"carlitos.cumbia",name:"carlitos.cumbia",style:"Latin",av:["clay","split"]},
{id:"lagos.lami",name:"lagos.lami",style:"Afrobeats",av:["teal","split"]},
{id:"goth.gwen",name:"goth.gwen",style:"Rock / New Wave",av:["mauve","record"]},
{id:"britpop.ben",name:"britpop.ben",style:"Rock / Britpop",av:["slate","record"]},
{id:"smoothjazz.walt",name:"SmoothJazzWalt",style:"Jazz / Smooth Jazz",av:["sand","dots"]},
{id:"karaoke.pau",name:"karaoke.pau",style:"Pop / Karaoke",av:["rose","split"]},
{id:"atl.trey",name:"atl.trey",style:"Hip-Hop / Trap",av:["sage","stripes"]},
{id:"roadtrip.ruthie",name:"RoadTripRuthie",style:"Rock / Pop",av:["ochre","dots"]},
{id:"edm.ezra",name:"edm.ezra",style:"Electronic / EDM",av:["graphite","rings"]},
{id:"choirmom.grace",name:"ChoirMom.Grace",style:"R&B / Gospel",av:["mauve","split"]},
{id:"surf.sol",name:"surf.sol",style:"Rock / Reggae",av:["teal","rings"]},
{id:"tailgate.tyler",name:"tailgate.tyler",style:"Country / Rock",av:["clay","dots"]},
{id:"ninetiesnoah",name:"ninetiesnoah",style:"Pop / R&B",av:["sand","split"]}
];
/* DJs on the Rise (Home), Hot MixTapes (Home), and the tapes a brand-new local user starts out liking */
var RISE=["nightshiftnia","crateking_ray","auntiekeisha","mateo.fm","kofi.waves","velvetvee","hank_fiddle","juniper.skye"];
var HOT=["mt041","mt021","mt002","mt086","mt077","mt016"];
var LIKED=["mt058","mt087","mt049","mt011","mt064","mt178"];
/* ids of the 14 starter tapes this file used to ship, so the admin page can remove them */
var LEGACY=['t1','t2','t3','t4','t5','t6','t7','t8','t9','t10','t11','t12','t13','t14'];
/* al, an: the album the artwork is from, when it's not the one that Apple id is on (scripts/tapes/original-art.mjs) */
var SONGS=Object.keys(D.S).map(function(id){var s=D.S[id];return {id:id,t:s[0],a:s[1],g:s[2],art:/^https?:/.test(s[3])?s[3]:D.P+s[3]+D.X,al:s[4],an:s[5]}});
/* SPEC rows: [id, title, owner, mood tags, main genre, song ids] */
var SPEC=D.T;
function buildTape(sp,i){
  return {id:sp[0],title:sp[1],owner:sp[2],tags:sp[3].slice(),genre:sp[4],songs:sp[5].slice(),desc:DESC[sp[0]]||'',updated:1000-i,premade:true};
}
function mine(songs,id,title,genres,n,u){
  var ids=[];
  genres.forEach(function(g){songs.forEach(function(s){ if(s.g===g&&ids.length<n&&ids.indexOf(s.id)<0)ids.push(s.id)})});
  return {id:id,title:title,owner:'me',genre:genres[0],songs:ids,updated:u};
}
/* which starter DJs like which starter tapes: {tape id: [DJ ids]}. Fixed, so every visitor sees the same likes.
   A DJ mostly likes tapes in the genres they make themselves, never their own, and some tapes are simply more popular */
function chance(s){
  var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}
  h^=h>>>16;h=Math.imul(h,2246822507);h^=h>>>13;h=Math.imul(h,3266489909);h^=h>>>16;
  return (h>>>0)/4294967296;
}
function starterLikes(){
  var makes={},out={};
  SPEC.forEach(function(sp){(makes[sp[2]]=makes[sp[2]]||{})[sp[4]]=1});
  SPEC.forEach(function(sp){
    var pop=.08+.92*Math.pow(chance('pop'+sp[0]),1.7); if(HOT.indexOf(sp[0])>=0)pop=Math.max(pop,.85);
    out[sp[0]]=DJS.filter(function(d){return d.id!==sp[2]&&chance(d.id+'|'+sp[0])<pop*((makes[d.id]||{})[sp[4]]?.85:.4)}).map(function(d){return d.id});
  });
  return out;
}
w.VASeed={DESC:DESC,YEARS:YEARS,starterLikes:starterLikes,DJS:DJS,RISE:RISE,HOT:HOT,LIKED:LIKED,LEGACY:LEGACY,SONGS:SONGS,SPEC:SPEC,buildTape:buildTape,mine:mine};
})(window);
