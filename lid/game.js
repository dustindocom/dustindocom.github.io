{
const $=i=>document.getElementById(i),A=n=>`art/${n}.webp`,rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)];
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const KEY='lid-meadow-1';let save={found:[],level:0,letters:[],done:{}};
try{save=Object.assign(save,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{}
let keeper;const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(save))}catch{}keeper?.changed()};

// ---- sound: clip names are fx- effects, n- numbers, p- phrases, s- letter sounds, w- picture words
let buddy,ac,musicOn=save.music!==false,fxBus,voiceBus,musicBus,turn=0,live=[];let index;const sheets={};
// clips.json: name -> [sheet, start, length]. Each sheet is one say-<sheet>.mp3; a level's sheet loads when the level opens
const get=f=>localSound?localSound.get(f):fetch(f).then(r=>{if(!r.ok)throw 0;return f.endsWith('json')?r.json():r.arrayBuffer().then(b=>ac.decodeAudioData(b))});
const keep=['core','big','bud'],sheet=s=>{for(const k in sheets)if(!keep.includes(k)&&k!==s&&!keep.includes(s))delete sheets[k];return sheets[s]??=get(`say-${s}.mp3`).catch(()=>null)};
const load=async n=>{index??=get('clips.json').catch(()=>({}));const c=(await index)[n];if(!c)return null;const buf=await sheet(c[0]);return buf?{buf,at:c[1],duration:c[2]}:null};
const start=(b,bus,t=0)=>{const s=ac.createBufferSource();s.buffer=b.buf;s.connect(bus);s.start(t,b.at,b.duration+.08);return s};
const fx=n=>{if(n==='try-again')buddy?.wave();if(ac)load('fx-'+n).then(b=>b&&start(b,fxBus))};
const bus=v=>{const g=ac.createGain();g.gain.value=v;g.connect(ac.destination);return g};
// how loud each kind of sound is, from Settings: 0 to 1
save.vol={voice:100,music:100,fx:100,...save.vol};let quiet=false;const loud=k=>save.mute?0:save.vol[k]/100;
const volume=()=>{musicOn=save.music!==false;if(ac){fxBus.gain.value=.45*loud('fx');voiceBus.gain.value=loud('voice');musicBus.gain.value=quiet||!musicOn?0:.16*loud('music')}$('musicBtn').setAttribute('aria-pressed',musicOn)};
const wake=()=>{if(ac){if(ac.state!=='running')ac.resume();return}
 try{ac=new(window.AudioContext||window.webkitAudioContext)();localSound?.wrap(ac)}catch{return}
 fxBus=bus(0);voiceBus=bus(0);musicBus=bus(0);volume();ac.resume();
 get('music.mp3').then(b=>{const s=ac.createBufferSource();s.buffer=b;s.loop=true;s.loopEnd=Math.min(32,b.duration);s.connect(musicBus);s.start()}).catch(()=>{});sheet('core')};
document.addEventListener('visibilitychange',()=>ac&&(document.hidden?ac.suspend():ac.resume()));
// ---- voice: say(clip, clip, ...). {t:'word'} has no recording, so the browser's own voice reads it
const syn=window.speechSynthesis,num=n=>'n-'+String(n).padStart(2,'0');
// hush(true) is for moving to another screen: the line being said finishes first, and the next one waits for it
let ends=0,tail=0,loading=false;
const hush=soft=>{turn++;loading=false;const t=ac?.currentTime||0;live=live.filter(s=>{if(soft&&s.from<=t&&s.to>t)return true;if(s.to>t)try{s.stop()}catch{}return false});ends=live.length?live[live.length-1].to:0;tail=soft?ends:0;syn?.cancel()};
// is anyone still talking? A little pause at the end counts too
const talking=()=>!!ac&&loud('voice')>0&&(document.hidden||ac.state==='running')&&(loading||ac.currentTime<ends+.25);
const say=async(...q)=>{hush(!!ac&&ac.currentTime<tail);if(!ac)return 0;const me=turn;loading=true;const got=await Promise.all(q.map(x=>x.t?x:load(x)));if(me!==turn)return;loading=false;let t=Math.max(ac.currentTime+.02,ends?ends+.12:0);
 for(const b of got){if(!b)continue;if(b.t){try{const u=new SpeechSynthesisUtterance(b.t);u.lang='en-US';u.rate=.9;u.volume=loud('voice');syn.speak(u)}catch{}continue}const s=start(b,voiceBus,t);s.from=t;s.to=ends=t+b.duration;live.push(s);t+=b.duration+.12}};

