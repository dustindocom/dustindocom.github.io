// Sunnybell Stage: a music game. Button caps ride ribbons down to the arcade buttons, in time with the song's own melody.
window.makeStage=api=>{
const $=i=>document.getElementById(i),{A,say,fx,save,store}=api;
const songs=[['twinkle','Twinkle, Twinkle','Lullaby','r-moon'],['lullaby','Buttercup’s Lullaby','Lullaby','r-buttercup'],['parade','Sunny Day Parade','Pop','r-sun'],['sparkle','Sparkle Heart','Pop','r-star'],['neon','Neon Kitty','Electronic','r-crown'],['rocket','Rainbow Rocket','Electronic','r-rainbow']];
const diffs={1:'Space bar',2:'Two keys',4:'Four keys'};
const keysets={home:{name:'Home keys',2:['KeyF','KeyJ'],4:['KeyD','KeyF','KeyJ','KeyK']},small:{name:'Small hands',2:['KeyV','KeyN'],4:['KeyC','KeyV','KeyN','KeyM']}};
const lanes={1:[0],2:[1,2],4:[0,1,2,3]},colors=['red','yellow','green','blue'],tints=['#ea4a4f','#ffcb2e','#43ab5c','#3a9be8'];
const fall={1:2.6,2:2.3,4:2},good={1:.26,2:.22,4:.18};
const img=colors.map(p=>{const i=new Image;i.src=A(`k-${p}-cap`);return i});
save.stars??={};let song='twinkle',lv=1,data,run=null,seq=0;let set=save.keys==='small'?'small':'home';
const cv=$('ribbons'),c=cv.getContext('2d'),label=k=>k==='Space'?'Space':k.slice(3);
const stars=n=>'<i></i>'.repeat(3).replace(/<i>/g,()=>n-->0?'<i class="on">':'<i>');
const panel=p=>{for(const i of['songList','play10','score'])$(i).hidden=i!==p};

function menu(hello){stop();set=save.keys==='small'?'small':'home';panel('songList');
 $('songs').innerHTML=songs.map(([id,n,k,ic])=>`<div class="song"><img src="${A(ic)}" alt=""><div><b>${n}</b><span>${k}</span></div><div class="lv">${[1,2,4].map(d=>`<button data-s="${id}" data-d="${d}" aria-label="${n}, ${diffs[d]}, ${save.stars[id+d]||0} of 3 stars">${diffs[d]}<span class="mini">${lanes[d].map(l=>`<img src="${A(`k-${colors[l]}-up`)}" alt="">`).join('')}</span><em>${stars(save.stars[id+d]||0)}</em></button>`).join('')}</div></div>`).join('');
 for(const b of $('songs').querySelectorAll('button'))b.onclick=()=>play(b.dataset.s,+b.dataset.d);
 for(const b of $('keyset').querySelectorAll('button')){b.setAttribute('aria-pressed',b.dataset.k===set);b.onclick=()=>{set=b.dataset.k;save.keys=set;store();fx('tap');menu()}}
 if(hello)say('g-pick')}

async function play(id,d){stop();api.wake();song=id;lv=d;const me=++seq,ac=api.ac();panel('play10');api.quiet(true);
 const codes=d===1?['Space']:keysets[set][d];$('pads').innerHTML=lanes[d].map((l,i)=>`<button class="pad" data-i="${i}" style="--up:url(art/k-${colors[l]}-up.webp);--dn:url(art/k-${colors[l]}-down.webp)" aria-label="Button ${i+1}, key ${label(codes[i])}"><kbd>${label(codes[i])}</kbd></button>`).join('');
 for(const b of $('pads').children){b.onpointerdown=e=>{e.preventDefault();hit(+b.dataset.i,1)};b.onpointerup=b.onpointerleave=b.onpointercancel=()=>b.classList.remove('down')}
 $('cheer').textContent='Get ready!';$('combo').textContent='';$('meter').style.width='0';size();
 const touch=matchMedia('(pointer:coarse)').matches;
 if(!ac){menu();return}
 const wait=say(save.stars[id+d]?'g-go':touch?'g-touch':d===1?'g-one':'g-many');
 let buf;try{[data,buf]=await Promise.all([data||api.get('songs/songs.json'),api.get(`songs/${id}.mp3`),wait])}catch{if(me===seq){$('cheer').textContent='That song did not load. Try again!'}return}
 if(me!==seq)return;
 const g=ac.createGain();g.gain.value=.75*api.loud('music');g.connect(ac.destination);const s=ac.createBufferSource();s.buffer=buf;s.connect(g);const t0=Math.max(ac.currentTime+(save.stars[id+d]?1.4:3.6),api.ends()+.3);s.start(t0);
 run={s,g,t0,d,codes,L:data[id],notes:data[id].charts[d].map(([t,lane,p])=>({t,lane,p})),hits:0,great:0,combo:0,best:0,flash:[],beat:-1,paused:false};
 requestAnimationFrame(draw)}

const now=()=>{const ac=api.ac();return ac.currentTime-run.t0-(ac.outputLatency||0)};
function stop(){seq++;if(run){try{run.s.stop()}catch{}run.g.disconnect();if(run.paused)api.ac().resume();run=null}$('paused').hidden=true;api.quiet(false);api.hush()}
function pause(on){if(!run||run.paused===on)return;run.paused=on;$('paused').hidden=!on;on?api.ac().suspend():api.ac().resume()}
const cheer=(t,k)=>{const e=$('cheer');e.textContent=t;e.className='';void e.offsetWidth;e.className='pop '+k};
function hit(i,held){if(!run||run.paused)return;const t=now(),b=$('pads').children[i];b?.classList.add('down');if(!held)setTimeout(()=>b?.classList.remove('down'),110);
 let n=null;for(const x of run.notes)if(!x.done&&x.lane===i&&Math.abs(x.t-t)<=good[run.d]&&(!n||Math.abs(x.t-t)<Math.abs(n.t-t)))n=x;if(!n)return;
 const off=Math.abs(n.t-t),top=off<good[run.d]*.45;n.done=1;run.hits++;if(top)run.great++;run.combo++;run.best=Math.max(run.best,run.combo);run.flash.push({i,at:t,top});api.ding(n.p);
 cheer(top?'Perfect!':'Good!',top?'top':'ok');$('combo').textContent=run.combo>3?run.combo+' in a row!':'';$('meter').style.width=run.hits/run.notes.length*100+'%'}

let W=0,H=0,ringY=0,R=0,dpr=1;
function size(){const r=$('board').getBoundingClientRect();dpr=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;const p=$('pads').children[0]?.getBoundingClientRect();if(p){ringY=p.top+p.height/2-r.top;R=p.height/2}}
const laneX=i=>{const b=$('pads').children[i];return b.offsetLeft+b.offsetWidth/2+$('pads').offsetLeft};
function draw(){if(!run)return;const t=now(),d=run.d,F=fall[d];c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H);
 const beat=Math.floor(t*run.L.bpm/60);if(beat!==run.beat){run.beat=beat;$('band').classList.toggle('b',beat%2===0)}
 lanes[d].forEach((l,i)=>{const x=laneX(i),w=R*1.1,wob=y=>Math.sin(y/90+t*1.4+i)*4*(1-y/ringY);c.beginPath();for(let y=0;y<=ringY;y+=12)c.lineTo(x-w/2+wob(y),y);for(let y=ringY;y>=0;y-=12)c.lineTo(x+w/2+wob(y),y);c.closePath();c.fillStyle=tints[l]+'99';c.fill();
  c.setLineDash([9,7]);c.lineWidth=3;c.strokeStyle='#ffffffd0';for(const s of[-1,1]){c.beginPath();for(let y=0;y<=ringY;y+=12)c.lineTo(x+s*(w/2-7)+wob(y),y);c.stroke()}c.setLineDash([])});
 for(const n of run.notes){if(n.done===1)continue;const k=1-(n.t-t)/F;if(k<0)break;if(!n.done&&t-n.t>good[d]){n.done=2;run.combo=0;$('combo').textContent=''}if(k>1.3)continue;
  const y=k*ringY,x=laneX(n.lane),im=img[lanes[d][n.lane]],z=R*1.5*(.72+.28*Math.min(1,k));c.globalAlpha=n.done?Math.max(0,.6-(k-1)*3):Math.min(1,k*6);if(im.complete&&im.naturalWidth){const q=z/Math.max(im.naturalWidth,im.naturalHeight);c.drawImage(im,x-im.naturalWidth*q/2,y-im.naturalHeight*q/2,im.naturalWidth*q,im.naturalHeight*q)}}
 c.globalAlpha=1;run.flash=run.flash.filter(f=>t-f.at<.45);for(const f of run.flash){const k=(t-f.at)/.45,x=laneX(f.i);c.globalAlpha=1-k;c.fillStyle=f.top?'#ffc400':'#fff';for(let a=0;a<8;a++){const q=a*Math.PI/4;c.beginPath();c.arc(x+Math.cos(q)*R*(.8+k*1.1),ringY+Math.sin(q)*R*(.8+k*1.1),R*.17*(1-k*.6),0,7);c.fill()}}c.globalAlpha=1;
 if(t>run.L.length-1.2)return end();requestAnimationFrame(draw)}

