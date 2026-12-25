// Discovery Days: six science and word games, built from DrD's Discovery pack. The words come first so they are easy to edit;
// every spoken line has a recording made from these lists (voice/lines.py), so re-run the voice script after changing them.
{
const D=window.DISCOVER_WORDS={
// picture, one, many
market:[['strawberry','strawberry','strawberries'],['carrot','carrot','carrots'],['pear','pear','pears'],['tomato','tomato','tomatoes'],['broccoli','head of broccoli','heads of broccoli'],['eggplant','eggplant','eggplants'],['corn','ear of corn','ears of corn'],['pumpkin','pumpkin','pumpkins']],
// animal, home, home picture that could also be right (never offered beside it)
homes:[['bee','hive',''],['bird','nest','tree-hollow'],['squirrel','tree-hollow','nest'],['beaver','lodge','']],
grow:{frog:['frog-eggs','tadpole','froglet','frog'],butterfly:['butterfly-eggs','caterpillar','chrysalis','butterfly']},
// picture, clue, pictures too close to offer beside it
tide:[['crab','I walk sideways and have two claws.'],['mussel','I have two blue shells joined together.'],['sea-star','I have five arms and live in the sea.'],['octopus','I have eight arms and no bones.'],['sea-turtle','I swim with flippers and carry my shell.'],['clownfish','I am orange with white stripes.'],['conch','My shell curls into a spiral.'],['sailboat','Wind fills my sails.']],
rail:[['locomotive','I pull the train.'],['coach','Passengers ride inside me.','caboose'],['freight-wagon','I carry cargo in an open box.'],['caboose','I am a small car that used to ride at the back.','coach'],['whistle','Blow into me to make a high sound.'],['suitcase','Pack your clothes inside me.'],['signal','My colored lights tell trains when to stop.'],['ticket','Show me to prove you paid for a ride.']],
space:[['sun','I am the star that warms Earth.'],['moon','I orbit Earth and have many craters.','satellite mars'],['earth','I am the planet we live on.'],['mars','People call me the red planet.'],['jupiter','I am the biggest planet in our solar system.'],['saturn','See my bright wide rings.'],['satellite','People sent me into space with solar panels.'],['telescope','Look through me to see distant stars.']]};
const the=new Set(['sun','moon']),proper=new Set(['earth','mars','jupiter','saturn']),nm=x=>(proper.has(x)?x[0].toUpperCase()+x.slice(1):x).replace('-',' '),an=x=>proper.has(x)?nm(x):(the.has(x)?'the ':/^[aeiou]/.test(x)?'an ':'a ')+nm(x);
window.discoverName={nm,an};

window.makeDiscovery=({R,rnd,pick,shuffle,draw,im,big,praise})=>{
const p=(x,k='')=>im('d-'+x,k),card=(x,ok)=>({h:p(x)+`<small>${nm(x)}</small>`,l:x,ok,label:nm(x),clip:'dn-'+x});
const riddle=key=>t=>{const q=draw(key,D[key]),[w,clue,near='']=q,o=shuffle(D[key].map(x=>x[0]).filter(x=>x!==w&&!near.split(' ').includes(x))).slice(0,2);
 // first time: read the clue and pick the picture. After that, half the questions show the picture and ask for its word
 const done={yes:`Yes! I am ${an(w)}.`,yesClips:['dy-'+w]};
 if(t>0&&rnd(2))return{text:'What is this called?',clips:[key+'-word'],stage:`<div class="pw">${p(w,'pic')}</div>`,opts:shuffle([w,...o]).map(x=>({h:big(nm(x)),ok:x===w,label:nm(x),clip:'dn-'+x})),cls:'two',...done,yes:`Yes! It is ${an(w)}.`,yesClips:['dn-'+w,praise()]};
 return{text:'Read the clue. What am I?',clips:[key+'-ask'],again:['dc-'+w],stage:`<div class="sign tale">${clue}</div>`,opts:shuffle([w,...o]).map(x=>card(x,x===w)),...done}};
const cyc=k=>k==='frog'?'butterfly':'frog';
return{
market:{g:3,name:'Market Morning',kind:'Counting',icon:'d-pumpkin',scene:'pond',bg:'sc-pond',host:'bee',keys:'basket',make(t){
 const all=shuffle(D.market),n=t<2?2:3,need={};all.slice(0,n).forEach((x,i)=>need[x[0]]=t<1?R(1,4):R(t<2?2:1,5));
 const row=all.slice(0,n).map(x=>({x,c:need[x[0]]})),w=(x,c)=>`${c} ${x[c>1?2:1]}`,sum=row.reduce((a,b)=>a+b.c,0),list=n<3?row.map(r=>w(r.x,r.c)).join(' and '):`${w(row[0].x,row[0].c)}, ${w(row[1].x,row[1].c)} and ${w(row[2].x,row[2].c)}`;
 const clips=row.flatMap((r,i)=>[...(i&&i===n-1?['mk-and']:[]),`mk-${r.x[0]}-${r.c}`]);
 return{text:'Fill the basket, please!',clips:['mk-ask',...clips],again:clips,need,word:Object.fromEntries(all.map(x=>[x[0],c=>w(x,c)])),cls:'four',
 stage:`<div class="shop"><ul class="order">${row.map(r=>`<li>${t<2?p(r.x[0]):''}${w(r.x,r.c)}</li>`).join('')}</ul><div class="bk"><div class="in" aria-label="Your basket"></div><button class="big">Done!</button></div></div>`,
 opts:shuffle(all.slice(0,4)).map(x=>({h:p(x[0]),l:x[0],label:x[1]})),yes:`Yes! ${list} make ${sum}.`,yesClips:['mk-make',`n-${String(sum).padStart(2,'0')}`,praise()]}}},
homes:{g:3,name:'Who Lives Here?',kind:'Science',icon:'d-beaver',scene:'creek',bg:'bg-woods',host:'d-squirrel',keys:'pick',make(){
 const[i,back]=draw('homes',[0,1,2,3].flatMap(i=>[[i,0],[i,1]])),[a,h,no]=D.homes[i],yes={yes:`Yes! A ${a} lives in a ${nm(h)}.`,yesClips:['hy2-'+a]};
 if(back){const o=D.homes.filter(x=>x[0]!==a&&x[1]!==no);return{text:`Who lives in this ${nm(h)}?`,clips:['hw-'+h],stage:`<div class="pw">${p(h,'pic')}<b>${nm(h)}</b></div>`,opts:shuffle([a,...shuffle(o).slice(0,2).map(x=>x[0])]).map(x=>card(x,x===a)),...yes}}
 const o=D.homes.filter(x=>x[0]!==a&&x[1]!==no);return{text:`Where does this ${a} live?`,clips:['hl-'+a],stage:`<div class="pw">${p(a,'pic')}<b>${a}</b></div>`,opts:shuffle([h,...shuffle(o).slice(0,2).map(x=>x[1])]).map(x=>card(x,x===h)),...yes}}},
grow:{g:3,name:'Growing Up',kind:'Science',icon:'d-frog',scene:'pond',bg:'sc-pond',host:'d-caterpillar',keys:'pick',make(t){
 const kind=draw('grow'+(t>0),t?['order','order','next','before','before']:['order','order','next','next','next']),k=draw('growk'+kind,['frog','butterfly']),c=D.grow[k];
 if(kind==='order')return{text:`Put the ${k} life cycle in order.`,clips:['go-'+k],stage:`<div class="slots life">${c.map((_,i)=>`${i?'<em>›</em>':''}<i class="q"></i>`).join('')}</div><p class="tip">Start with the eggs.</p>`,seq:c,cls:'pics',opts:shuffle(c).map(x=>({...card(x),f:p(x)})),yes:`Yes! That is how a ${k} grows.`,yesClips:['gy-'+k]};
 const i=kind==='next'?R(1,3):R(0,2),w=c[i],shown=kind==='next'?c.slice(0,i):[c[i+1]],o=shuffle([...c.filter(x=>x!==w&&!shown.includes(x)),...D.grow[cyc(k)].slice(1)]).slice(0,2);
 return{text:kind==='next'?'What comes next?':'What came just before?',clips:[kind==='next'?'gn-next':'gn-before'],stage:`<div class="line life">${kind==='next'?shown.map(x=>p(x)+'<em>›</em>').join('')+'<i class="q">?</i>':`<i class="q">?</i><em>›</em>${p(shown[0])}`}</div>`,opts:shuffle([w,...o]).map(x=>card(x,x===w)),fill:p(w),yes:`Yes! ${an(w)[0].toUpperCase()+an(w).slice(1)}.`.replace(/An? (\w+ eggs)/,(m,e)=>e[0].toUpperCase()+e.slice(1)),yesClips:['dn-'+w,praise()]}}},
tide:{g:3,name:'Tide Pool Clues',kind:'Science',icon:'d-crab',scene:'coast',bg:'bg-harbor',host:'d-sea-turtle',keys:'pick',make:riddle('tide')},
rail:{g:3,name:'All Aboard',kind:'Words',icon:'d-locomotive',scene:'rail',bg:'sc-rail',host:'lid',keys:'pick',make:riddle('rail')},
space:{g:3,name:'Star Hill',kind:'Science',icon:'d-saturn',scene:'night',bg:'sc-night',host:'d-telescope',keys:'pick',make:riddle('space')}
}}}