// ---- meadow
const W=3344,H=941,world=$('world'),lid={x:420,y:745},kit={x:230,y:765};let goal=null,then=null,cam=0,scale=1,face=1,kface=1,frame=0;
const things=[ // art, word, x, y(feet), width, extra class
['oak','tree',1672,640,300],['nest','nest',1905,625,130],['butterfly','butterfly',760,470,120,'fly'],['bee','bee',1450,440,120,'fly'],['butterfly','butterfly',2620,430,110,'fly'],
['mouse','mouse',1330,600,120],['cat','cat',2830,610,140],['rainbow','rainbow',2930,250,330],['fox','fox',3130,615,160],['dog','dog',560,610,140],
...[['f-poppy',340,890],['f-blue',660,900],['f-pink',830,880],['f-sun',1000,905],['f-pansy',1430,900],['f-red',1650,885],['f-gold',1790,910],['f-blue',2060,895],['f-violet',2230,905],['f-pink',2700,890],['f-poppy',2860,905],['f-sun',3020,890]].map(a=>[a[0],'flower',a[1],a[2],105])];
for(const[i,x]of[[0,880],[1,2090],[2,2690]])things.push([`bd-${BUDDIES[i].id}-casual`,BUDDIES[i].name,x,690,150]);
const clip={...Object.fromEntries(BUDDIES.map(b=>[b.name,`bd-${b.id}-hey`])),tree:'w-t',nest:'w-n',bee:'w-b',mouse:'w-m',cat:'w-c',rainbow:'w-r',fox:'w-x',dog:'w-d'};
const put=(cls,x,y,w,art,tagName='button')=>{const e=document.createElement(tagName);e.className='ob '+cls;e.style.cssText=`left:${x}px;top:${y}px;width:${w}px;z-index:${Math.round(y)}`;const i=new Image;i.src=A(art);i.alt='';i.draggable=false;e.append(i);world.append(e);return e};
for(const[art,word,x,y,w,c]of things){const e=put(c||'',x,y,w,art);e.setAttribute('aria-label',word);let t;
 e.onclick=ev=>{ev.stopPropagation();wake();fx(word==='bee'?'buzz':'tap');say(clip[word]||{t:word});e.classList.remove('wig');void e.offsetWidth;e.classList.add('wig');e.querySelector('.tag')?.remove();const s=document.createElement('span');s.className='tag';s.textContent=word;e.append(s);clearTimeout(t);t=setTimeout(()=>{s.remove();e.classList.remove('wig')},1800)}}
const host=(x,art,name,open)=>{const e=put('host',x,668,190,art);e.insertAdjacentHTML('beforeend',`<span class="tag">${name}</span>`);e.onclick=ev=>{ev.stopPropagation();wake();fx('hop');walk(x-(lid.x<x?210:-210),745,open)}};
host(1130,'rabbit','Petal Count',()=>{openCount()});host(2460,'rabbit2','Sound Garden',()=>{openSound()});
put('who',1270,690,130,'basket','div');put('who',2660,690,170,'sign','div');
const lidE=put('who',0,0,205,'lid','div'),kitE=put('who',0,0,190,'kit','div'),lidI=lidE.firstChild,kitI=kitE.firstChild;
for(const n of['h-lid-walk','h-lid-run','h-lid-sit','kit1','kit2','kityay'])new Image().src=A(n);
const pose=(i,n)=>{if(i.dataset.n!==n){i.dataset.n=n;i.src=A(n)}};
function walk(x,y,cb=null){goal={x:Math.max(130,Math.min(W-130,x)),y:Math.max(690,Math.min(830,y))};then=cb;$('goR').classList.remove('nudge')}
const place=(e,o,f,b)=>{e.style.left=o.x+'px';e.style.top=o.y-b+'px';e.style.zIndex=Math.round(o.y);e.classList.toggle('flip',f<0)};
const size=()=>{scale=innerHeight/H;camera(1)};
const camera=k=>{const vw=innerWidth/scale,t=Math.max(0,Math.min(W-vw,lid.x-vw/2));cam+=(t-cam)*k;world.style.transform=`translate3d(${-cam*scale}px,0,0) scale(${scale})`};
let last=0,foot=0,still=0;const loop=t=>{const dt=Math.min(.05,(t-last)/1000||0);last=t;frame+=dt;
 const f=Math.floor(frame*3.8)%2;
 if(goal){const dx=goal.x-lid.x,dy=goal.y-lid.y,d=Math.hypot(dx,dy),s=430*dt;if(Math.abs(dx)>4)face=Math.sign(dx);
  if(d<=s){lid.x=goal.x;lid.y=goal.y;goal=null;pose(lidI,'lid');place(lidE,lid,1,0);const c=then;then=null;c?.()}
  else{lid.x+=dx/d*s;lid.y+=dy/d*s;if(f!==foot){foot=f;fx('step-'+(f+1))}still=0;pose(lidI,f?'h-lid-walk':'h-lid-run');place(lidE,lid,face,f*7)}}
 // after a while with nowhere to go, Lid sits down on the grass
 else if((still+=dt)>7)pose(lidI,'h-lid-sit');
 const kx=Math.max(80,Math.min(W-80,lid.x-face*195)),ddx=kx-kit.x,ddy=lid.y+18-kit.y,kd=Math.hypot(ddx,ddy);
 if(kd>8&&(goal||kit.go)){kit.go=1;const s=Math.min(kd,Math.max(300,kd*2.6)*dt);if(Math.abs(ddx)>6)kface=Math.sign(ddx);kit.x+=ddx/kd*s;kit.y+=ddy/kd*s;pose(kitI,f?'kit2':'kit1');place(kitE,kit,kface,f?0:6)}
 else if(kit.go){kit.go=0;pose(kitI,'kit');place(kitE,kit,1,0)}
 camera(Math.min(1,dt*5));requestAnimationFrame(loop)};
$('view').onclick=e=>{wake();walk(e.clientX/scale+cam,e.clientY/scale)};
$('goL').onclick=()=>{wake();walk((goal?.x??lid.x)-450,lid.y)};$('goR').onclick=()=>{wake();walk((goal?.x??lid.x)+450,lid.y)};
addEventListener('keydown',e=>{if(document.querySelector('.screen:not([hidden])')){if(e.key==='Escape'&&$('title').hidden&&($('stage10').hidden||$('play10').hidden))home();return}if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();walk(lid.x+(e.key==='ArrowRight'?260:-260),lid.y)}});
addEventListener('resize',()=>{size();if(!$('count').hidden)fit()});

