// Three levels built from DrD's storybox pack: how Lid feels, where things belong at home, and Lid's day out.
// The words come first so they are easy to edit; every spoken line has a recording made from these lists
// (voice/lines.py), so re-run the voice script after changing them.
{
const D=window.STORYBOX_WORDS={
names:{studio:'art room',music:'music room',glue:'glue stick',clock:'alarm clock',bottle:'water bottle',lunchbox:'lunch box',camp:'campsite',snow:'snowy cabin',pond:'lily pond'},
// feeling, feelings too close to offer beside it, two short stories
feel:[['happy','excited silly',['Buttercup sits beside Lid. They share a warm, quiet hug.','Lid finished her puzzle. She smiles at it for a long time.']],
['excited','happy silly surprised',['Tomorrow is Lid’s birthday party. She can’t stop jumping up and down.','Lid is going to the zoo at last! She claps and cheers.']],
['surprised','scared excited',['Lid opened the box. A frog jumped out! She did not expect that.','The lights came on. Everyone was hiding in the room!']],
['sad','angry scared',['Lid’s balloon floated away. A tear rolled down her cheek.','Her good friend moved far away. Lid misses her.']],
['angry','sad',['Someone broke Lid’s tower on purpose. She stomped her foot.','Fox grabbed the toy right out of her hands. Her face got hot.']],
['scared','sad surprised',['Thunder boomed in the dark. Lid hid under her blanket.','Lid saw a big shadow on the wall. Her heart beat fast.']],
['puzzled','surprised',['The map has no names on it. Which way should Lid go?','Lid read the riddle three times. She still can’t work it out.']],
['sleepy','',['It is long past bedtime. Lid’s eyes keep closing.','Lid played outside all day. Now she yawns and yawns.']],
['silly','happy excited',['Lid put a bowl on her head and danced like a chicken.','Lid makes funny faces until Buttercup giggles.']]],
// thing, its room, rooms that could also be right
where:[...'spoon fork knife plate mug bowl teapot pan'.split(' ').map(x=>[x,'kitchen','']),['toothbrush','bathroom',''],['comb','bathroom','bedroom'],['soap','bathroom','kitchen'],['towel','bathroom','kitchen'],['clock','bedroom','kitchen library'],...'pencil scissors ruler glue'.split(' ').map(x=>[x,'studio','library music'])],
rooms:['kitchen','bedroom','library','bathroom','studio','music'],
// clue, answer, answers too close to offer beside it
places:[['Lid wants to build a snowman.','snow',''],['Lid wants to sleep in a tent.','camp',''],['Lid wants to dig in the sand.','beach',''],['Lid wants to pick fresh carrots.','garden',''],['Lid wants to go down a slide.','playground',''],['Lid wants to look at the lily pads.','pond',''],['Lid wants to find a seashell.','beach',''],['Lid wants to play on the swing.','playground',''],['Lid wants to sing by the campfire.','camp',''],['Lid wants to walk over the bridge.','pond','']],
things:[['Lid has books to carry to school.','backpack','lunchbox'],['Lid is packing a sandwich and an apple.','lunchbox','backpack'],['Lid will get thirsty on her long walk.','bottle',''],['Lid wants to write a long story.','notebook',''],['The path is rocky. Lid’s foot needs to be safe.','shoe',''],['It is raining. Lid wants to wear something dry.','raincoat','umbrella'],['It is raining. Lid wants to hold something over her head.','umbrella','raincoat']]};
const nm=x=>D.names[x]||x;window.storyboxName=nm;

window.makeStorybox=({rnd,pick,shuffle,draw,im,big,praise})=>{
const p=(x,k='')=>im('h-'+x,k),card=(x,ok)=>({h:p(x)+`<small>${nm(x)}</small>`,l:x,ok,label:nm(x),clip:'hb-n-'+x}),two=(from,not)=>shuffle([...new Set(from)].filter(x=>!not.includes(x))).slice(0,2);
return{
feel:{g:2,name:'How Does Lid Feel?',kind:'Feelings',icon:'h-happy',host:'h-puzzled',bg:'sc-pond',keys:'pick',make(t){
 const i=draw('feel',D.feel.map((_,i)=>i)),[w,near,tales]=D.feel[i],o=two(D.feel.map(x=>x[0]),[w,...near.split(' ')]),yes={yes:`Yes! Lid feels ${w}.`,yesClips:['hb-y-'+w]};
 if(t>0&&rnd(3)<1)return{text:'Look at her face. How does Lid feel?',clips:['hb-face'],stage:`<div class="pw">${p(w,'pic')}</div>`,opts:shuffle([w,...o]).map(x=>({h:big(x),ok:x===w,label:x,clip:'hb-n-'+x})),...yes};
 const k=rnd(2);return{text:'Read the story. How does Lid feel?',clips:['hb-feel'],again:[`hb-s-${w}-${k}`],stage:`<div class="sign tale">${tales[k]}</div>`,opts:shuffle([w,...o]).map(x=>card(x,x===w)),cls:'look',...yes}}},
where:{g:3,name:'Where Does It Go?',kind:'Home words',icon:'h-teapot',host:'h-lid-look',bg:'field',keys:'pick',make(t){
 const i=draw('where',D.where.map((_,i)=>i)),[x,room,near]=D.where[i],yes={yes:`Yes! The ${nm(x)} goes in the ${nm(room)}.`,yesClips:['hb-g-'+x]};
 // things from other rooms, never one that could sit in this room too
 if(rnd(5)<(t>0?3:2)){const o=two(shuffle(D.where).filter(y=>y[1]!==room&&!y[2].split(' ').includes(room)).map(y=>y[0]),[]);return{text:`Which one goes in the ${nm(room)}?`,clips:['hb-r-'+room],stage:`<div class="pw">${p(room,'pic')}</div>`,opts:shuffle([x,...o]).map(y=>card(y,y===x)),cls:'look',...yes}}
 return{text:`Where does the ${nm(x)} go?`,clips:['hb-w-'+x],stage:`<div class="pw">${p(x,'pic')}<b>${nm(x)}</b></div>`,opts:shuffle([room,...two(D.rooms,[room,...near.split(' ')])]).map(y=>card(y,y===room)),cls:'look',...yes}}},
dayout:{g:3,name:'Lid’s Day Out',kind:'Reading',icon:'h-backpack',host:'h-lid-walk',bg:'bg-woods',keys:'pick',make(){
 const go=draw('outkind',[1,1,0]),set=go?D.places:D.things,i=draw('out'+go,set.map((_,i)=>i)),[clue,x,near]=set[i],id=(go?'p':'t')+i;
 return{text:go?'Where should Lid go?':'What does Lid need?',clips:[go?'hb-go':'hb-need'],again:['hb-c-'+id],stage:`<div class="sign tale">${clue}</div>`,opts:shuffle([x,...two(set.map(y=>y[1]),[x,...near.split(' ')])]).map(y=>card(y,y===x)),cls:'look',yes:go?`Yes! Off to the ${nm(x)}!`:`Yes! Lid needs the ${nm(x)}.`,yesClips:['hb-o-'+x]}}}
}}}
