// The big buddies: one stands by in every level and helps when tapped, a little at a time.
// To swap the characters, change this list, their pictures (art/bd-<id>-casual, -concert, -hanbok, -face and art/s-g-<id>-...) and their voice lines (bd-<id>-...).
window.BUDDIES=[{id:'rumi',name:'Rumi'},{id:'mira',name:'Mira'},{id:'zoey',name:'Zoey'}];
window.makeBuddies=({A,say,fx,save,store,index})=>{
const all=window.BUDDIES,b=document.createElement('button');b.id='buddy';b.innerHTML='<img class="face" alt=""><img class="body" alt=""><span>Help</span>';let who=all[0],greet=false,help=null;save.met??=[];
const wave=()=>{b.classList.remove('wave');void b.offsetWidth;b.classList.add('wave')};
b.onclick=()=>{const k=help?.();if(!k)return;fx('wand');wave();say(`bd-${who.id}-${k}`)};
return{all,wave,setHelp:f=>{help=f},who:()=>who,
 // called whenever a screen opens: the three take turns through the levels
 place(screen,level){if(save.alone||!['count','sound','quiz'].includes(screen)){greet=false;b.remove();return}who=all[index(level)%all.length];b.setAttribute('aria-label',`Ask ${who.name} for help`);b.children[0].src=A(`bd-${who.id}-face`);b.children[1].src=A(`bd-${who.id}-casual`);b.classList.remove('wave');document.getElementById(screen).append(b);greet=!save.met.includes(who.id)},
 // the first time a buddy appears, they say hello after the question
 hello(){if(!greet)return[];greet=false;save.met.push(who.id);store();return[`bd-${who.id}-hey`,`bd-${who.id}-tap`]}}};