// ---- shared game bits
let stage,fly,guard;const show=id=>{if(id!=='stage10')stage?.stop();if(id!=='fly')fly?.stop();$('fx').innerHTML='';lidE.hidden=kitE.hidden=id==='title';for(const s of document.querySelectorAll('.screen'))s.hidden=s.id!==id;$('home').hidden=id==='title'||id==='map';$('gear').hidden=id!=='map';const m=!id;for(const i of['bar','goL','goR'])$(i).style.visibility=m?'':'hidden';$('view').inert=!m;buddy?.place(id,current)};
const home=()=>{fx('tap');openMap()};
let token=0,round=0,spoken=[],current;
// goes on after at least ms, once the voice has finished. The 20 seconds are only in case a sound gets stuck
const later=(ms,f)=>{const t=token,t0=performance.now(),go=()=>{if(t!==token)return;if(talking()&&(document.hidden||performance.now()-t0<ms+20000))return setTimeout(go,100);f()};setTimeout(go,ms)};
const dots=id=>{document.querySelector(`#${id} .dots`).innerHTML=[0,1,2,3,4].map(i=>`<i class="${i<round?'on':''}"></i>`).join('')};
const ask=(id,t,clips,repeat=clips)=>{$(id).textContent=t;spoken=repeat;say(...clips,...buddy.hello())};
const boom=(x,y,t)=>{const b=document.createElement('b');b.textContent=t;b.style.cssText=`left:${x}px;top:${y}px`;$('fx').append(b);setTimeout(()=>b.remove(),900)};
const petals=()=>{if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;for(let i=0;i<22;i++){const m=new Image;m.src=A(pick(flowers));m.style.cssText=`left:${rnd(100)}%;top:-90px;animation-delay:${Math.random()*.7}s;--r:${rnd(500)-250}deg`;$('fx').append(m);setTimeout(()=>m.remove(),3000)}};
$('home').onclick=()=>{wake();home()};for(const b of document.querySelectorAll('.say'))b.onclick=()=>say(...spoken);
const flowers=['f-red','f-gold','f-violet','f-blue','f-pink','f-sun','f-poppy','f-pansy'];

// ---- Petal Count
let target=0,picked=[],lock=false,lastT=0;const ranges=[[1,5],[4,10],[11,20]];
function openCount(){token++;current='count';round=0;show('count');newCount()}
function newCount(){lock=false;dots('count');const[a,b]=ranges[save.level];do target=a+rnd(b-a+1);while(target===lastT);lastT=target;picked=[];
 for(const b of document.querySelectorAll('.levels button'))b.setAttribute('aria-pressed',+b.dataset.l===save.level);
 const total=Math.min(22,target+2+rnd(3));$('field').innerHTML='';for(let i=0;i<total;i++){const art=pick(flowers),b=document.createElement('button');b.setAttribute('aria-label','Pick a flower');b.innerHTML=`<img src="${A(art)}" alt="">`;b.onclick=()=>{if(lock||picked.length>=20)return;picked.push({b,art});b.classList.add('gone');const r=b.getBoundingClientRect();boom(r.x+r.width/2,r.y+r.height/2,picked.length);fx('pick');say(num(picked.length));tray()};$('field').append(b)}
 tray();fit();buddy.setHelp(()=>{if(lock)return;const n=picked.length;if(n<target){$('field').querySelector('button:not(.gone)').click();return'one'}if(n>target){[...$('frames').querySelectorAll('button')].pop().click();return'back'}return'done'});ask('cAsk',target===1?'1 flower, please!':`${target} flowers, please!`,['c-'+target])}
function fit(){const f=$('field'),n=f.children.length,w=f.clientWidth,h=f.clientHeight;let s=150;const G=Math.min(12,innerWidth*.008+2);for(;s>38;s-=2){const c=Math.floor((w+G-90*(innerHeight<=520))/(s*.82+G));if(c&&Math.ceil(n/c)*(s+G)<=h)break}f.style.setProperty('--fh',s+'px')}
function tray(){const k=Math.max(1,Math.ceil(Math.max(target,picked.length)/10)),F=$('frames');F.innerHTML='';for(let j=0;j<k;j++){const d=document.createElement('div');d.className='fr';for(let i=j*10;i<j*10+10;i++){const p=picked[i];if(p){const b=document.createElement('button');b.setAttribute('aria-label','Put this flower back');b.innerHTML=`<img src="${A(p.art)}" alt="">`;b.onclick=()=>{if(lock)return;picked.splice(i,1);p.b.classList.remove('gone');fx('drop');say(num(picked.length));tray()};d.append(b)}else d.append(document.createElement('span'))}F.append(d)}$('num').textContent=picked.length}
$('done').onclick=()=>{if(lock)return;const n=picked.length;if(n===target){lock=true;round++;dots('count');fx('success');ask('cAsk',`Yes! ${n} ${n===1?'flower':'flowers'}. Thank you!`,[num(n),praise()]);later(2300,()=>round<5?newCount():finish())}
 else{fx('try-again');const d=Math.abs(n-target);ask('cAsk',n<target?`You have ${n}. We need ${target}. Pick ${d} more!`:`You have ${n}. We need ${target}. Put ${d} back!`,n===target-1?['p-more']:n>target?['p-back']:['p-again','c-'+target],['c-'+target])}};
for(const b of document.querySelectorAll('.levels button'))b.onclick=()=>{token++;save.level=+b.dataset.l;store();round=0;newCount()};

// a buddy's help with three cards: first take away a wrong one, then light up the right one
const narrow=(box,ok)=>{if(lock)return;const c=[...box.children],w=c.filter(b=>!ok(b)&&!b.disabled);if(w.length>1){const b=pick(w);b.disabled=true;b.classList.remove('no');b.classList.add('out');return'no'}c.find(ok).classList.add('hint');return'yes'};

