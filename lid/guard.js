// Moon Guardians, the special Discovery level. Grumpy clouds hide the moon, and each guardian has a power that clears one:
// Rumi slices a row of stars into two groups, Zoey throws three times to spell a word, and Mira sweeps up every star that fits a rule.
// Everything works by dragging, by tapping, and from the keyboard.
window.makeGuard=({A,$,rnd,pick,shuffle,draw,art,num,fx,say,ask,later,save,petals,show,sheet,finish})=>{
const crew=['rumi','zoey','mira','rumi','zoey','mira'],glow={rumi:'#d9a0ff',zoey:'#4bea78',mira:'#45f0e0'},letters='abcdefghijklmnopqrstuvwxyz';
const arena=$('arena'),play=$('play'),hero=$('hero'),cv=$('trail'),c=cv.getContext('2d');let round=0,who='',busy=true,miss=0,go={},dots=[],raf=0;
const star=t=>`<svg viewBox="-52 -52 104 104" aria-hidden="true"><path d="M0-44L13-15L44-13L20 8L28 40L0 23L-28 40L-20 8L-44-13L-13-15Z"/></svg>${t==null?'':`<b>${t}</b>`}`;
const cloud='<svg viewBox="0 0 120 84"><path d="M28 74a21 21 0 0 1-3-42a29 29 0 0 1 55-9a24 24 0 0 1 14 51Z"/><path class="f" d="M40 38l13 6M80 38l-13 6M50 63q10-9 20 0"/><circle cx="48" cy="50" r="3.6"/><circle cx="72" cy="50" r="3.6"/></svg>';
const pose=k=>{hero.className=who+(k==='lunge'?' lunge':'');hero.firstChild.src=A(`bd-${who}-${k}`)};
const tell=(t,clips,again)=>{$('gHost').src=A(`bd-${who}-face`);ask('gAsk',t,clips,again)};
const marks=()=>{$('guard').querySelector('.dots').innerHTML=crew.map((_,i)=>`<i class="${i<round?'on':''}"></i>`).join('')};
const oops=e=>{fx('try-again');miss++;e.classList.remove('no');void e.offsetWidth;e.classList.add('no')};
// ---- a glowing trail behind the finger, and the flash of a slice
function trail(){c.clearRect(0,0,cv.width,cv.height);const t=performance.now();dots=dots.filter(d=>t-d.t<380);for(let i=1;i<dots.length;i++){const a=dots[i-1],b=dots[i];if(b.start)continue;const k=1-(t-b.t)/380;for(const[w,s]of[[16,glow[who]],[6,'#fff']]){c.globalAlpha=k;c.lineWidth=w*k;c.strokeStyle=s;c.lineCap='round';c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}}raf=dots.length?requestAnimationFrame(trail):0}
const mark=(x,y,start)=>{if(save.calm)return;const r=arena.getBoundingClientRect();if(!raf&&(cv.width!==r.width||cv.height!==r.height)){cv.width=r.width;cv.height=r.height}dots.push({x:x-r.left,y:y-r.top,t:performance.now(),start});raf||=requestAnimationFrame(trail)};
const flash=(x,y,h)=>{for(let i=0;i<=8;i++)setTimeout(()=>mark(x-18+i*4.5,y-h/2+i*h/8,!i),i*14)};
// ---- a round is won: the guardian leaps, and one cloud floats off the moon
function won(t,clips){busy=true;pose('lunge');fx('success');round++;marks();const m=$('moon');m.style.setProperty('--lit',round/6);m.querySelectorAll('.grump')[6-round].classList.add('gone');$('guard').style.setProperty('--dark',.55*(1-round/6));ask('gAsk',t,clips);later(3300,next)}
function next(){busy=false;miss=0;go={};if(round>5)return end();who=crew[round];pose('guard');hero.classList.add('ready');play.className=who;play.style.setProperty('--glow',glow[who]);({rumi:slice,zoey:toss,mira:sweep})[who](Math.min(2,(save.done.guard||0)+(round>2?1:0)))}
function end(){busy=true;$('guard').classList.add('over');play.innerHTML=`<img src="${A('bd-trio-pearl')}" alt="Rumi, Mira and Zoey dancing">`;ask('gAsk','The moon is shining again!',['gd-end']);fx('finish');petals();later(4600,finish)}

// ---- Rumi: cut a row of stars in two
function slice(t){const half=t>1&&rnd(2),lim=innerWidth<500?8:10,n=Math.min(lim,half?2*(2+rnd(4)):[4,6,7][t]+rnd(4)),a=half?n/2:1+rnd(Math.min(9,n-1));
 play.innerHTML=`<div class="line10" style="--n:${n}">${Array.from({length:n},()=>`<span class="gst">${star()}</span>`).join('')}${Array.from({length:n-1},(_,i)=>`<button class="slit" style="--i:${i+1}" aria-label="Slice after star ${i+1}"></button>`).join('')}</div><p class="sum" aria-hidden="true"></p>`;
 const row=play.firstChild,st=[...row.querySelectorAll('.gst')],gaps=[...row.querySelectorAll('.slit')],cut=k=>{if(busy||k<1||k>=n)return;busy=true;const r=gaps[k-1].getBoundingClientRect(),ok=k===a||n-k===a;gaps.forEach(g=>g.classList.remove('hint'));
  flash(r.left+r.width/2,r.top+r.height/2,r.height*1.7);fx('wand');row.classList.add('cut');st.forEach((s,i)=>s.classList.add(i<k?'l':'r'));play.lastChild.textContent=`${k} + ${n-k} = ${n}`;
  if(ok)return won(`${k} and ${n-k} make ${n}!`,['gs-yes',num(k),'x-and',num(n-k),'x-make',num(n)]);
  oops(row);ask('gAsk',`That makes ${k} and ${n-k}. Try again!`,[num(k),'x-and',num(n-k),'p-again'],q);later(1700,()=>{row.classList.remove('cut','no');st.forEach(s=>s.classList.remove('l','r'));play.lastChild.textContent='';busy=false;if(miss>1)go.help()})};
 gaps.forEach((g,i)=>g.onclick=()=>cut(i+1));const q=[half?'gs-half':'gs-'+a];
 go={cut,help(){gaps[a-1].classList.add('hint')},key:e=>/^[1-9]$/.test(e.key)&&cut(+e.key),
  // a drag that crosses the row cuts at the nearest space between two stars
  move(x0,y0,x,y){const r=row.getBoundingClientRect(),m=r.top+r.height/2;if((y0-m)*(y-m)>0||y0===y||x<r.left||x>r.right)return;cut(Math.max(1,Math.min(n-1,Math.round((x-r.left)/r.width*n))))}};
 tell(half?`Slice the ${n} stars into two equal parts!`:`Slice off ${a} ${a>1?'stars':'star'}!`,q)}

// ---- Zoey: three throws spell a word
const kunai='<svg viewBox="0 0 90 30"><path d="M88 15L52 2L38 15L52 28Z" fill="#dfe6ee" stroke="#fff" stroke-width="3"/><path d="M84 15H40" stroke="#18a14a" stroke-width="4"/><rect x="16" y="10" width="24" height="10" rx="4" fill="#18803c" stroke="#fff" stroke-width="2"/><circle cx="9" cy="15" r="6" fill="none" stroke="#f0b428" stroke-width="4"/></svg>';
function toss(t){const w=draw('guard',['cat','dog','sun','pig','fox','van','jam','hat','egg','bee']),x=shuffle([...letters].filter(l=>!w.includes(l))).slice(0,2+t);let pos=0;
 play.innerHTML=`<div class="word"><img src="${A(art[w]||w)}" alt=""><div class="slots">${[...w].map(()=>'<i class="q"></i>').join('')}</div></div><div class="sky">${shuffle([...w,...x]).map((l,i)=>`<button class="sb" data-l="${l}" style="--d:${-i*.7}s;--y:${i%2?16:-8}px" aria-label="Letter ${l}">${star(l)}</button>`).join('')}</div>`;
 const all=[...play.querySelectorAll('.sb')],slots=play.querySelectorAll('.slots i'),aim=()=>all.find(b=>b.dataset.l===w[pos]&&!b.disabled);
 const hit=b=>{if(busy||b.disabled)return;busy=true;const ok=b.dataset.l===w[pos],h=hero.getBoundingClientRect(),r=b.getBoundingClientRect(),R=arena.getBoundingClientRect(),x0=h.left+h.width*.7-R.left,y0=h.top+h.height*.35-R.top,x1=r.left+r.width/2-R.left,y1=r.top+r.height/2-R.top,k=document.createElement('div'),an=Math.atan2(y1-y0,x1-x0);
  k.className='kunai';k.innerHTML=kunai;arena.append(k);fx('hop');const at=(x,y,a)=>({transform:`translate(${x}px,${y}px) translate(-50%,-50%) rotate(${a}rad)`});
  k.animate([at(x0,y0,an),at(x1,y1,an)],{duration:save.calm?1:300,easing:'ease-in',fill:'forwards'}).finished.then(()=>{if(!k.isConnected)return;
   if(!ok){oops(b);say('l-'+b.dataset.l,'p-again');busy=false;if(miss>1)go.help();k.animate([at(x1,y1,an),{...at(x1-70,y1+150,an-5),opacity:0}],{duration:save.calm?1:420,fill:'forwards'}).finished.then(()=>k.remove());return}
   k.remove();mark(x1+R.left,y1+R.top,1);b.disabled=true;b.classList.remove('hint');b.classList.add('hit');slots[pos].textContent=w[pos];slots[pos].classList.add('ok');pos++;busy=false;if(pos===w.length)won(`Bullseye! You spelled ${w}.`,['gz-yes']);else{fx('pick');say('l-'+b.dataset.l)}})};
 all.forEach(b=>b.onclick=()=>hit(b));go={help(){aim()?.classList.add('hint')},key(e){const l=e.key.toLowerCase();if(!/^[a-z]$/.test(l))return;const b=l===w[pos]?aim():all.find(b=>b.dataset.l===l&&!b.disabled);b&&hit(b)}};
 tell(`Three throws! Spell ${w}.`,['gz-'+w])}

// ---- Mira: sweep up every star that fits the rule
const nums=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i),rules={
big:['Sweep up every number bigger than 5!',()=>[nums(6,10),nums(0,5)]],
vowels:['Sweep up all the vowels: A, E, I, O, U!',()=>[[...'aeiou'],[...'bcdfghjklmnpqrstvwxz']]],
even:['Sweep up all the even numbers!',()=>[nums(1,10).map(x=>x*2),nums(0,9).map(x=>x*2+1)]],
fives:['Sweep up the numbers we count by fives!',()=>[nums(1,10).map(x=>x*5),nums(6,49).filter(x=>x%5)]]};
function sweep(t){const id=draw('guardrule'+t,[['big','vowels'],['vowels','even'],['even','fives']][t]),[text,make]=rules[id],[yes,no]=make(),good=shuffle(yes).slice(0,4),all=shuffle([...good.map(v=>[v,1]),...shuffle(no).slice(0,4).map(v=>[v,0])]);let left=4;
 play.innerHTML=`<div class="sky eight">${all.map(([v,ok],i)=>`<button class="sb" data-ok="${ok||''}" style="--d:${-i*.6}s;--y:${[10,-10,-6,12][i%4]}px" aria-label="${v}">${star(v)}</button>`).join('')}</div>`;
 const box=[...play.querySelectorAll('.sb')],q=['gm-'+id],hit=b=>{if(busy||b.disabled||b.dataset.off)return;
  if(!b.dataset.ok){b.dataset.off=1;setTimeout(()=>delete b.dataset.off,900);oops(b);say('p-again');if(miss>1)go.help();return}
  b.disabled=true;b.classList.remove('hint');b.classList.add('hit');fx('pick');if(!--left)won('What a sweep! You got them all.',['gm-yes'])};
 box.forEach(b=>b.onclick=()=>hit(b));go={help(){box.find(b=>b.dataset.ok&&!b.disabled)?.classList.add('hint')},move(x0,y0,x,y){const n=Math.max(1,Math.ceil(Math.hypot(x-x0,y-y0)/14));for(let i=0;i<=n;i++){const b=document.elementFromPoint(x0+(x-x0)*i/n,y0+(y-y0)*i/n)?.closest('.sb');if(b&&!busy)hit(b)}}};
 tell(text,q)}

