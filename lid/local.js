// Sound when index.html is opened straight from a folder. Browsers don't let a page read files with fetch() there,
// so this plays the same mp3 files through <audio> players instead. On a website it does nothing.
// data.js holds a copy of clips.json and songs.json; run voice/data.py after changing either one.
window.localSound=location.protocol!=='file:'?null:(()=>{
let data;const table=()=>data??=new Promise((ok,no)=>{const s=document.createElement('script');s.src='data.js';s.onload=()=>ok(window.GAME_DATA);s.onerror=no;document.head.append(s)});
const open=f=>{const a=new Audio;a.preload='auto';a.src=f;return a};
const mp3=f=>new Promise((ok,no)=>{const a=open(f);a.onloadedmetadata=()=>ok({file:f,duration:a.duration});a.onerror=no});
// a stand-in for an audio buffer source: starts at a time on the game's clock, follows its volume, and pauses with it
const source=ac=>{let bus,el,t0,at,len,timers=[],watch,over=false;
 const s={loop:false,loopEnd:0,connect(b){bus=b},stop(){over=true;halt();clearInterval(watch);ac.removeEventListener('statechange',turn);if(el){el.removeAttribute('src');el.load();el=null}},
  start(t=0,from=0,length){t0=Math.max(t,ac.currentTime);const lead=Math.min(from,.06);at=from-lead;len=(length??s.buffer.duration-from)+lead; // a player can skip a few hundredths after a jump, so begin in the quiet just before
   el=open(s.buffer.file);el.currentTime=at;ac.addEventListener('statechange',turn);watch=setInterval(follow,60);turn()}};
 const halt=()=>{timers.forEach(clearTimeout);timers=[];el?.pause()};
 const follow=()=>{if(!el)return;el.volume=Math.max(0,Math.min(1,bus.gain.value));if(s.loop){if(el.currentTime>=(s.loopEnd||s.buffer.duration)-.03)el.currentTime=0;if(el.ended)el.play().catch(()=>{})}};
 const turn=()=>{halt();if(over||!el||ac.state!=='running')return;const go=()=>{follow();if(!s.loop){const gone=ac.currentTime-t0;if(gone>=len)return s.stop();if(gone>.15)el.currentTime=at+gone}
   el.play().then(()=>{if(!el||s.loop)return;timers.push(setTimeout(s.stop,(at+len-el.currentTime)*1000))}).catch(()=>{})};
  const wait=(t0-ac.currentTime)*1000;wait>4?timers.push(setTimeout(go,wait)):go()};
 return s};
return{get:f=>f.endsWith('json')?table().then(d=>d[f]):mp3(f),wrap(ac){ac.createBufferSource=()=>source(ac);return ac}}})();