// ---- Sound Garden
const words={a:'apple',b:'bee',c:'cat',d:'dog',e:'egg',f:'fish',g:'goat',h:'hat',i:'iguana',j:'jam',k:'kite',l:'lion',m:'mouse',n:'nest',o:'octopus',p:'pig',q:'queen',r:'rainbow',s:'sun',t:'tree',u:'umbrella',v:'van',w:'whale',x:'fox',y:'yarn',z:'zebra'},art={bee:'bee2',tree:'oak'};
const alike=['ckq','gj','fx','sz','vw','wy','ei'];// pictures that would be confusing side by side
function openSound(){token++;current='sound';round=0;$('garden').innerHTML='';show('sound');newLetter()}
function newLetter(){lock=false;dots('sound');save.letters=save.letters.filter(l=>words[l]);if(!save.letters.length)save.letters=shuffle(Object.keys(words));const L=save.letters[0],bad=alike.filter(s=>s.includes(L)).join('')+L;let miss=0;const cue=['w1-'+L,'s-'+L];
 const others=shuffle(Object.keys(words).filter(l=>!bad.includes(l))).slice(0,2);$('letter').textContent=L.toUpperCase()+' '+L;$('picks').innerHTML='';
 for(const l of shuffle([L,...others])){const w=words[l],b=document.createElement('button');b.setAttribute('aria-label',w);b.innerHTML=`<img src="${A(art[w]||w)}" alt=""><span>${w}</span>`;b.dataset.l=l;if(l===L)b.id='right';
  b.onclick=()=>{if(lock)return;b.classList.add('show');if(l===L){lock=true;round++;save.letters.shift();store();dots('sound');b.classList.add('yes');fx('success');const g=new Image;g.src=A(flowers[(round*3+L.charCodeAt(0))%8]);$('garden').append(g);ask('sAsk',L==='x'?'Yes! Fox ends with X.':`Yes! ${L.toUpperCase()} is for ${w}.`,['w2-'+L]);later(2900,()=>round<5?newLetter():finish())}
   else{fx('try-again');b.classList.remove('no');void b.offsetWidth;b.classList.add('no');if(++miss>1)$('right').classList.add('hint');ask('sAsk',`That is ${/^[aeiou]/.test(w)?'an':'a'} ${w}. Try again! Find ${L.toUpperCase()}.`,['w-'+l,'p-again'],cue)}};
  $('picks').append(b)}
 buddy.setHelp(()=>narrow($('picks'),b=>b.dataset.l===L));ask('sAsk',L==='x'?'Which one ends with X?':`Which one starts with ${L.toUpperCase()}?`,cue)}

