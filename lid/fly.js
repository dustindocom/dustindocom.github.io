// Buttercup's Cloud Hop: flap through the gaps between towers and ribbons, counting stars out loud.
window.makeFly=api=>{
const $=i=>document.getElementById(i),{A,say,fx,save,store}=api,cv=$('sky'),c=cv.getContext('2d'),still=matchMedia('(prefers-reduced-motion:reduce)');
const im=n=>{const i=new Image;i.src=A(n);return i},bg=im('bg-city'),cat=[im('kit1'),im('kit2')],star=im('r-star');
// speed: seconds for the scenery to cross one screen width. The slider runs 0 to 100, from 10 s to 1 s, in even-feeling steps
const secs=()=>10**(1-$('speed').value/100);
const G=1.45,FLAP=-.5,GAP=.43,X=.27,R=.04; // heights are fractions of the screen height
const paint=[['#f7a6bb','#d9497a'],['#fff1d6','#3a6cc0'],['#ffd97a','#e8742c'],['#b9a5ea','#7b4aa8']];
let W=0,H=0,dpr=1,g=null,raf=0;
const size=()=>{dpr=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr};
const label=()=>{const s=secs(),t=s>=9.95?'10':s<1.05?'1':s.toFixed(1);$('speedText').textContent=`1 screen every ${t} ${t==='1'?'second':'seconds'}`;$('speed').setAttribute('aria-valuetext',$('speedText').textContent)};
const gateW=()=>Math.min(W*.17,H*.17);
const hearts=()=>{$('hearts').innerHTML=[0,1,2].map(i=>`<img src="${A('b-heart')}" alt="" class="${i<g.hearts?'':'off'}">`).join('');$('flown').textContent=g.count};
function ready(){stop();document.activeElement?.blur();size();g={y:.45,v:0,hearts:3,count:0,gates:[],scroll:0,safe:0,wing:0,tilt:0,on:false,over:false,last:.5,made:0};hearts();$('flyEnd').hidden=true;$('flyGo').hidden=false;say('f-how');let p=0;const loop=t=>{const dt=Math.min(.034,(t-p)/1000||0);p=t;tick(dt);if(g)raf=requestAnimationFrame(loop)};raf=requestAnimationFrame(loop)}
const stop=()=>{cancelAnimationFrame(raf);g=null};
function flap(){if(!g||g.over)return;if(!g.on){g.on=true;$('flyGo').hidden=true;api.hush()}g.v=FLAP;g.wing=1;fx('pick')}
function addGate(x){const t=(g.gates.length?x-g.gates.at(-1).x:W)/(W/secs()),reach=Math.min(.3,.17*t),lo=.09+GAP/2,hi=.9-GAP/2;
 const y=Math.max(lo,Math.min(hi,g.last+(Math.random()*2-1)*reach));g.last=y;g.gates.push({x,y,n:++g.made,c:paint[g.made%4]})}
function bump(){if(g.safe>0)return;g.hearts--;g.safe=1.8;hearts();fx('drop');if(g.hearts<=0){g.over=true;g.v=-.4;setTimeout(end,900)}else say('f-oops')}
function tick(dt){const v=W/secs();
 if(!g.on){g.y=.45+Math.sin(performance.now()/420)*.018;g.scroll+=v*dt*.5}
 else{g.v+=G*dt;g.y+=g.v*dt;if(g.y<R+.01){g.y=R+.01;g.v=Math.max(0,g.v)}if(g.y>.95-R){g.y=.95-R;g.v=g.over?0:-.25}
  if(!g.over){g.scroll+=v*dt;g.safe=Math.max(0,g.safe-dt);
   for(const q of g.gates)q.x-=v*dt;g.gates=g.gates.filter(q=>q.x>-gateW()*2);
   // faster scenery gets wider spacing, so there is always at least 1.5 seconds between gates
   const space=Math.max(W*.5,gateW()*3.2,v*1.5),far=g.gates.at(-1)?.x??-1e9;if(far<W+gateW()-space)addGate(Math.max(W+gateW(),far+space));
   const px=W*X,r=R*H,w=gateW()/2;for(const q of g.gates){const dx=Math.max(0,Math.abs(px-q.x)-w),top=(q.y-GAP/2)*H,bot=(q.y+GAP/2)*H,py=g.y*H;
    if(dx<r){const k=Math.sqrt(r*r-dx*dx);if(py-k<top||py+k>bot)bump()}
    if(!q.got&&q.x<px){q.got=1;q.at=0;g.count++;hearts();fx('sticker');if(g.count<=20&&g.hearts>0&&g.safe<1)say(api.num(g.count))}if(q.got)q.at+=dt}}}
 g.wing=Math.max(0,g.wing-dt*3.4);const want=Math.max(-.38,Math.min(.45,g.v*.6));g.tilt+=(want-g.tilt)*Math.min(1,dt*9);draw()}
const round=(x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r)};
const stitch=(col)=>{c.setLineDash([9,7]);c.lineWidth=3;c.strokeStyle=col;c.stroke();c.setLineDash([])};
function draw(){c.setTransform(dpr,0,0,dpr,0,0);
 if(bg.naturalWidth){const h=Math.max(H,W*.56),w=h*4/3,o=still.matches?0:g.scroll*.22;for(let i=Math.floor(o/w);i*w-o<W;i++){const x=i*w-o;c.save();if(i%2){c.translate(x+w,0);c.scale(-1,1)}else c.translate(x,0);c.drawImage(bg,0,H-h,w+1,h);c.restore()}c.fillStyle='#ffffff38';c.fillRect(0,0,W,H)}
 const w=gateW(),l=-w/2,B=Math.max(5,H*.009);
 for(const q of g.gates){const top=(q.y-GAP/2)*H,bot=(q.y+GAP/2)*H;c.save();c.translate(q.x,0);
  // hanging ribbon with a scalloped end
  const s=w/6;c.beginPath();c.moveTo(l,-20);c.lineTo(l,top-s);for(let i=0;i<3;i++)c.arc(l+s*(2*i+1),top-s,s,Math.PI,0,true);c.lineTo(-l,-20);c.closePath();c.lineJoin='round';c.lineWidth=B*2;c.strokeStyle='#fff';c.stroke();c.fillStyle=q.c[1];c.fill();
  c.save();c.clip();c.fillStyle='#ffffff40';for(let y=top-s*2-w*.5;y>-w;y-=w*.8)c.fillRect(l,y,w,w*.3);c.restore();c.beginPath();for(const k of[-1,1]){c.moveTo(k*(w/2-9),0);c.lineTo(k*(w/2-9),top-s)}stitch('#ffffffcc');
  // tower with a flat felt roof and lit windows
  const rf=w*.34;round(l+w*.07,bot+rf*.7,w*.86,H-bot+40,8);c.lineWidth=B*2;c.strokeStyle='#fff';c.stroke();c.fillStyle=q.c[0];c.fill();c.beginPath();c.moveTo(l+w*.2,bot);c.lineTo(-l-w*.2,bot);c.lineTo(-l,bot+rf);c.lineTo(l,bot+rf);c.closePath();c.stroke();c.fillStyle=q.c[1];c.fill();c.beginPath();c.moveTo(l+10,bot+rf-8);c.lineTo(-l-10,bot+rf-8);stitch('#ffffffcc');
  c.fillStyle='#fff3b0';for(let y=bot+rf+w*.32;y<H+w*.2;y+=w*.62)for(const k of[-.2,.2]){c.beginPath();c.arc(k*w,y,w*.1,0,7);c.fill()}
  const z=H*.13*(q.got?1+q.at*2:1),a=q.got?Math.max(0,1-q.at*2):1;if(a&&star.naturalWidth){c.globalAlpha=a;c.drawImage(star,-z/2,q.y*H-z*.45,z,z*.9);c.font=`700 ${z*.42}px Andika,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.lineWidth=z*.12;c.strokeStyle='#fff';c.lineJoin='round';const ny=q.y*H+z*.02;c.strokeText(q.n,0,ny);c.fillStyle='#43204f';c.fillText(q.n,0,ny);c.globalAlpha=1}
  c.restore()}
 const x=W*X,y=g.y*H,z=H*.17;c.save();c.translate(x,y);
 if(g.on&&!still.matches)['#ee5a5a','#f8d046','#6cc07a','#4fa8e0','#a072d6'].forEach((k,i)=>{c.beginPath();for(let j=0;j<=10;j++)c.lineTo(-z*.35-j*z*.11,(i-2)*z*.055-g.v*j*H*.012+Math.sin(j*.7+g.scroll/60)*3);c.lineWidth=z*.058;c.strokeStyle=k;c.globalAlpha=.75;c.stroke()});c.globalAlpha=1;
 c.rotate(g.tilt);if(g.safe>0&&!g.over)c.globalAlpha=.55+.35*Math.sin(g.safe*22);
 const wing=(-.95+Math.sin(g.wing*Math.PI)*1.5);const drawWing=(ox,k)=>{c.save();c.translate(ox,-z*.06);c.rotate(wing*k);c.beginPath();c.ellipse(-z*.02,-z*.27,z*.14,z*.28,-.25,0,7);c.fillStyle='#fff';c.fill();c.lineWidth=3;c.strokeStyle='#9cc4ee';c.setLineDash([6,5]);c.stroke();c.setLineDash([]);c.restore()};
 drawWing(-z*.02,.8);const k=cat[g.wing>.3?1:0];if(k.naturalWidth){const kw=z*k.naturalWidth/k.naturalHeight;c.drawImage(k,-kw/2,-z*.56,kw,z)}drawWing(-z*.16,1);c.restore()}
function end(){if(!g||!g.over)return;const n=g.count,old=save.fly||0,best=n>old;save.fly=Math.max(n,old);const first=!save.done.fly&&n>0,prize=first?api.award('fly'):(store(),'');$('flyText').textContent=`You flew past ${n} ${n===1?'star':'stars'}. ${best?'Your best flight yet!':`Best flight: ${save.fly}.`}`;$('flyNew').hidden=!prize;if(prize)$('flyPrize').src=A('r-'+prize);$('flyEnd').hidden=false;fx('finish');if(n)api.petals();say('f-end',best&&old?'f-best':'p-great',...prize?['p-sticker']:[])}
$('speed').value=save.speed??35;label();$('speed').oninput=()=>{save.speed=+$('speed').value;label()};$('speed').onchange=()=>{store();$('speed').blur()};
cv.onpointerdown=e=>{e.preventDefault();api.wake();flap()};$('flyGo').onpointerdown=e=>{e.preventDefault();api.wake();flap()};$('flyAgain').onclick=ready;$('flyMap').onclick=api.map;
addEventListener('keydown',e=>{if($('fly').hidden||!g)return;if(e.target.closest?.('button')&&(e.code==='Space'||e.code==='Enter'))return;
 if(e.code==='Space'||e.code==='ArrowUp'){e.preventDefault();if(!e.repeat)flap()}else if((e.code==='ArrowLeft'||e.code==='ArrowRight')&&e.target!==$('speed')){e.preventDefault();$('speed').value=+$('speed').value+(e.code==='ArrowRight'?5:-5);$('speed').oninput();store()}});
$('fly').addEventListener('wheel',e=>{e.preventDefault();$('speed').value=+$('speed').value-Math.sign(e.deltaY)*4;$('speed').oninput();store()},{passive:false});
addEventListener('resize',()=>g&&size());
return{open:ready,stop,state:()=>g&&{...g,W,H,X,GAP,secs:secs()},flap}};
