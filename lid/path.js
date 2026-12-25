// The map: one big picture for each grade, always shown whole, with the levels as numbered stops on a dotted path.
// The path runs clockwise. It starts and ends at the bottom, and small arrows point the way.
window.makePath=({A,levels,save,pic,open})=>{
const map=document.getElementById('map'),box=document.getElementById('land'),bar=document.getElementById('now');let order=[],grade=0;
// for each grade: the wide picture, the tall one for phones, and their shapes (width over height).
// `at` puts the stops on places in the picture, in percent. Without it they go around an even loop.
const ring=[[50,66],[33.5,67.5],[17,64],[15.5,33],[37.5,35],[61.5,35],[84,33],[83,64],[66.5,67.5]],
 maps=[{wide:['map-isles',1587/991,ring],tall:['map-isles-tall',941/1672]},{wide:['sc-pond',1672/941],tall:['map-land-tall',941/1672]},{wide:['sc-rail',1672/941],tall:['map-isles-tall',941/1672]},{wide:['sc-night',1672/941],tall:['bg-fly',941/1202]}];
// n even steps around a rounded loop, clockwise from the bottom
const loop=(n,cx,cy,rx,ry)=>{const pw=v=>Math.sign(v)*Math.abs(v)**.62,P=[],N=720;let len=0;for(let i=0;i<=N;i++){const a=i/N*Math.PI*2,p=[cx-rx*pw(Math.sin(a)),cy+ry*pw(Math.cos(a))];if(i)len+=Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1]);p[2]=len;P.push(p)}
 return{step:len/n,at:Array.from({length:n},(_,i)=>P.find(p=>p[2]>=len*(i+.5)/n))}};
function draw(){const W=map.clientWidth,H=map.clientHeight;if(!W||!H||!order.length)return;const n=order.length,now=order.find(k=>!save.done[k]),m=maps[grade]||maps[0],[art,shape,spots]=W/H<.9?m.tall:m.wide;
 // the readout names the next level, or the one being pointed at
 const next=now||order[0],tell=k=>{const l=levels[k];bar.dataset.at=k;bar.innerHTML=`<img src="${A(l.icon)}" alt=""><span><b>${k===now?'Next: ':''}${order.indexOf(k)+1}. ${l.name}</b><small>${l.kind}${save.done[k]?', finished':''}</small></span><img src="${A('b-play')}" alt="Play">`};
 bar.onclick=()=>open(bar.dataset.at);tell(next);
 // the whole picture fits on the screen, and a soft blur of it fills any space left over
 const w=Math.min(W,H*shape),h=w/shape,x0=(W-w)/2,y0=(H-h)/2;map.style.setProperty('--map',`url(${A(art)})`);box.style.cssText=`left:${x0}px;top:${y0}px;width:${w}px;height:${h}px`;
 // the stops keep clear of the buttons above and below
 const M=map.getBoundingClientRect(),up=Math.max(...['#gear','.mbar'].map(q=>document.querySelector(q).getBoundingClientRect().bottom))-M.top-y0,low=Math.min(document.getElementById('grades').getBoundingClientRect().top,bar.getBoundingClientRect().top)-M.top-y0;
 const small=Math.min(W,H)<520,lab=small?38:30,top=up+(small?8:2),end=low-6,wide=Math.min(W-12,w*1.25);let d,at,lw;
 if(spots&&n===spots.length&&!small){d=Math.min(w*.1,(end-top)*.23,136);lw=w*.158;const dy=Math.min(0,end-lab-d/2-.675*h);at=spots.map(([x,y])=>[x/100*w,Math.max(top+d/2,y/100*h+(y>50?dy:0))])}
 else{d=Math.min(130,(end-top)*(W>H?.24:.15),w*.21);for(let i=0;i<5;i++){lw=Math.min(small?170:W>1600?230:190,W>H?wide*.17:w*.33);const e=Math.max(d,lw)/2+4,l=loop(n,w/2,(top+d/2+end-lab-d/2)/2,wide/2-e,(end-lab-top-d)/2);at=l.at;lw=Math.min(lw,l.step-6);d=Math.min(d,l.step*(W>H?.62:small?n>9?.46:.52:.6))}}
 at=at.map(p=>[Math.round(p[0]),Math.round(p[1])]);
 // a smooth line through every stop
 const P=i=>at[Math.max(0,Math.min(n-1,i))],lines=at.slice(1).map(([x,y],i)=>{const[a,b]=at[i],s=P(i-1),e=P(i+2),t=.17;return`M${a} ${b}C${a+(x-s[0])*t} ${b+(y-s[1])*t} ${x-(e[0]-a)*t} ${y-(e[1]-b)*t} ${x} ${y}`});
 const gap=Math.max(13,d*.17);
 box.innerHTML=`<svg width="${w}" height="${h}" aria-hidden="true" style="--g:${gap}px;--t:${gap*.55}px">${['road','edge','dot'].map(c=>lines.map((l,i)=>`<path class="${c}${save.done[order[i]]?' been':''}" d="${l}"/>`).join('')).join('')}</svg>`+
 order.map((k,i)=>{const l=levels[k],[x,y]=at[i],won=save.got[k];return`<button class="stop card${save.done[k]?' done':''}${k===now?' now':''}" data-k="${k}" style="left:${x}px;top:${y}px;--d:${d}px;--w:${lw}px" aria-label="Level ${i+1}, ${l.name}, ${l.kind}${save.done[k]?', finished':k===now?', play this one next':''}"><span class="disc"><img src="${A(l.icon)}" alt=""></span><i>${i+1}</i>${won?`<img class="won" src="${pic(won)}" alt="">`:''}${k===now?`<img class="here" src="${A('h-lid-walk')}" alt="">`:''}<b>${l.name}</b></button>`}).join('');
 // an arrow halfway along each piece of the path
 const svg=box.firstChild,s=Math.max(9,d*.13);svg.querySelectorAll('.dot').forEach((p,i)=>{const L=p.getTotalLength(),a=p.getPointAtLength(L*.48),b=p.getPointAtLength(L*.52),g=document.createElementNS('http://www.w3.org/2000/svg','path');g.setAttribute('class','arrow'+(save.done[order[i]]?' been':''));g.setAttribute('d',`M${-s*.8} ${-s}L${s} 0L${-s*.8} ${s}Z`);g.setAttribute('transform',`translate(${(a.x+b.x)/2} ${(a.y+b.y)/2}) rotate(${Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI})`);svg.append(g)});
 
 for(const b of box.querySelectorAll('.stop')){const k=b.dataset.k;b.onclick=()=>open(k);b.onfocus=()=>tell(k);b.onpointerenter=e=>e.pointerType==='mouse'&&tell(k)}}
// redraw whenever the room for the path changes: a resized window, or the readout filling in
let was='';const see=new ResizeObserver(()=>{const z=map.clientWidth+'x'+map.clientHeight+'x'+Math.round(bar.getBoundingClientRect().top);if(z!==was){was=z;draw()}});see.observe(map);see.observe(bar);
return{show(o,g){order=o;grade=g;draw()}}};