// ---- seven more levels. make(tier) returns one question; tier rises each time the level is finished
const praise=()=>pick(['p-great','p-right','p-yes','p-wonder']);
const im=(n,k='')=>`<img class="${k}" src="${A(n)}" alt="">`,big=t=>`<b>${t}</b>`;
const nums=(s,lo=0)=>{const o=new Set([s]);while(o.size<3){const n=s+rnd(5)-2;if(n>=lo&&n<=12)o.add(n)}return[...o].sort((a,b)=>a-b).map(n=>({h:big(n),l:''+n,label:''+n,ok:n===s,clip:num(n)}))};
let bag={};const draw=(k,all)=>{if(!bag[k]?.length)bag[k]=shuffle(all);return bag[k].pop()};
const riddles={whale:'I am very big. I swim in the sea.',dog:'I can bark. I wag my tail.',cat:'I say meow. I like to nap.',bee:'I can buzz. I make honey.',lion:'I am a big cat. I can roar.',sun:'I am hot. I light up the day.',umbrella:'You hold me up. I keep you dry.',fish:'I have fins. I live in water.',kite:'I have a tail. I fly in the wind.',zebra:'I have black and white stripes.',apple:'I am red. You can eat me.',nest:'I am made of sticks. I hold eggs.',pig:'I am pink. I say oink.',hat:'You put me on your head.',van:'I have wheels. I go beep, beep.',mouse:'I am small. I like cheese.',octopus:'I have eight arms.',rainbow:'I come after rain. I have many colors.'};
// answers that could also fit the riddle, so they are never offered beside it
const fits={whale:['fish','octopus'],fish:['whale','octopus'],octopus:['fish','whale'],lion:['cat'],cat:['lion'],dog:['cat','lion'],mouse:['bee'],apple:['fish','pig','octopus'],umbrella:['hat'],hat:['umbrella']};
const rhymes={cat:'hat',dog:'log',sun:'run',pig:'wig',fox:'box',van:'fan',jam:'ham',bee:'tree',goat:'boat',mouse:'house',whale:'tail',nest:'best',egg:'leg',kite:'bite',hat:'bat',fish:'dish'},near={cat:['bat'],hat:['hat'],van:['ham'],jam:['fan'],fish:['hat'],dog:['box'],fox:['log'],egg:['best'],nest:['leg']};
const mix=['f-red','f-blue','f-sun','f-pansy','apple','sun','bee2','fish','hat','r-star','r-moon','r-strawberry'];
const L9={
count:{name:'Petal Count',kind:'Math',icon:'rabbit',at:[36,72],open:()=>openCount()},
sound:{name:'Sound Garden',kind:'English',icon:'rabbit2',at:[65,63],open:()=>openSound()},
pattern:{name:'Pattern Path',kind:'Math',icon:'goat',at:[25,30],land:'peaks',make(t){const[a,b,c]=shuffle(mix),p=pick(t<1?['ab']:t<2?['aab','abb','ab']:['abc','aabb','abb']),m={a,b,c},n=p.length<3?5:p.length+2+rnd(2),s=Array.from({length:n},(_,i)=>m[p[i%p.length]]),r=m[p[n%p.length]];
 return{text:'What comes next?',clips:['p-next'],stage:`<div class="line">${s.map(x=>im(x)).join('')}<i class="q">?</i></div>`,opts:shuffle([r,...[a,b,c].filter(x=>x!==r)]).map(x=>({h:im(x),ok:x===r,label:nice(x)})),fill:im(r),yes:'Yes! That fits the pattern.',yesClips:[praise()]}}},
add:{name:'Apple Add',kind:'Math',icon:'apple',at:[96,55],land:'orchard',host:'bee',make(t){const s=2+rnd([4,7,9][t]),a=1+rnd(s-1),b=s-a,g=n=>`<div class="grp">${im('apple').repeat(n)}</div>`;
 return{text:`${a} ${a>1?'apples':'apple'} and ${b} more. How many altogether?`,clips:[`a-${a}-${b}`],stage:`<div class="line">${g(a)}<b>+</b>${g(b)}</div><div class="eq">${a} + ${b} = <i class="q">?</i></div>`,opts:nums(s,1),fill:s,yes:`Yes! ${a} and ${b} make ${s}.`,yesClips:[num(s),praise()]}}},
spell:{name:'Word Builder',kind:'English',icon:'pig',at:[70,55],land:'orchard',make(t){const w=draw('spell',['cat','dog','sun','pig','fox','van','jam','hat','egg','bee']),x=shuffle([...'abcdefghijklmnopqrstuvwxyz'].filter(l=>!w.includes(l))).slice(0,t+1);
 return{text:'Tap or type the letters to spell the word.',clips:['b-'+w],stage:`<div class="line">${im(art[w]||w,'pic')}<div class="slots">${[...w].map(()=>'<i class="q"></i>').join('')}</div></div>`,seq:w,opts:shuffle([...w,...x]).map(l=>({h:big(l),l,label:'letter '+l,clip:'l-'+l})),yes:`Yes! You spelled ${w}.`,yesClips:['bw-'+w]}}},
take:{name:'Hide and Seek',kind:'Math',icon:'fox',at:[5,86],land:'woods',make(t){const a=2+rnd([4,6,9][t]),b=1+rnd(a-1),who=pick(['mouse','rabbit','cat','dog','fox']);
 return{text:`${a} friends are playing. ${b} ${b>1?'hide':'hides'}. How many are left?`,clips:[`k-${a}-${b}`],stage:`<div class="grp hide">${Array.from({length:a},(_,i)=>`<span class="${i>=a-b?'h':''}">${im(who)}${i>=a-b?im('oak','tr'):''}</span>`).join('')}</div><div class="eq">${a} − ${b} = <i class="q">?</i></div>`,opts:nums(a-b),fill:a-b,yes:`Yes! ${a-b} ${a-b>1?'are':'is'} left.`,yesClips:[num(a-b),praise()]}}},
read:{name:'Riddle Signs',kind:'English',icon:'mouse',at:[30,86],land:'woods',make(){const w=draw('read',Object.keys(riddles)),o=shuffle(Object.keys(riddles).filter(x=>x!==w&&!(fits[w]||[]).includes(x))).slice(0,2);
 return{text:'Read the sign. Who am I?',clips:['r-ask'],again:['r-'+w],stage:`<div class="sign">${riddles[w]}</div>`,opts:shuffle([w,...o]).map(x=>({h:im(art[x]||x),ok:x===w,label:x,clip:wclip(x)})),yes:`Yes! I am ${/^[aeiou]/.test(w)?'an':w==='sun'?'the':'a'} ${w}.`,yesClips:[wclip(w),praise()]}}},
match:{name:'Letter Lanterns',kind:'English',icon:'octopus',at:[96,88],land:'harbor',make(t){const al=[...'abcdefghijklmnopqrstuvwxyz'],w=draw('match',al),like=['bdpq','ilj','mnwu','uvy','ao','ce','gqy','hn','ft','kx','sz'].filter(s=>s.includes(w)).join(''),o=t<1?al.filter(l=>l!==w&&!like.includes(l)):[...new Set(like+'aenrth')].filter(l=>l!==w);
 return{text:'Find the small letter that matches.',clips:['m-ask','l-'+w],stage:`<div class="lantern">${w.toUpperCase()}</div>`,opts:shuffle([w,...shuffle(o).slice(0,2)]).map(l=>({h:big(l),l,ok:l===w,label:'small '+l,clip:'l-'+l})),yes:`Yes! Big ${w.toUpperCase()}, small ${w}.`,yesClips:['l-'+w,praise()]}}},
rhyme:{name:'Rhyme Time',kind:'English',icon:'nari',at:[71,37],land:'city',host:'sora',make(){const w=draw('rhyme',Object.keys(rhymes)),r=rhymes[w],o=shuffle([...new Set(Object.values(rhymes))].filter(x=>x!==r&&x!==w&&!(near[w]||[]).includes(x))).slice(0,2);
 return{text:`What rhymes with ${w}?`,clips:['q-'+w],stage:`<div class="line"><div class="pw">${im(art[w]||w,'pic')}<b>${w}</b></div></div>`,opts:shuffle([r,...o]).map(x=>({h:big(x),ok:x===r,label:x,clip:'v-'+x})),yes:`Yes! ${w} and ${r} rhyme.`,yesClips:['y-'+w]}}}};