// ---- pointer, keyboard, help
let last=null;arena.onpointerdown=e=>{if(busy||e.target.closest('#hero')||e.button)return;last=[e.clientX,e.clientY];mark(...last,1)};
arena.onpointermove=e=>{if(!last)return;const p=[e.clientX,e.clientY];if(Math.hypot(p[0]-last[0],p[1]-last[1])<6)return;mark(...p);if(!busy)go.move?.(...last,...p);last=p};
addEventListener('pointerup',()=>last=null);addEventListener('pointercancel',()=>last=null);
addEventListener('keydown',e=>{if($('guard').hidden||busy||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;go.key?.(e)});
hero.onclick=()=>{if(busy||!go.help)return;fx('tap');go.help();say(`bd-${who}-yes`)};
return{open(){round=0;busy=true;who='rumi';show('guard');sheet('guard');sheet('big');$('guard').classList.remove('over');$('guard').style.setProperty('--dark',.55);dots=[];arena.querySelectorAll('.kunai').forEach(k=>k.remove());marks();
 $('moon').innerHTML=`<img src="${A('r-moon')}" alt="The moon">`+Array.from({length:6},(_,i)=>`<i class="grump g${i}">${cloud}</i>`).join('');$('moon').style.setProperty('--lit',0);for(const w of['rumi','zoey','mira'])new Image().src=A(`bd-${w}-lunge`);
 // the three of them set the scene; a tap skips ahead
 hero.className='away';play.className='trio';play.innerHTML=['zoey','rumi','mira'].map(w=>`<img src="${A(`bd-${w}-guard`)}" alt="">`).join('');$('gHost').src=A('n-cloud');ask('gAsk','Grumpy clouds are hiding the moon! Guardians, light up the sky!',['gd-intro']);
 let on=false;const start=()=>{if(on)return;on=true;play.onclick=null;next()};play.onclick=start;later(5600,start)}}};
