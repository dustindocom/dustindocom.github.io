// Keeps stickers and progress in a small file the player owns, so a new copy of the game can pick up where the old one stopped.
// Where the browser allows it (Chrome and Edge on a computer) the file is chosen once and then every change saves itself.
// Other browsers get a plain download. The file lists the exact sticker each level gave.
window.makeKeep=({save,levels,pool,plain,store,count,done})=>{
const $=i=>document.getElementById(i),NAME='lids-world-save.json',auto=!!window.showSaveFilePicker&&window.top===window,types=[{description:'Lid’s World save',accept:{'application/json':['.json']}}];let file=null,ok=false,timer,busy=Promise.resolve(),last='';
// ---- the file itself
const text=()=>{const{found,got,seen,...rest}=save;return JSON.stringify({game:'Lid’s World',version:1,saved:new Date().toISOString(),stickers:save.found.map(id=>({id,name:plain(id),level:Object.keys(got).find(k=>got[k]===id)||''})),progress:{...rest,seen}},null,1)};
// reads a file and adds it to what is here: nothing already won is lost. Only levels and stickers the game knows are used
const join=t=>{const f=JSON.parse(t);if(!Array.isArray(f.stickers)||!f.progress)throw 0;const p=f.progress,int=v=>Math.max(0,Math.min(9999,Math.floor(+v)||0)),got={};
 for(const s of f.stickers)if(levels.includes(s.level)&&pool.includes(s.id)&&!got[s.level]&&!Object.values(got).includes(s.id))got[s.level]=s.id;
 const from=Object.keys(got).length,mine=save.got,order=[...f.stickers.map(s=>s.id).filter(x=>Object.values(got).includes(x))];
 for(const k in mine)if(!got[k]){let x=mine[k];if(order.includes(x))x=pool.filter(y=>!order.includes(y)&&!Object.values(mine).includes(y))[0];got[k]=x;order.push(x)}
 save.got=got;save.found=[...new Set(order)];save.seen=save.found.length;for(const k of levels){const v=Math.max(int(p.done?.[k]),save.done[k]||0,got[k]?1:0);if(v)save.done[k]=v}
 for(const[k,v]of Object.entries(p.stars||{}))if(/^[a-z]+[124]$/.test(k))save.stars[k]=Math.max(save.stars[k]||0,Math.min(3,int(v)));
 save.fly=Math.max(save.fly||0,int(p.fly));save.level=Math.max(save.level||0,Math.min(2,int(p.level)));store();count();return from};
// ---- the browser remembers which file was chosen
const db=f=>new Promise((yes,no)=>{const r=indexedDB.open('lid-keep',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onerror=()=>no(r.error);r.onsuccess=()=>{const q=f(r.result.transaction('k','readwrite').objectStore('k'));q.onsuccess=()=>{yes(q.result);r.result.close()};q.onerror=()=>no(q.error)}});
const write=()=>busy=busy.then(async()=>{if(!file||!ok)return;const{saved,...now}=JSON.parse(text()),same=JSON.stringify(now);if(same===last)return;const w=await file.createWritable();await w.write(text());await w.close();last=same}).catch(()=>{ok=false;tell()});
const use=async h=>{file=h;ok=await h.queryPermission({mode:'readwrite'})==='granted'||await h.requestPermission({mode:'readwrite'})==='granted';await db(s=>s.put(h,'file')).catch(()=>{});last='';if(ok)await write();tell()};
const tell=t=>{const n=save.found.length,k=`${n} ${n===1?'sticker':'stickers'}`;$('keepNote').textContent=t||(file&&ok?`Saving by itself to ${file.name}. ${k} so far.`:file?`Auto save is paused. Press Auto save to go on with ${file.name}.`:auto?'Choose a file once and every new sticker saves itself.':'Save a file now and load it in a new copy of the game.');$('keepSave').textContent=!auto?'Save my stickers':file&&ok?'Auto save is on':'Auto save my stickers'};
const fail=e=>{if(e?.name!=='AbortError')tell('That file did not work. Try another one.')};
const download=async()=>{const api=await window.claude?.use?.('downloads').catch(()=>null);if(api){await api.save({filename:NAME,data:text()});return}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text()],{type:'application/json'}));a.download=NAME;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9999)};
$('keepSave').onclick=async()=>{try{if(!auto){await download();return tell('Saved. Keep the file, and load it any time.')}
 if(file&&ok){last='';await write();return tell()}if(file)return await use(file);await use(await showSaveFilePicker({suggestedName:NAME,types}))}catch(e){fail(e)}};
const load=async()=>{try{if(auto){const[h]=await showOpenFilePicker({types});const n=join(await(await h.getFile()).text());done(n);await use(h).catch(()=>{});tell()}else $('keepFile').click()}catch(e){fail(e);if(e?.name!=='AbortError'&&!$('title').hidden)$('keepTitle').textContent='That file did not work. Try another one.'}};
$('keepFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{done(join(await f.text()));tell('Loaded!')}catch(x){fail(x);if(!$('title').hidden)$('keepTitle').textContent='That file did not work. Try another one.'}};
$('keepLoad').onclick=$('keepTitle').onclick=load;
if(auto)db(s=>s.get('file')).then(async h=>{if(!h)return;file=h;ok=await h.queryPermission({mode:'readwrite'})==='granted';tell()}).catch(()=>{});
$('keepTitle').hidden=save.found.length>0;tell();
return{tell,changed(){if(file&&ok){clearTimeout(timer);timer=setTimeout(()=>write().then(()=>tell()),400)}},
 // on Play the browser may ask once whether the game can go on using the file
 async resume(){if(file&&!ok)await use(file).catch(()=>{})}}};