const mini={stage:{name:'Sunnybell Stage',kind:'Music',icon:'byeol',g:3,open(){current='stage';show('stage10');sheet('stage');stage.menu(true)}},
fly:{name:'Little Blue’s Flight',kind:'Counting',icon:'bird',g:3,open(){current='fly';show('fly');fly.open()}},
guard:{name:'Moon Guardians',kind:'Math and words',icon:'s-g-rumi-lunge',g:3,open(){current='guard';guard.open()}}};
// grades: 0 kindergarten, 1 first, 2 second, 3 Discovery. The sets for 1 and 2 are in grades.js, Discovery is in discover.js
for(const k in L9)L9[k].g=0;Object.assign(L9,makeGrades({A,rnd,pick,shuffle,draw,im,big,num,praise,art}),makeDiscovery({R:(a,b)=>a+rnd(b-a+1),rnd,pick,shuffle,draw,im,big,praise}),makeStorybox({rnd,pick,shuffle,draw,im,big,praise}),mini);
const grades=['Kindergarten','1st grade','2nd grade','Discovery'],all=Object.keys(L9),inGrade=g=>all.filter(k=>L9[k].g===g);let grade=grades[save.grade]?save.grade:0,order=inGrade(grade);
const setGrade=g=>{grade=save.grade=g;order=inGrade(g);store()};
const nice=x=>x.replace(/^(f|r)-/,'').replace('bee2','bee')+(x[0]==='f'&&x[1]==='-'?' flower':''),wclip=w=>'w-'+Object.keys(words).find(l=>words[l]===w);
function open(id){fx('hop');token++;hush(true);$('fx').innerHTML='';const l=L9[id];if(!l.make)return l.open();current=id;round=0;sheet(id==='pattern'?'core':['bonds','tens','compare','sums','hundreds'].includes(id)?'big':id);const q=$('quiz');q.style.backgroundImage=`url(${A(l.bg||{orchard:'sc-pond',peaks:'sc-rail'}[l.land]||'bg-'+l.land)})`;$('qHost').src=A(l.host||l.icon);show('quiz');newQ()}
function newQ(){lock=false;dots('quiz');const l=L9[current],Q=l.make(Math.min(2,save.done[current]||0)),S=$('stage'),P=$('opts');let miss=0,pos=0;S.innerHTML=Q.stage;P.innerHTML='';P.className='picks'+(Q.seq?' tiles':'')+(l.g?' wd '+(Q.cls||''):'');$('peek').hidden=true;
 const good=()=>{lock=true;round++;dots('quiz');fx('success');$('peek').hidden=false;if(Q.fill!=null){const q=S.querySelector('.q');q.innerHTML=Q.fill;q.classList.add('ok')}ask('qAsk',Q.yes,Q.yesClips);later(2900,()=>round<5?newQ():finish())};
 if(Q.need)basket(Q,S,good);
 for(const o of Q.opts){const b=document.createElement('button');b.innerHTML=o.h;b.setAttribute('aria-label',o.label);b.dataset.ok=o.ok?1:'';b.dataset.l=o.l||'';
  b.onclick=()=>{if(lock)return;if(Q.need)return Q.put(o.l);const right=Q.seq?o.l===Q.seq[pos]:o.ok;
   if(!right){fx('try-again');b.classList.remove('no');void b.offsetWidth;b.classList.add('no');if(Q.seq)setTimeout(()=>b.classList.remove('no'),500);if(++miss>1)[...P.children].find(x=>Q.seq?x.dataset.l===Q.seq[pos]&&!x.classList.contains('used'):x.dataset.ok)?.classList.add('hint');say(...[o.clip,'p-again'].filter(Boolean));return}
   if(!Q.seq){b.classList.add('yes');return good()}
   const s=S.querySelectorAll('.slots i')[pos++];if(o.f)s.innerHTML=o.f;else s.textContent=o.l;s.classList.add('ok');b.classList.remove('hint');b.classList.add('used');b.disabled=true;miss=0;if(pos===Q.seq.length)good();else{fx("pick");if(o.clip)say(o.clip)}};P.append(b)}
 if(l.g&&!Q.seq){const n=Math.max(...[...P.children].map(b=>(Q.cls==='two'?Math.max(...b.textContent.split(' ').map(w=>w.length)):b.firstChild.textContent.length)));P.style.setProperty('--n',Math.max(3,n))}
 buddy.setHelp(()=>{if(lock)return;if(Q.need)return Q.help();if(!Q.seq)return narrow(P,b=>b.dataset.ok);[...P.children].find(x=>x.dataset.l===Q.seq[pos]&&!x.classList.contains('used'))?.classList.add('hint');return'next'});
 ask('qAsk',Q.text,Q.clips,Q.again||Q.clips)}

// Market Morning: cards put food in the basket, food in the basket can be taken out, and Done checks the order
function basket(Q,S,good){const bin=S.querySelector('.in'),got=[],n=x=>got.filter(y=>y===x).length;let miss=0;
 const draw=()=>{bin.innerHTML='';got.forEach((x,i)=>{const b=document.createElement('button');b.innerHTML=im('d-'+x);b.setAttribute('aria-label','Take out '+Q.word[x](1));b.onclick=()=>{if(lock)return;got.splice(i,1);fx('drop');draw();if(n(x))say(num(n(x)))};bin.append(b)})};
 Q.put=x=>{if(got.length>=15)return fx('try-again');got.push(x);fx('pick');draw();say(num(n(x)))};
 Q.help=()=>{const k=[...new Set([...Object.keys(Q.need),...got])],few=k.find(x=>n(x)<(Q.need[x]||0)),many=k.find(x=>n(x)>(Q.need[x]||0));if(many){got.splice(got.lastIndexOf(many),1);fx('drop');draw();return'back'}if(few){Q.put(few);return'one'}return'done'};
 S.querySelector('.big').onclick=()=>{if(lock)return;const bad=[...new Set([...Object.keys(Q.need),...got])].find(x=>n(x)!==(Q.need[x]||0));if(!bad)return good();
  const w=Q.need[bad]||0;fx('try-again');ask('qAsk',`You have ${Q.word[bad](n(bad))}. We need ${w}.`,n(bad)>w?['p-back']:['p-again',`mk-${bad}-${w}`],Q.again);
  if(++miss>1)for(const c of $('opts').children)c.classList.toggle('hint',c.dataset.l===bad&&n(bad)<w)}}