function end(){const r=run,p=r.hits/r.notes.length,n=p>=.85?3:p>=.55?2:1,key=song+r.d;stop();const won=p>=.25;save.stars[key]=Math.max(n,save.stars[key]||0);const prize=won?api.award('stage'):(store(),'');
 panel('score');$('bigStars').innerHTML=stars(n);$('sText').textContent=`${r.hits} of ${r.notes.length} notes caught. Best run: ${r.best} in a row.`;$('sNew').hidden=!prize;if(prize){$('sPrize').src=api.pic(prize);$('sPrize').alt='New sticker: '+api.plain(prize)}
 fx('finish');api.petals();say('g-'+n,...prize?['p-sticker']:[])}

addEventListener('keydown',e=>{if($('stage10').hidden||$('play10').hidden)return;if(e.code==='Escape'){e.preventDefault();return run?pause(!run.paused):0}
 const all=lv===1?[['Space']]:[keysets.home[lv],keysets.small[lv]];for(const a of all){const i=a.indexOf(e.code);if(i>=0){e.preventDefault();if(!e.repeat)hit(i,1);return}}});
// a button stays pressed for as long as its key is held
addEventListener('keyup',e=>{const i=lv===1?(e.code==='Space'?0:-1):Math.max(keysets.home[lv].indexOf(e.code),keysets.small[lv].indexOf(e.code));$('pads').children[i]?.classList.remove('down')});
addEventListener('resize',()=>run&&size());document.addEventListener('visibilitychange',()=>document.hidden&&pause(true));
$('board').onpointerdown=e=>{if(lv===1&&!e.target.closest('button'))hit(0)};
$('pauseBtn').onclick=()=>pause(true);$('goOn').onclick=()=>pause(false);$('quitSong').onclick=()=>menu();$('sAgain').onclick=()=>play(song,lv);$('sSongs').onclick=()=>menu();
$('sNext').onclick=()=>{const i=songs.findIndex(s=>s[0]===song);play(songs[(i+1)%songs.length][0],lv)};
return{menu,stop,state:()=>run&&{t:now(),notes:run.notes,codes:run.codes,hits:run.hits}}};
