// The sticker book. Stickers fill the pages in the order they were won, twelve to a spread, one spot for each level in the game, and the pages turn like paper:
// a turning page is cut into strips that each bend a little, so it curls. Tap a page, drag it, use the arrows or the arrow keys.
window.makeBook=({A,fx,save,store,pic,plain,slots})=>{
const $=i=>document.getElementById(i),N=10,PER=6,album=$('album'),still=matchMedia('(prefers-reduced-motion:reduce)'),calm={get matches(){return still.matches||!!save.calm}};
let spread=0,leaf=null;
const spreads=()=>Math.ceil(slots/(PER*2));
// one page: side 0 is left, 1 is right
const page=(s,side)=>{const a=(s*2+side)*PER;return`<div class="grid">${Array.from({length:PER},(_,i)=>{const p=save.found[a+i];return p?`<span class="${a+i>=(save.seen||0)?'new':''}"><img src="${pic(p)}" alt="${plain(p)}" draggable="false"></span>`:a+i<slots?'<i></i>':''}).join('')}</div>`};
const text=()=>{const n=save.found.length;$('btext').textContent=n>=slots?'You found every sticker!':n?`${n} of ${slots} stickers. Finish a new level to win the next one!`:'Finish any level to win your first sticker!';
 $('pageNo').textContent=`Page ${spread+1} of ${spreads()}`;$('pgL').disabled=spread<1;$('pgR').disabled=spread>=spreads()-1};
const lay=(l,r)=>{$('pageL').innerHTML=page(l,0);$('pageR').innerHTML=page(r,1)};
const draw=()=>{leaf?.el.remove();leaf=null;album.style.setProperty('--lift',0);lay(spread,spread);text()};
// lift the page between spread s and s+1. p runs from 0 (lying on the right) to 1 (lying on the left)
function lift(s,p){const el=document.createElement('div');el.className='leaf';const f=page(s,1),b=page(s+1,0);let at=el;const strips=[];
 for(let i=0;i<N;i++){const d=document.createElement('div');d.className='strip';d.innerHTML=`<div class="face front"><div class="sheet right" style="--i:${i}">${f}</div><u></u></div><div class="face back"><div class="sheet left" style="--i:${N-1-i}">${b}</div><u></u></div>`;at.append(d);at=d;strips.push([d,...d.querySelectorAll(':scope>.face>u')])}
 album.append(el);lay(s,s+1);leaf={el,s,p,strips};bend(p)}
function bend(p){leaf.p=p=Math.max(0,Math.min(1,p));const curl=62*Math.sin(Math.PI*p);let sum=0;
 leaf.strips.forEach(([d,u,v],i)=>{const a=Math.max(-180,Math.min(0,-180*p+curl*(1-2*i/(N-1))));d.style.transform=`${i?`translateX(100%) `:''}rotateY(${(a-sum).toFixed(2)}deg)`;sum=a;const k=Math.sin(-a*Math.PI/180);u.style.opacity=(k*.34).toFixed(3);v.style.opacity=(k*.2).toFixed(3)});
 album.style.setProperty('--lift',Math.sin(Math.PI*p).toFixed(3))}
function settle(to,ms=760){const me=leaf,from=me.p,t0=performance.now(),T=Math.max(160,ms*Math.abs(to-from));me.busy=true;
 const f=t=>{if(leaf!==me)return;const k=Math.min(1,Math.max(0,(t-t0)/T)),e=from===0||from===1?(k<.5?2*k*k:1-(2-2*k)**2/2):1-(1-k)**2;bend(from+(to-from)*e);if(k<1)return requestAnimationFrame(f);spread=me.s+to;draw()};requestAnimationFrame(f)}
function turn(dir){if(leaf||spread+dir<0||spread+dir>=spreads())return;fx('page');if(calm.matches){spread+=dir;return draw()}
 lift(dir>0?spread:spread-1,dir>0?0:1);settle(dir>0?1:0)}
// dragging: the page follows the finger, then falls to whichever side is nearer. A plain tap turns it
let grab=null;
album.onpointerdown=e=>{if(leaf||e.button)return;const r=album.getBoundingClientRect(),dir=e.clientX-r.left>r.width*.505?1:-1;if(spread+dir<0||spread+dir>=spreads())return;grab={x:e.clientX,dir,w:r.width*.8,id:e.pointerId};try{album.setPointerCapture(e.pointerId)}catch{}};
album.onpointermove=e=>{if(!grab||e.pointerId!==grab.id)return;const d=(grab.x-e.clientX)*grab.dir;if(!grab.on){if(d<8||calm.matches)return;grab.on=true;fx('page');lift(grab.dir>0?spread:spread-1,grab.dir>0?0:1)}bend(grab.dir>0?d/grab.w:1-d/grab.w);};
const drop=e=>{if(!grab||e.pointerId!==grab.id)return;const g=grab;grab=null;if(!g.on){if(e.type==='pointerup'&&Math.abs(e.clientX-g.x)<12)turn(g.dir);else if(calm.matches&&(g.x-e.clientX)*g.dir>30)turn(g.dir);return}
 const moved=g.dir>0?leaf.p:1-leaf.p,go=e.type==='pointerup'&&moved>.22;settle(g.dir>0?+go:+!go)};
album.onpointerup=album.onpointercancel=drop;
$('pgL').onclick=()=>turn(-1);$('pgR').onclick=()=>turn(1);
addEventListener('keydown',e=>{if($('book').hidden||!/^Arrow(Left|Right)$/.test(e.key))return;e.preventDefault();turn(e.key==='ArrowRight'?1:-1)});
return{open(){grab=null;const n=save.found.length,last=Math.max(0,Math.ceil(n/(PER*2))-1),fresh=n>(save.seen||0),flip=fresh&&last>0&&(save.seen||0)<=last*PER*2;
 // when the newest sticker starts a new spread, open on the one before and turn to it
 spread=flip?last-1:last;draw();if(flip)setTimeout(()=>!$('book').hidden&&turn(1),700);
 setTimeout(()=>{save.seen=n;store()},50)},
 turn,state:()=>({spread,spreads:spreads(),turning:!!leaf})}};