// ---- typing: in Sound Garden, Word Builder and Letter Lanterns a letter key presses the matching card
addEventListener('keydown',e=>{if(lock||e.repeat||e.ctrlKey||e.metaKey||e.altKey||!/^[a-z]$/i.test(e.key))return;
 const box=!$('sound').hidden?$('picks'):!$('quiz').hidden&&(current==='spell'||current==='match')?$('opts'):null;if(!box)return;e.preventDefault();
 const l=e.key.toLowerCase(),b=[...box.children].find(x=>x.dataset.l===l&&!x.disabled);if(b){b.click();return}
 fx('try-again');const s=$('stage').querySelector('.slots');if(s&&box===$('opts')){s.classList.remove('no');void s.offsetWidth;s.classList.add('no')}});

// number keys: type the answer in Apple Add and Hide and Seek (10, 11 and 12 take two keys), or 1, 2, 3 for the cards in Pattern Path.
// Petal Count: space picks a flower, backspace puts one back, enter is Done
let typed='',typeT;
addEventListener('keydown',e=>{if(lock||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
 if(!$('count').hidden){const free=!e.target.closest?.('button');if(e.key===' '&&free){e.preventDefault();$('field').querySelector('button:not(.gone)')?.click()}else if(e.key==='Backspace'){e.preventDefault();[...$('frames').querySelectorAll('button')].pop()?.click()}else if(e.key==='Enter'&&free){e.preventDefault();$('done').click()}return}
 if(!$('quiz').hidden&&L9[current]?.keys==='basket'){const free=!e.target.closest?.('button'),c=/^[1-4]$/.test(e.key)&&$('opts').children[e.key-1];if(c)c.click();else if(e.key==='Backspace'){e.preventDefault();$('stage').querySelector('.in').lastChild?.click()}else if(e.key==='Enter'&&free){e.preventDefault();$('stage').querySelector('.big').click()}return}
 if(!$('quiz').hidden&&L9[current]?.keys==='sign'&&/^[<>=]$/.test(e.key)){[...$('opts').children].find(x=>x.dataset.l===e.key)?.click();return}
 if($('quiz').hidden||!/^[0-9]$/.test(e.key))return;const cards=[...$('opts').children];
 const how=L9[current]?.keys;if(current==='pattern'||how==='pick'){cards[e.key-1]?.click();return}if(current!=='add'&&current!=='take'&&how!=='num')return;
 clearTimeout(typeT);typed+=e.key;const t=token,r=round,q=$('opts').firstChild,go=()=>{const b=cards.find(x=>x.dataset.l===typed);typed='';if(t!==token||r!==round||q!==$('opts').firstChild)return;b?b.click():fx('try-again')};
 // wait a moment only when a longer answer is still possible, such as 1 on the way to 10
 cards.some(x=>x.dataset.l.length>typed.length&&x.dataset.l.startsWith(typed))?typeT=setTimeout(go,900):go()});

// ---- map
function openMap(...hello){token++;hush(true);show('map');$('grades').innerHTML=grades.map((n,i)=>`<button data-g="${i}" aria-pressed="${i===grade}">${n}</button>`).join('');for(const b of $('grades').children)b.onclick=()=>{setGrade(+b.dataset.g);fx('page');openMap('gr-'+grade)};
 path.show(order,grade);
 if(hello.length)say(...hello)}
$('walkBtn').onclick=()=>{still=0;pose(lidI,'lid');show('');say('p-buttercup')};$('mapBook').onclick=()=>{$('bookBtn').onclick()};

// ---- rewards and sticker book
const prizes=['star','buttercup','crown','bee','strawberry','rainbow','butterfly','moon','rabbit','kite','sun','lid'],pname={buttercup:'Buttercup',lid:'Lid',sora:'Sora',nari:'Nari',byeol:'Byeol','d-earth':'Earth','d-mars':'Mars','d-jupiter':'Jupiter','d-saturn':'Saturn'};
// one big pool for the whole game. A level wins one sticker, the first time it is finished, so the book holds as many as there are levels.
// r- art and the plain animals are already stickers, x- are badges, and d-, j-, n- and t- pictures have a white-edged s- copy
const split=(k,s)=>s.split(' ').map(n=>k+n),pool=[...prizes,
...split('x-','acorn anchor bee butterfly sailboat seashell seedling sun lighthouse moon rocket saturn book music palette telescope star shooting-star crown summit trophy'),
...split('d-','strawberry carrot pear tomato broccoli eggplant corn pumpkin bee bird squirrel beaver hive nest tree-hollow lodge frog-eggs tadpole froglet frog butterfly-eggs caterpillar chrysalis butterfly crab mussel sea-star octopus sea-turtle clownfish conch sailboat locomotive coach freight-wagon caboose whistle suitcase signal ticket sun moon earth mars jupiter saturn satellite telescope'),
...split('j-','firefighter doctor baker astronaut gardener builder pilot artist scientist'),...split('n-','rainbow hot-air-balloon sunflower toadstools'),'t-gold-star','t-heart',...split('g-','rumi-lunge2 mira-guard2 trio-pearl'),...BUDDIES.flatMap(b=>['casual','concert','hanbok','pearl','guard','lunge'].map(o=>`g-${b.id}-${o}`)),
...split('h-','spoon fork knife plate mug bowl teapot pan pencil scissors ruler glue notebook backpack lunchbox bottle toothbrush comb soap towel clock shoe raincoat umbrella pond garden playground camp snow beach kitchen bedroom library bathroom studio music lid-run lid-cheer lid-sit lid-moon lid-dance lid-look lid-teddy happy excited surprised sleepy silly'),
...split('','cat dog egg fish fox goat hat iguana lion mouse octopus pig queen umbrella van whale yarn zebra sora nari byeol')];
const pic=p=>A(prizes.includes(p)?'r-'+p:/^[djntg]-/.test(p)?'s-'+p:p);
// books from before the badges existed: those stickers become the badge in the same place, once
if(!save.pool){const old=['fox whale goat lion octopus queen pig sora','zebra iguana cat dog fish umbrella nari byeol'].join(' ').split(' ');save.found=save.found.map(p=>old.includes(p)?pool[12+old.indexOf(p)]:p);save.pool=1;save.seen=save.found.length}
// save.got: level -> the sticker it won. Older books gave one for every replay: keep one for each finished level, once
if(!save.got){const d=all.filter(k=>save.done[k]);save.found=save.found.slice(0,d.length);while(save.found.length<d.length)save.found.push(pick(pool.filter(p=>!save.found.includes(p))));save.got=Object.fromEntries(d.map((k,i)=>[k,save.found[i]]));save.seen=Math.min(save.seen||0,d.length);store()}
const plain=p=>p.startsWith('g-')?BUDDIES.find(b=>p.includes(b.id))?.name||'dancing trio':p.startsWith('h-lid')?'Lid':/^h-(happy|excited|surprised|sleepy|silly)$/.test(p)?p.slice(2)+' Lid':p.startsWith('h-')?storyboxName(p.slice(2)):pname[p]||p.replace(/^[xdjnt]-/,'').replaceAll('-',' ');const count=()=>{for(const e of document.querySelectorAll('.cnt'))e.textContent=save.found.length};
const award=id=>{save.done[id]=(save.done[id]||0)+1;let p='';if(!save.got[id]){p=save.got[id]=pick(pool.filter(x=>!save.found.includes(x)));save.found.push(p)}store();count();return p};
function finish(){const won=award(current),p=save.got[current];let extra='';if(current==='count'&&save.level<2){save.level++;store();extra=' Next time, bigger numbers!'}
 $('prize').src=pic(p);$('prize').alt=plain(p);show('win');fx('finish');petals();$('wtext').textContent=(won?`You got ${/^[aeiou]/.test(plain(p))?'an':'a'} ${plain(p)} sticker!`:`You finished ${L9[current].name} again!`)+extra;{const w=buddy.who();$('winBud').src=A(`bd-${w.id}-${pick(['hanbok','pearl','guard'])}`);$('winBud').alt=w.name}$('winLid').src=A(pick(['h-lid-cheer','h-lid-dance']));say(...won?[`bd-${buddy.who().id}-yay`,'p-sticker']:['p-done','p-great'])}
$('seeBook').onclick=()=>{$('bookBtn').onclick()};$('again').onclick=()=>open(current);$('next').onclick=()=>{let i=order.indexOf(current)+1;if(i>=order.length){setGrade((grade+1)%grades.length);i=0}open(order[i])};
const book=makeBook({A,fx,save,store,pic,plain,slots:all.length});
const path=makePath({A,levels:L9,save,pic,open});
keeper=makeKeep({save,levels:all,pool,plain,store,count,done(){wake();fx('finish');$('setup').close();setGrade(grade);openMap('p-welcome')}});
const settings=makeSettings({keep:()=>keeper,fx,save,store,count,say,volume,done(){lid.x=420;kit.x=230;setGrade(0);openMap('p-welcome')}});$('gear').onclick=()=>{wake();fx('tap');settings.open()};
$('bookBtn').onclick=()=>{wake();show('book');fx('page');book.open();say('p-book')};
$('musicBtn').onclick=()=>{save.music=!musicOn;store();wake();volume()};
$('start').onclick=()=>{wake();keeper.resume();fx('wand');openMap('p-welcome','p-map')};

buddy=makeBuddies({A,say,fx,save,store,index:k=>Math.max(0,all.indexOf(k))});
stage=makeStage({A,say,fx,save,store,get,hush:()=>hush(true),ends:()=>ends,wake,petals,award,pic,plain,ac:()=>ac,loud,quiet:q=>{quiet=q;volume()},
 ding:m=>{if(!ac)return;const o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime;o.frequency.value=440*2**((m+12-69)/12);v.gain.setValueAtTime(.12*loud('fx')+.0001,t);v.gain.exponentialRampToValueAtTime(.0001,t+.35);o.connect(v).connect(ac.destination);o.start();o.stop(t+.4)}});
guard=makeGuard({A,$,rnd,pick,shuffle,draw,art,num,fx,say,ask,later,save,petals,show,sheet,finish});
fly=makeFly({A,say,fx,save,store,hush:()=>hush(true),wake,petals,award,pic,plain,num,map:()=>openMap()});
// in the meadow the wheel walks Lid sideways
$('view').addEventListener('wheel',e=>{if(e.ctrlKey)return;e.preventDefault();const d=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*(e.deltaMode?30:1);walk((goal?.x??lid.x)+d*1.6,lid.y)},{passive:false});
$('musicBtn').setAttribute('aria-pressed',musicOn);count();size();place(lidE,lid,1,0);place(kitE,kit,1,0);show('title');requestAnimationFrame(loop);
const hot=window.claude?.hot;hot?.snapshot?.(()=>({x:lid.x,on:$('title').hidden}));hot?.ready?.(d=>{if(d?.on){lid.x=d.x;kit.x=Math.max(80,d.x-195);place(lidE,lid,1,0);place(kitE,kit,1,0);size();show('')}});
}
