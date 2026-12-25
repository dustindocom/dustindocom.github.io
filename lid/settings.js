// Settings, opened from the map: how loud each kind of sound is, a few on and off choices, and starting the whole game over.
// A reset asks twice.
window.makeSettings=({fx,say,save,store,count,volume,done,keep})=>{
const $=i=>document.getElementById(i),box=$('setup'),sure=$('sure'),root=document.documentElement;
// each choice: name, what it says when on and off, is it on, change it
const flips=[
['Sound','On','Muted',()=>!save.mute,()=>{save.mute=!save.mute;volume()}],
['Buddy help','On','Off',()=>!save.alone,()=>{save.alone=!save.alone}],
['Movement','Full','Calm',()=>!save.calm,()=>{save.calm=!save.calm;calm()}],
['Pointer','Big','Normal',()=>!save.small,()=>{save.small=!save.small;pointer()}],
['Music game keys','D F J K','C V N M, small hands',()=>save.keys!=='small',()=>{save.keys=save.keys==='small'?'home':'small'}],
...document.fullscreenEnabled?[['Full screen','On','Off',()=>!!document.fullscreenElement,()=>document.fullscreenElement?document.exitFullscreen():root.requestFullscreen()]]:[]];
const pointer=()=>root.classList.toggle('bigp',!save.small);pointer();
const calm=()=>root.classList.toggle('calm',!!save.calm);calm();
const draw=()=>{box.classList.toggle('mute',!!save.mute);for(const i of box.querySelectorAll('[data-v]')){i.value=save.vol[i.dataset.v];i.nextElementSibling.textContent=i.value+'%'}
 $('flips').innerHTML=flips.map(([n,on,off,is])=>`<button aria-pressed="${is()}">${n}<small>${is()?on:off}</small></button>`).join('');
 [...$('flips').children].forEach((b,i)=>b.onclick=async()=>{try{await flips[i][4]()}catch{}store();fx('tap');draw();$('flips').children[i].focus()})};
for(const i of box.querySelectorAll('[data-v]')){const k=i.dataset.v;i.oninput=()=>{save.vol[k]=+i.value;save.mute=false;if(k==='music')save.music=true;volume();box.classList.remove('mute');i.nextElementSibling.textContent=i.value+'%'};
 // let go of the slider to hear how loud it is now
 i.onchange=()=>{store();draw();k==='voice'?say('p-great'):k==='fx'&&fx('finish')}}
const wipe=()=>{for(const k in save)if(!['music','keys','speed','vol','mute','alone','calm','small'].includes(k))delete save[k];
 Object.assign(save,{found:[],level:0,letters:[],done:{},got:{},met:[],stars:{},fly:0,seen:0,pool:1,grade:0});store();count()};
function ask(step){$('sureTitle').innerHTML=step<2?'Are you sure you want to reset the game?':'Are you really, <i>reeeally</i> sure you want to lose all of your stickers?!';
 const go=document.createElement('button'),keep=document.createElement('button');go.className='big alt';go.textContent='Reset';keep.className='big';keep.textContent='Cancel';
 keep.onclick=()=>{fx('tap');sure.close()};go.onclick=()=>{fx('tap');if(step<2)return ask(2);sure.close();box.close();wipe();done()};
 // the second Reset wakes up after a moment, so a quick double tap can't erase the game
 if(step>1){go.disabled=true;setTimeout(()=>go.disabled=false,900)}
 sure.querySelector('.row').replaceChildren(go,keep);if(!sure.open)sure.showModal();keep.focus()}
$('setReset').onclick=()=>{fx('tap');ask(1)};$('setClose').onclick=()=>{fx('tap');box.close()};
// Escape closes the top box only
for(const d of[box,sure])d.addEventListener('keydown',e=>e.stopPropagation());
return{open(){draw();keep().tell();box.showModal()}}};
