// Little Blue's Flight: flap through the gaps between towers and vines, counting stars out loud.
window.makeFly=api=>{
const $=i=>document.getElementById(i),{A,say,fx,save,store}=api,cv=$('sky'),c=cv.getContext('2d'),still=matchMedia('(prefers-reduced-motion:reduce)');
const im=n=>{const i=new Image;i.src=A(n);return i},bg=im('bg-fly'),bird=im('bird-fly'),star=im('t-gold-star'),
 air=['cloud','hot-air-balloon','cloud','rainbow','cloud'].map(n=>im('n-'+n)),ground=['oak','flowering-bush','sunflower','pine','fern','toadstools'].map(n=>im('n-'+n));
// speed: seconds for the scenery to cross one screen width. The slider runs 0 to 100, from 10 s to 1 s, in even-feeling steps
const secs=()=>10**(1-$('speed').value/100);
const G=1.45,FLAP=-.5,GAP=.43,X=.27,R=.04; // heights are fractions of the screen height
// obstacles: name, width that can be bumped (art pixels), and the slice of its height that repeats when it must be taller than the picture
const stand=[['blue-tower',96,.44,.635],['red-crayon',84,.39,.775],['mushroom',150,.6,.6],['pink-tower',96,.44,.635],['bamboo',60,.437,.83],['blue-crayon',84,.39,.775]].map(([n,w,a,b])=>({i:im('o-'+n),w,a,b})),hang=[['vine',60],['flowering-vine',84]].map(([n,w])=>({i:im('o-'+n),w}));
const medals=[[35,'trophy'],[20,'summit'],[10,'crown'],[5,'shooting-star'],[0,'star']];
let W=0,H=0,dpr=1,g=null,raf=0;
const size=()=>{dpr=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr};
const label=()=>{const s=secs(),t=s>=9.95?'10':s<1.05?'1':s.toFixed(1);$('speedText').textContent=`1 screen every ${t} ${t==='1'?'second':'seconds'}`;$('speed').setAttribute('aria-valuetext',$('speedText').textContent)};
const art=()=>Math.min(H*.6/426,W*.2/126),gateW=()=>126*art(); // screen pixels per art pixel; a tower is 126 wide and 426 tall
const hearts=()=>{$('hearts').innerHTML=[0,1,2].map(i=>`<img src="${A('t-heart')}" alt="" class="${i<g.hearts?'':'off'}">`).join('');$('flown').textContent=g.count};
function ready(){stop();document.activeElement?.blur();size();g={y:.45,v:0,hearts:3,count:0,gates:[],scroll:0,safe:0,wing:0,tilt:0,on:false,over:false,last:.5,made:0};hearts();$('flyEnd').hidden=true;$('flyGo').hidden=false;say('f-how');let p=0;const loop=t=>{const dt=Math.min(.034,(t-p)/1000||0);p=t;tick(dt);if(g)raf=requestAnimationFrame(loop)};raf=requestAnimationFrame(loop)}
const stop=()=>{cancelAnimationFrame(raf);g=null};
function flap(){if(!g||g.over)return;if(!g.on){g.on=true;$('flyGo').hidden=true;api.hush()}g.v=FLAP;g.wing=1;fx('pick')}
function addGate(x){const t=(g.gates.length?x-g.gates.at(-1).x:W)/(W/secs()),reach=Math.min(.3,.17*t),lo=.09+GAP/2,hi=.9-GAP/2;
 const y=Math.max(lo,Math.min(hi,g.last+(Math.random()*2-1)*reach));g.last=y;g.gates.push({x,y,n:++g.made,low:stand[(g.made-1)%6],top:hang[(g.made-1)%2]})}
function bump(){if(g.safe>0)return;g.hearts--;g.safe=1.8;hearts();fx('drop');if(g.hearts<=0){g.over=true;g.v=-.4;setTimeout(end,900)}else say('f-oops')}
function tick(dt){const v=W/secs();
 if(!g.on){g.y=.45+Math.sin(performance.now()/420)*.018;g.scroll+=v*dt*.5}
 else{g.v+=G*dt;g.y+=g.v*dt;if(g.y<R+.01){g.y=R+.01;g.v=Math.max(0,g.v)}if(g.y>.95-R){g.y=.95-R;g.v=g.over?0:-.25}
  if(!g.over){g.scroll+=v*dt;g.safe=Math.max(0,g.safe-dt);
   for(const q of g.gates)q.x-=v*dt;g.gates=g.gates.filter(q=>q.x>-gateW()*2);
   // faster scenery gets wider spacing, so there is always at least 1.5 seconds between gates
   const space=Math.max(W*.5,gateW()*3.2,v*1.5),far=g.gates.at(-1)?.x??-1e9;if(far<W+gateW()-space)addGate(Math.max(W+gateW(),far+space));
   const px=W*X,r=R*H,k=art();for(const q of g.gates){const dx=o=>Math.max(0,Math.abs(px-q.x)-o.w*k/2),a=dx(q.top),b=dx(q.low),top=(q.y-GAP/2)*H,bot=(q.y+GAP/2)*H,py=g.y*H;
    if(a<r&&py-Math.sqrt(r*r-a*a)<top||b<r&&py+Math.sqrt(r*r-b*b)>bot)bump()
    if(!q.got&&q.x<px){q.got=1;q.at=0;g.count++;hearts();fx('sticker');if(g.count<=20&&g.hearts>0&&g.safe<1)say(api.num(g.count))}if(q.got)q.at+=dt}}}
 g.wing=Math.max(0,g.wing-dt*3.4);const want=Math.max(-.38,Math.min(.45,g.v*.6));g.tilt+=(want-g.tilt)*Math.min(1,dt*9);draw()}
// a standing obstacle with its tip at y, tall enough to reach the ground
function drawLow(o,y,k){const{naturalWidth:w,naturalHeight:h}=o.i;if(!w)return;const need=(H-y)/k,cut=(a,b,at,len=b-a)=>c.drawImage(o.i,0,a,w,b-a,-w/2*k,y+at*k,w*k,len*k+1);
 if(h>=need)return cut(0,h,0);if(o.a===o.b){const a=h*o.a;cut(0,a,0);return cut(a,h,a,need-a)}
 const a=o.a*h,b=o.b*h;cut(0,b,0);let at=b;while(at+h-b<need){cut(a,b,at);at+=b-a}cut(b,h,at)}
// a hanging vine with its tip at y, repeated upward to the top of the screen
function drawTop(o,y,k){const{naturalWidth:w,naturalHeight:h}=o.i;if(!w)return;for(let b=y;b>0;b-=h*k*.93)c.drawImage(o.i,-w/2*k,b-h*k,w*k,h*k)}
// scenery that drifts by at its own speed: pictures, share of the gate speed, spacing, size, height of each one's base
const drift=(list,rate,gap,size,base)=>{const o=(still.matches?0:g.scroll*rate),n=list.length;for(let i=Math.floor(o/gap)-1;i*gap-o<W+gap;i++){const k=(i%n+n)%n,p=list[k],r=(i*7%5+5)%5/5;if(!p.naturalWidth)continue;const h=size*(.8+r*.4)*Math.min(1,p.naturalHeight/p.naturalWidth),w=h*p.naturalWidth/p.naturalHeight;c.drawImage(p,i*gap-o+r*gap*.3,base(r)-h,w,h)}};
function draw(){c.setTransform(dpr,0,0,dpr,0,0);
 if(bg.naturalWidth){const h=Math.max(H,W/3*bg.naturalHeight/bg.naturalWidth),w=h*bg.naturalWidth/bg.naturalHeight,o=still.matches?0:g.scroll*.18;for(let i=Math.floor(o/w);i*w-o<W;i++){const x=i*w-o;c.save();if(i%2){c.translate(x+w,0);c.scale(-1,1)}else c.translate(x,0);c.drawImage(bg,0,H-h,w+1,h);c.restore()}}
 drift(air,.3,Math.max(W*.36,H*.5),H*.19,r=>H*(.22+r*.26));drift(ground,.55,H*.34,H*.17,()=>H*.985);
 const k=art();for(const q of g.gates){c.save();c.translate(q.x,0);drawTop(q.top,(q.y-GAP/2)*H,k);drawLow(q.low,(q.y+GAP/2)*H,k);
  const z=H*.14*(q.got?1+q.at*2:1),a=q.got?Math.max(0,1-q.at*2):1;if(a&&star.naturalWidth){c.globalAlpha=a;c.drawImage(star,-z/2,q.y*H-z*.5,z,z*star.naturalHeight/star.naturalWidth);c.font=`700 ${z*.38}px Andika,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.lineWidth=z*.1;c.strokeStyle='#fff';c.lineJoin='round';const ny=q.y*H+z*.02;c.strokeText(q.n,0,ny);c.fillStyle='#43204f';c.fillText(q.n,0,ny);c.globalAlpha=1}
  c.restore()}
 // the bird: one full wing beat per flap (8 pictures), and a slow beat while waiting to start
 const z=Math.min(H*.235,W*.34),f=!g.on?Math.floor(performance.now()/90)%8:g.wing>0?Math.min(7,Math.floor((1-g.wing)*8)):2;c.save();c.translate(W*X,g.y*H);c.rotate(g.tilt);if(g.safe>0&&!g.over)c.globalAlpha=.55+.35*Math.sin(g.safe*22);
 if(bird.naturalWidth)c.drawImage(bird,f*256,0,256,256,-z*.56,-z*.49,z,z);c.restore()}
function end(){if(!g||!g.over)return;const n=g.count,old=save.fly||0,best=n>old;save.fly=Math.max(n,old);const first=!save.done.fly&&n>0,prize=first?api.award('fly'):(store(),'');$('flyText').textContent=`You flew past ${n} ${n===1?'star':'stars'}. ${best?'Your best flight yet!':`Best flight: ${save.fly}.`}`;const[,m]=medals.find(([a])=>n>=a),next=medals.findLast(([a])=>a>n);$('flyMedal').src=A('x-'+m);if(next)$('flyText').textContent+=` Fly past ${next[0]} for the next badge!`;$('flyNew').hidden=!prize;if(prize)$('flyPrize').src=A('r-'+prize);$('flyEnd').hidden=false;fx('finish');if(n)api.petals();say('f-end',best&&old?'f-best':'p-great',...prize?['p-sticker']:[])}
$('speed').value=save.speed??35;label();$('speed').oninput=()=>{save.speed=+$('speed').value;label()};$('speed').onchange=()=>{store();$('speed').blur()};
cv.onpointerdown=e=>{e.preventDefault();api.wake();flap()};$('flyGo').onpointerdown=e=>{e.preventDefault();api.wake();flap()};$('flyAgain').onclick=ready;$('flyMap').onclick=api.map;
addEventListener('keydown',e=>{if($('fly').hidden||!g)return;if(e.target.closest?.('button')&&(e.code==='Space'||e.code==='Enter'))return;
 if(e.code==='Space'||e.code==='ArrowUp'){e.preventDefault();if(!e.repeat)flap()}else if((e.code==='ArrowLeft'||e.code==='ArrowRight')&&e.target!==$('speed')){e.preventDefault();$('speed').value=+$('speed').value+(e.code==='ArrowRight'?5:-5);$('speed').oninput();store()}});
$('fly').addEventListener('wheel',e=>{e.preventDefault();$('speed').value=+$('speed').value-Math.sign(e.deltaY)*4;$('speed').oninput();store()},{passive:false});
addEventListener('resize',()=>g&&size());
return{open:ready,stop,state:()=>g&&{...g,W,H,X,GAP,secs:secs()},flap}};
