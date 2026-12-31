import {app} from "../../scripts/app.js";
import {api} from "../../scripts/api.js";

const modules=[
 ["Personaj","Character Creator","Identitate, expresii și referințe", "M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2 M16 6a4 4 0 1 1-8 0 4 4 0 1 1 8 0"],
 ["Viață","Life Studio","Locuință, obiceiuri și poveste", "M12 21 3 12C-3 3 8 0 12 6c4-6 15-3 9 6Z"],
 ["Foto","Photo Studio","Cadru, lumină și postură", "M2 7h5l2-3h6l2 3h5v13H2Z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0"],
 ["Reclame","Commercial Studio","Produse și campanii UGC","M3 9h5l12-5v16L8 15H3Z M6 16l2 5h3l-2-5"],
 ["Video","Video Studio","Storyboard și plan de montaj","M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M10 8l6 4-6 4Z"],
 ["Calendar","Content Manager","Planificare editorială","M3 5h18v16H3Z M7 3v4m10-4v4M3 10h18M8 14h1m4 0h1"]
];
const groups=["Garderobă","Locații","Produse"], items=["Elara Vey","Top crem","Blugi","Pantofi","Cercei","Colier","Ceas","Parfum Amber","Insulă","Fereastră","Măslin"];
const icons=["M3 10l9-8 9 8v11h-7v-7h-4v7H3Z",...modules.map(m=>m[3]),"M9 6a3 3 0 1 1 3 3v2L2 18v2h20v-2l-10-7","M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13Z M15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0","M3 7l9-5 9 5v10l-9 5-9-5Z M3 7l9 5 9-5M12 12v10"];
const svg=d=>`<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const sprite=(x,y,w,h)=>`<span aria-hidden="true" class="pic" style="aspect-ratio:${w}/${h};background-size:${158600/w}% ${99200/h}%;background-position:${100*x/(1586-w)}% ${100*y/(992-h)}%"></span>`;
const thumb=i=>sprite([263,379,484,591,701,807,908,1012,1150,1310,1462][i],870,84,93);
const art=i=>sprite([252,694,1136][i%3],i<3?439:632,428,131);
const tabs=['Acasă',...modules.map(m=>m[0]),...groups];
const nav=i=>`<button data-page="${i}" title="${tabs[i]}">${svg(icons[i])}<span>${tabs[i]}</span></button>`;
const toggle=studio=>`<div class="toggle"><button class="${studio?'':'active'}" data-mode="nodes">Noduri</button><button class="${studio?'active':''}" data-mode="studio" title="ALTERA Studio">Studio</button></div>`;
const tiles=ids=>ids.map(i=>`<button class="asset" title="${items[i]}" aria-label="${items[i]}" data-asset="${i}">${thumb(i)}</button>`).join('');
const home=()=>`<h1>Studioul Elarei</h1>
<section class="hero">${sprite(796,124,774,254)}<div><small>Proiect demonstrativ</small><h2>Parfum Amber</h2><p>UGC · 9:16 · 20 sec · 5 scene</p><button class="cta" data-page="5">▶　Continuă în Video Studio</button></div></section>
<h2>Module</h2><div class="cards">${modules.map((m,i)=>`<button data-page="${i+1}" class="card">${art(i)}<strong>${m[1]}<b>↗</b></strong></button>`).join('')}</div>
<h2>Memorie vizuală</h2><div class="strip">${tiles(items.map((_,i)=>i))}</div>`;
const key="altera.v1.";
function mount(){
 if(document.getElementById("altera-shell"))return;
 const host=document.createElement("div");host.id="altera-shell";document.body.append(host);
 const ui=host.attachShadow({mode:"open"});
 ui.innerHTML=`<link rel="stylesheet" href="${new URL('./studio.css',import.meta.url)}"><div hidden id="dock">${toggle(false)}</div>
 <style>
.workspace #feedback{position:sticky;top:0;z-index:4;padding:8px 12px;border-radius:8px;background:#172b24;box-shadow:0 2px 6px #0003}
.workspace .studio-engine{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(200px,1fr);gap:18px;margin-bottom:12px}
.studio-engine .engine-view{align-self:center;min-width:0}
.studio-engine .portrait{height:clamp(280px,48vh,640px)}
.studio-engine .portrait>*{object-fit:contain;max-height:100%;width:100%;height:100%;min-height:0}
.studio-engine .duo label{min-width:0;flex:1}
.studio-engine select,.studio-engine input{min-width:0;width:100%}
.studio-engine .actions button.cta{font-weight:bold;padding:11px 18px}
@media(max-width:850px){.workspace .studio-engine{grid-template-columns:1fr}}
.workspace .auto-ad{padding:22px;border:1px solid #618272;border-radius:16px;background:#172b24;color:#eef6f1}
.auto-ad .auto-pair{display:flex;gap:8px}.auto-ad .auto-pair img{width:48%;height:160px;object-fit:contain;background:#ffffff12;border-radius:12px}
.auto-ad details{margin:12px 0}.auto-ad summary{cursor:pointer;padding:7px 0}.auto-ad progress{width:95%;accent-color:#91deae}.auto-ad .movie{max-height:430px;width:100%;object-fit:contain}
.auto-ad li{margin-bottom:10px}.auto-ad a{color:#bcf5cf}.auto-ad label{display:block;margin:10px 0}.auto-ad #autoMsg{color:#ffd697}
</style><dialog aria-label="ALTERA Studio"><header><div class="brand">ComfyUI <small>ALTERA Studio</small></div>${toggle(true)}<div class="gpu"><span></span><i></i> Local</div></header>
 <div class="body"><aside><button data-page="1" class="profile">${sprite(22,76,51,51)}<span>Elara Vey　⌄</span></button>
 ${tabs.slice(0,7).map((_,i)=>nav(i)).join('')}<label>Memorie vizuală</label>${[7,8,9].map(nav).join('')}
 <footer><button id="updateButton" type="button">Actualizări</button><button data-page="8">Blender · Platou</button><button data-page="2">Ollama · Asistent</button><label>Integrări opționale</label>${['ChatGPT','Codex'].map((s,i)=>`<div title="Neconectat">${sprite(21,[790,839][i],39,33)}${s}<span>○</span></div>`).join('')}</footer></aside>
 <main></main></div>
 <section id="updateBox" hidden aria-labelledby="updateTitle">
 <button id="updateClose" aria-label="Închide">×</button>
 <strong id="updateTitle">ALTERA Studio</strong>
 <p id="updateText" role="status"></p>
 <button id="updateCheck">Verifică acum</button>
 <button class="cta" id="updateInstall" hidden>Instalează actualizarea</button>
 </section></dialog>`;
 const $=s=>ui.querySelector(s), panel=$('dialog'), main=$('main'),dock=$('#dock');
 let page=0;
const progressByJob=new Map();
function followJob(id,graph={}){
 progressByJob.set(id,{labels:Object.fromEntries(Object.entries(graph).map(([k,v])=>[k,v.class_type]))});
 if(progressByJob.size>12)progressByJob.delete(progressByJob.keys().next().value)
}
function updateStage(id,node,value,max){
 const p=progressByJob.get(id);if(!p||node==null)return;
 if(p.node!==String(node)){p.node=String(node);p.value=p.max=null}
 if(max){p.value=value;p.max=max}
}
api.addEventListener('executing',e=>{
 const a=e.detail;updateStage(a?.prompt_id||api.activePromptId,a?.node??a)
});
api.addEventListener('progress_state',e=>{
 const {prompt_id,nodes}=e.detail||{};
 for(const [k,n] of Object.entries(nodes||{}))if(n.state==='running')updateStage(prompt_id,k,n.max>1?n.value:null,n.max>1?n.max:null)
});
api.addEventListener('progress',e=>{
 const {prompt_id,value,max,node}=e.detail||{};updateStage(prompt_id,node,value,max)
});
function progressFor(id){
 const p=progressByJob.get(id);
 if(!p?.node)return ' · '+(p?.queue||'Trimis la ComfyUI');
 const type=p.labels[p.node]||'';
 const label=/SamplerCustom|KSampler$/.test(type)?'Generare':/Decode/.test(type)?'Decodare video sau audio':/SaveVideo|CreateVideo/.test(type)?'Creare MP4':/Loader/.test(type)?'Încărcare model':/Encode|MiniMaxH3|ImgToVideo/.test(type)?'Pregătire prompt și imagine':type||'Procesare';
 return ' · '+label+' · Nod '+p.node+(p.max?' · '+p.value+'/'+p.max+' ('+Math.round(100*p.value/p.max)+'%)':'')
}

function jobError(h){
 const msg=h?.status?.messages?.find(([type])=>type==='execution_error')?.[1];
 if(!msg)return 'Verifică istoricul ComfyUI.';
 const why=String(msg.exception_message||'').slice(0,200);
 return /out of memory|allocation on device/i.test(why)?'Memorie insuficientă. Redu rezoluția sau durata.':(msg.node_type||'ComfyUI')+' · '+why
}
const ccConfig={portrait:'xl',portraitSteps:24,edit:'qwen',editSteps:25,...JSON.parse(localStorage.getItem('altera.engines.v1')||'{}')};
function graphBtn(target){return '<button type="button" class="soft" data-graph="'+target+'">Deschide în Noduri ↗</button>'}
function ccPanel(k){
 const choices=k==='portrait'?{xl:'Juggernaut XL',...photoModels}:photoModels;
 return '<div class="duo"><label>Model '+(k==='portrait'?'portret':'identitate')+'<select data-config="'+k+'">'+Object.entries(choices).map(([v,n])=>'<option value="'+v+'" '+(ccConfig[k]===v?'selected':'')+'>'+n+'</option>').join('')+'</select></label><label>Pași · Steps<select data-config="'+k+'Steps">'+stepList.map(n=>'<option '+(+n===+ccConfig[k+'Steps']?'selected':'')+'>'+n+'</option>').join('')+'</select></label></div>'
}
const angles={
 'Trei sferturi':'Turn her head 45 degrees towards the left edge of the frame. Three-quarter head and shoulders portrait, gaze to the left.',
 'Profil stâng':'A strict side profile portrait with her nose pointing to the left edge of the frame, looking left, only one eye visible.',
 'Profil drept':'A strict side profile portrait with her nose pointing to the right edge of the frame, looking right, only one eye visible.',
 'Corp întreg':'Zoom out significantly. Full length standing fashion photograph from head to toe. Show both shoes completely with visible floor below and space above the head. Relaxed natural posture, hands by her sides, preserve the reference outfit and footwear.',
 'Corp din lateral':'Full length standing side view facing right, head to toe with both shoes visible on the floor, preserve the reference outfit and footwear.',
 'Frontal':'Front facing head and shoulders portrait, looking straight at the camera.'
};
function identity(file,label,seed,notes='',body=''){
 const text='Edit <image1>. '+angles[label]+' Keep exactly the same adult person from <image1>, facial identity, eye color, nose, jawline, age, distinctive marks, hair, jewelry and clothing. Preserve the studio lighting. Single realistic photograph, no collage. '+(body?'Use <image2> for the same body proportions, dress and shoes. One person only. ':'')+notes;
 return {
  1:{class_type:'UNETLoader',inputs:{unet_name:'qwen_image_2.1_int8_convrot.safetensors',weight_dtype:'default'}},
  2:{class_type:'CLIPLoader',inputs:{clip_name:'qwen3vl_8b_int8_convrot.safetensors',type:'qwen_image',device:'default'}},
  3:{class_type:'VAELoader',inputs:{vae_name:'qwen_image_2.1_vae_bf16.safetensors'}},
  4:{class_type:'LoadImage',inputs:{image:file}},
  5:{class_type:'TextEncodeQwenImage21',inputs:{clip:['2',0],vae:['3',0],prompt:text,negative_prompt:'',resolution:928,'images.image_1':['4',0],...(body?{'images.image_2':['9',0]}:{})}},
  ...(body?{9:{class_type:'LoadImage',inputs:{image:body}}}:{}),
  6:{class_type:'KSampler',inputs:{model:['1',0],positive:['5',0],negative:['5',1],latent_image:['5',2],seed,steps:25,cfg:1,sampler_name:'euler',scheduler:'simple',denoise:1}},
  8:{class_type:'VAEDecode',inputs:{samples:['6',0],vae:['3',0]}},
  7:{class_type:'SaveImage',inputs:{images:['8',0],filename_prefix:'ALTERA/Identity'}}
 }
}
function portrait(model,text,seed){
 return {
  1:{class_type:'CheckpointLoaderSimple',inputs:{ckpt_name:model}},
  2:{class_type:'CLIPTextEncode',inputs:{clip:['1',1],text}},
  3:{class_type:'CLIPTextEncode',inputs:{clip:['1',1],text:'cartoon, illustration, deformed eyes, multiple people, blur, watermark, text, distorted face, plastic skin, nudity'}},
  4:{class_type:'EmptyLatentImage',inputs:{width:768,height:1024,batch_size:1}},
  5:{class_type:'KSampler',inputs:{model:['1',0],positive:['2',0],negative:['3',0],latent_image:['4',0],seed,steps:24,cfg:5,sampler_name:'dpmpp_2m',scheduler:'karras',denoise:1}},
  6:{class_type:'VAEDecode',inputs:{samples:['5',0],vae:['1',2]}},
  7:{class_type:'SaveImage',inputs:{images:['6',0],filename_prefix:'ALTERA/Portrait'}}
 }
}
const blank=()=>({name:'',age:26,features:'',story:'',style:'Studio',prompt:'',seed:'',refs:[]});
let profile=blank(),library=[],model='',index=0,dirty=false,busy=false,msg='',ready=false;
const url=k=>api.apiURL('/altera/images/'+k);
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const json=data=>({method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
async function req(path,opts){
 const r=await api.fetchApi(path,opts);
 if(!r.ok)throw Object.assign(Error((await r.text()).slice(0,650)||'Eroare '+r.status),{status:r.status});
 return r.json();
}
function avatar(){
 const p=library.find(x=>x.id===localStorage.getItem(key+'active'));
 const a=$('.profile');
 a.innerHTML=p?`${p.refs.length?'<img src="'+url(p.refs[0].key)+'">':svg(icons[1])}<span>${safe(p.name)}　⌄</span>`:`${sprite(22,76,51,51)}<span>Elara Vey　⌄</span>`;
 if(page===0&&p&&$('h1'))$('h1').textContent='Studio · '+p.name;
}
let selected=new Set(['Trei sferturi']),notes='',compare=false;
function activate(p){
 compare=false;notes='';
 profile=structuredClone(p);index=0;dirty=false;msg='';
 if(p.id)localStorage.setItem(key+'active',p.id);
 avatar();if(p.id)loadProject();
}
async function initProfiles(){
 try{
 const data=await req('/altera/characters');library=data.profiles;model=data.model;

 activate(library.find(x=>x.id===localStorage.getItem(key+'active'))||library[0]||blank());ready=true;
 }catch(e){msg='Biblioteca nu răspunde. '+e.message}
 if(page===1)creator();else if(page===0)dashboard();
}
const styles={Studio:'professional studio headshot, neutral grey background, softbox',Natural:'candid lifestyle portrait, natural daylight, cozy apartment',Editorial:'fashion editorial portrait, warm side lighting, film grain'};
function generatePrompt(){
 return ['Realistic photograph of one '+profile.age+' year old adult',profile.features||'woman with brown eyes and chestnut hair tied up',styles[profile.style],'fully dressed, natural skin texture, looking at camera, 85mm lens'].join(', ');
}
function status(s){msg=s;if(page===1&&$('#ccmsg'))$('#ccmsg').textContent=s}
function creator(){
 if(page!==1)return;
 if(!ready){main.textContent=msg||'Se încarcă biblioteca…';return}
 const p=profile, refs=p.refs, ref=refs[index];
 const btn=(id,label,primary=false)=>`<button type="button" class="${primary?'cta':'soft'}" data-do="${id}">${label}</button>`;
 const options=(xs,v)=>xs.map(x=>`<option ${v===x?'selected':''}>${safe(x)}</option>`).join('');
 main.innerHTML=`<section class="cc">
 <div class="cchead"><h1>Character Creator</h1><select aria-label="Personaje salvate" id="ccpick">${p.id?'':'<option value="">Profil nou</option>'}${library.map(x=>`<option value="${x.id}" ${x.id===p.id?'selected':''}>${safe(x.name)}</option>`).join('')}</select>${btn('new','＋ Nou')}</div>
 <div class="cchead savebar"><span id="ccmsg" role="status">${safe(msg||(dirty?'Modificări nesalvate':p.id?'Profil salvat pe disc':'Creează un profil local'))}</span>${btn('save','Salvează profilul',true)}</div>
 <fieldset ${busy?'disabled':''}>
 <div class="ccbox"><div class="engine"><h2>Identity Engine</h2>${ccPanel("edit")}${refs.length?graphBtn("identity"):""}<p>Portret principal + prima referință „Corp întreg” pentru cadrele largi.</p>${refs.length?`<div id="angles">${Object.keys(angles).map(a=>`<label><input type="checkbox" value="${a}" ${selected.has(a)?'checked':''}>${a}</label>`).join('')}</div>
<textarea id="guidance" placeholder="Detalii opționale în engleză, de exemplu: black trousers, brown boots" maxlength="800">${safe(notes)}</textarea>
${btn('identity','Generează unghiurile selectate',true)}<p>Cadrele se procesează pe rând. Verifică rezultatele înainte de salvare.</p>`:'Importă sau generează întâi un portret.'}</div><h2>Identitate</h2>
 <div class="duo"><label>Nume<input data-field="name" maxlength="60" placeholder="Numele personajului" value="${safe(p.name)}"></label><label>Vârstă<input data-field="age" type="number" min="18" max="100" value="${safe(p.age)}"></label></div>
 <label>Aspect fizic · pentru generare<textarea data-field="features" maxlength="1600" placeholder="woman, brown eyes, long dark hair, cream blouse…">${safe(p.features)}</textarea></label>
 <label>Poveste și personalitate<textarea data-field="story" maxlength="3000" placeholder="Ocupație, oraș, obiceiuri…">${safe(p.story)}</textarea></label>
 <h2>Portret AI</h2>${ccPanel("portrait")}${graphBtn("portrait")}
 <div class="duo"><label>Lumină și stil<select data-field="style">${options(Object.keys(styles),p.style)}</select></label><label>Seed<input data-field="seed" placeholder="Aleatoriu" inputmode="numeric" value="${safe(p.seed)}"></label></div>
 <details ${p.prompt?'open':''}><summary>Prompt personalizat</summary><textarea data-field="prompt" maxlength="3000" placeholder="${safe(generatePrompt())}">${safe(p.prompt)}</textarea><small>Înlocuiește descrierea automată. Pentru rezultate stabile, folosește engleza.</small></details>
 ${(model||ccConfig.portrait!=='xl')?btn('gen','✦  Generează portret',true):'<p>Modelul lipsește. Poți importa fotografii.</p>'}
 <p>Portretul nou folosește doar text. Pentru aceeași identitate folosește Identity Engine.</p></div>
 <div class="ccbox"><div class="cchead"><h2>Referințe · ${refs.length}/16</h2>${btn('import','＋ Importă')}</div>
 <input hidden type="file" id="ccfile" multiple accept="image/png,image/jpeg,image/webp">
 ${ref?`<div class="preview ${compare&&index?'duoPreview':''}">${compare&&index?'<img alt="Original" src="'+url(refs[0].key)+'">':''}<img alt="Portret selectat" src="${url(ref.key)}"><small>${index===0?'★ Principală':safe(ref.label)}</small></div>
 ${index?btn("compare",compare?"Doar rezultatul":"Compară cu originalul"):""}<div class="film">${refs.map((r,i)=>`<button data-index="${i}" class="${index===i?'focus':''}" title="${safe(r.label)}"><img alt="Referința ${i+1}" src="${url(r.key)}"></button>`).join('')}</div>
 <label>Tipul referinței<select id="cclabel">${options([...Object.keys(angles),'Expresie','Detaliu','Spate','Fișă originală','Altele'],ref.label)}</select></label>
 <div class="cchead">${index?btn('primary','★ Setează principală'):''}${btn('remove','Scoate din profil')}</div>
 ${ref.seed?'<details><summary>Parametri · '+safe(ref.seed)+'</summary><p>'+safe(ref.prompt)+'</p>'+ref.prompt.startsWith('Edit <image1>')?'Qwen Image 2.1':btn('reuse','Reutilizează prompt și seed')+'</details>':''}`:
 `<button class="drop" data-do="import">${svg(icons[3])}<strong>Adaugă fotografii</strong>Trage aici sau alege de pe disc<br>PNG, JPG, WebP · 25 MB per fișier</button>`}
 <p>Prima imagine devine portretul principal. Salvarea profilului păstrează selecția.</p>
 </div></fieldset></section>`;
 const box=$('.cc');
 box.querySelectorAll('[data-config]').forEach(el=>el.onchange=()=>{
 const k=el.dataset.config;ccConfig[k]=el.value;
 if(!k.endsWith('Steps'))ccConfig[k+'Steps']=el.value==='h3'?6:types[el.value];
 localStorage.setItem('altera.engines.v1',JSON.stringify(ccConfig));creator()});
 if($('#angles')){
 $('#angles').onchange=e=>{const el=e.target;if(el.checked)selected.add(el.value);else selected.delete(el.value)};
 $('#guidance').oninput=e=>notes=e.target.value;
 }
 box.querySelectorAll('button,select').forEach(el=>el.disabled=busy);
 box.oninput=e=>{
 const k=e.target.dataset.field;if(!k)return;
 p[k]=e.target.value;dirty=true;status('Modificări nesalvate');
 box.querySelector('[data-field=prompt]').placeholder=generatePrompt();
 };
 $('#ccpick').onchange=e=>{
 if(dirty&&!confirm('Renunți la modificările nesalvate?')){creator();return}
 activate(library.find(x=>x.id===e.target.value)||blank());creator()
 };
 if(ref)$('#cclabel').onchange=e=>{ref.label=e.target.value;dirty=true;msg='';creator()};
 $('#ccfile').onchange=e=>importFiles([...e.target.files]);
 box.ondragover=e=>{e.preventDefault();e.stopPropagation()};
 box.ondrop=e=>{e.preventDefault();e.stopPropagation();importFiles([...e.dataTransfer.files])};
 box.onclick=e=>{
 const b=e.target.closest('button');if(!b||busy)return;
 if(b.dataset.index!=null){index=Number(b.dataset.index);creator();return}
 switch(b.dataset.do){
 case 'new':if(!dirty||confirm('Renunți la modificările nesalvate?'))activate(blank());break;
 case 'import':$('#ccfile').click();return;
 case 'save':saveProfile();return;
 case 'compare':compare=!compare;break;
 case 'identity':generateViews();return;
 case 'gen':generate();return;
 case 'primary':refs.unshift(...refs.splice(index,1));index=0;dirty=true;msg='';break;
 case 'remove':refs.splice(index,1);index=0;dirty=true;msg='';break;
 case 'reuse':p.prompt=ref.prompt;p.seed=ref.seed;dirty=true;msg='';break;
 }
 creator()
 };
}
async function runTask(s,fn){
 if(busy)return;
 busy=true;msg=s;creator();
 try{await fn()}catch(e){msg='Eroare · '+e.message}
 finally{busy=false;creator()}
}
function validAge(){return Number.isInteger(+profile.age)&&profile.age>=18&&profile.age<=100}
function saveProfile(){
 if(!profile.name.trim()||!validAge()){status('Completează numele și vârsta între 18 și 100.');return}
 return runTask('Salvez…',async()=>{
 const p=await req('/altera/characters',json(profile));
 library=[p,...library.filter(x=>x.id!==p.id)];activate(p);msg='Salvat pe disc · '+p.name
 })
}
async function addImage(blob,extra={}){
 const x=await req('/altera/images',{method:'POST',body:blob});
 index=profile.refs.push({...x,label:'Frontal',...extra})-1;dirty=true;
}
function importFiles(files){
 if(!files.length)return;
 if(files.length+profile.refs.length>16)return status('Maximum 16 referințe per profil.');
 return runTask('Import fotografii…',async()=>{for(const f of files)await addImage(f);msg='Import finalizat. Salvează profilul.'})
}
async function generateViews(){
 const list=[...selected];if(!list.length||list.length+profile.refs.length>16)return status('Selectează cel puțin un cadru, maximum '+(16-profile.refs.length)+'.');
 const base=profile.refs[0],file='altera-'+base.key+'.png';
 const seed=profile.seed.trim()?Number(profile.seed):crypto.getRandomValues(new Uint32Array(1))[0];
 if(!Number.isSafeInteger(seed)||seed<0)return status('Seed invalid.');
 return runTask('Pregătesc referința…',async()=>{
 async function stageRef(base){const file='altera-'+base.key+'.png';const src=await fetch(url(base.key));if(!src.ok)throw Error('Referință indisponibilă');
 const data=new FormData();data.append('image',await src.blob(),file);data.append('type','input');
 const uploaded=await req('/upload/image',{method:'POST',body:data});
 return uploaded.name}
 const portraitFile=await stageRef(base),other=profile.refs.slice(1).find(r=>r.label==='Corp întreg');const bodyFile=other&&list.some(l=>l.startsWith('Corp'))?await stageRef(other):'';
 for(const [i,label] of list.entries()){
 const graph=photoSettings(identity(portraitFile,label,seed,notes,label.startsWith('Corp')?bodyFile:''),ccConfig.edit,ccConfig.editSteps,928);
 await submit(graph,graph[5].inputs.prompt,seed,label,(i+1)+'/'+list.length+' · '+label);
 compare=true;creator()
 }
 msg='Cadre generate · verifică și salvează profilul.'
 })
}
function generate(){
 if(!validAge())return status('Verifică vârsta personajului.');
 if(profile.refs.length>=16)return status('Maximum 16 referințe.');
 const text=profile.prompt.trim()||generatePrompt(),seed=profile.seed.trim()===''?crypto.getRandomValues(new Uint32Array(1))[0]:Number(profile.seed);
 if(!Number.isSafeInteger(seed)||seed<0)return status('Folosește un seed întreg pozitiv sau lasă câmpul gol.');
 return runTask('Trimit portretul la ComfyUI…',async()=>{
 const graph=portraitGraph(text,seed);
 await submit(graph,text,seed,'Frontal','Portret');msg='Portret generat · Salvează profilul.';
 });
}
async function submit(graph,text,seed,label,step){
 const {prompt_id:id}=await req('/prompt',json({prompt:graph,client_id:api.clientId}));followJob(id,graph);
 for(let n=0;n<600;n++){
 await new Promise(resolve=>setTimeout(resolve,1500));
 const h=(await req('/history/'+id))[id];
 if(!h){status(step+' · în generare · '+Math.round((n+1)*1.5)+' s · Seed '+seed+progressFor(id));continue}
 const im=h.outputs?.['7']?.images?.[0];
 if(!im)throw Error(jobError(h));
 const r=await api.fetchApi('/view?'+new URLSearchParams(im));if(!r.ok)throw Error('Imagine indisponibilă');
 await addImage(await r.blob(),{seed:String(seed),prompt:text,label});return
 }
 throw Error('Verifică rezultatul în istoricul ComfyUI.')
}

async function photoGraph(links,description,seed){
 let graph;
 for(const [i,item] of links.entries()){
 const response=await api.fetchApi('/altera/images/'+item.key);
 if(!response.ok)throw Error('Referință indisponibilă');
 const data=new FormData();data.append('image',await response.blob(),'altera-'+item.key+'.png');data.append('type','input');
 const uploaded=await req('/upload/image',{method:'POST',body:data});
 if(!i)graph=identity(uploaded.name,'Frontal',seed);
 else {graph[10+i]={class_type:'LoadImage',inputs:{image:uploaded.name}};graph[5].inputs['images.image_'+(i+1)]=[String(10+i),0]}
 }
 graph[5].inputs.prompt='Edit <image1>. Preserve the exact facial identity, hair and age of the same adult person. '+links.slice(1).map((v,i)=>v.role+' <image'+(i+2)+'>.').join(' ')+' '+description+' Realistic photography, single scene, no collage.';
 graph[7].inputs.filename_prefix='ALTERA/Studio';
 return graph;
}
let doc=null,owner='',pending=Promise.resolve(),changes=0,notice='',timer,loading=false,shot=0;
const defaults=()=>({rev:0,assets:[],photos:[],events:[],shots:[],exports:[],format:'9:16',angle:'Waist-up portrait',light:'Soft daylight',title:'',script:'',audio:'',topic:'',channel:'TikTok',wardrobe:[],date:new Date().toLocaleDateString('sv-SE')});
function flash(s){notice=s;const t=$('#feedback');if(t)t.textContent=s}
async function loadProject(){
 const id=profile.id;if(!id||owner===id&&doc)return;
 const ticket=++loading;owner=id;doc=null;notice='';
 try{const res=await req('/altera/project/'+id);if(ticket!==loading)return;doc={...defaults(),...res};bases.set(doc,JSON.parse(JSON.stringify(doc)));shot=0;if(page!==1)render(page)}
 catch(e){flash(e.message)}
}
const bases=new WeakMap(),unsaved=new WeakSet();
const sameData=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function reconcile(base,local,remote){
 const result=structuredClone(remote);
 for(const k of new Set([...Object.keys(base),...Object.keys(local)])){
 if(k==='rev'||sameData(base[k],local[k])||sameData(local[k],remote[k]))continue;
 if(k==='preview'&&!sameData(remote[k],base[k]))continue;
 if(k==='shots'&&local.shots?.length===base.shots?.length){
 const finished=base.shots.filter((s,i)=>s.pendingWan&&!local.shots[i]?.pendingWan&&local.shots[i]?.sourcePhoto===s.pendingWan.key&&local.shots[i]?.key?.endsWith('.mp4'));
 if(finished.length&&base.shots.every((s,i)=>finished.includes(s)||sameData(s,local.shots[i]))){
 for(const before of finished){
 const after=local.shots[base.shots.indexOf(before)];
 const target=[...result.shots,...(result.cuts||[]).flatMap(c=>c.shots)].find(s=>s.pendingWan?.id===before.pendingWan.id);
 if(target&&target.key===before.key&&target.sourcePhoto===before.sourcePhoto){
 for(const f of ['key','original','sourcePhoto','lastSeed'])target[f]=after[f];
 delete target.pendingWan;delete target.originalQc
 }
 }
 continue
 }
 }
 if(sameData(base[k],remote[k])){if(k in local)result[k]=structuredClone(local[k]);else delete result[k];continue}
 if(k==='photos'&&local.photos.length>=base.photos.length&&sameData(local.photos.slice(local.photos.length-base.photos.length),base.photos)){
 result.photos.unshift(...local.photos.slice(0,local.photos.length-base.photos.length).filter(p=>!remote.photos.some(q=>q.key===p.key)));continue
 }
 throw Error('Modificări simultane în '+k+'. Am păstrat versiunea de pe disc. Verifică înainte de reîncărcare.')
 }
 return result
}
function save(){
 const d=doc,u=owner;if(!d)return;
 changes++;flash('Se salvează…');
 pending=pending.then(async()=>{
 try{
 const path='/altera/project/'+u,local=JSON.parse(JSON.stringify(d)),base=bases.get(d);
 if(!sameData(base,local)){
 let payload=local;
 for(let attempt=0;;attempt++){
 try{
 const result=await req(path,json(payload));
 const saved={...payload,rev:result.rev,catalogRev:result.catalogRev};
 bases.set(d,saved);
 for(const k of new Set([...Object.keys(local),...Object.keys(saved)])){
 if(sameData(d[k],local[k])&&!sameData(saved[k],local[k])){
 if(k in saved)d[k]=structuredClone(saved[k]);else delete d[k]
 }
 }
 break
 }catch(e){
 if(e.status!==409||!base||attempt>=3)throw e;
 const remote=await req(path);
 payload=reconcile(base,local,remote)
 }
 }
 }
 unsaved.delete(d);
 if(doc===d&&changes===1)flash('Salvat pe disc')
 }catch(e){unsaved.add(d);if(doc===d)flash('Eroare de salvare · '+e.message)}
 finally{changes--}
 });return pending
}

function edit(){clearTimeout(timer);timer=setTimeout(()=>{timer=null;save()},400);flash('Modificări locale')}
const fileURL=f=>api.apiURL('/altera/file/'+encodeURIComponent(f));
const img=k=>k?.endsWith('.mp4')?fileURL(k):url(k);
const media=k=>k?(k.endsWith('.mp4')?'<video controls preload="metadata" src="'+img(k)+'"></video>':'<img loading="lazy" src="'+img(k)+'" alt="">'):'';
const act=(code,title,primary=false)=>'<button class="'+(primary?'cta':'soft')+'" data-act="'+code+'">'+title+'</button>';
const jump=(n,title)=>'<button class="soft" data-page="'+n+'">'+title+' ↗</button>';
function field(k,title,type='text',opts=null,v=doc[k]||''){
 const attrs=' data-bind="'+k+'"';
 return '<label>'+title+(opts?'<select'+attrs+'>'+opts.map(o=>{const [key,label]=Array.isArray(o)?o:[o,o];return '<option value="'+safe(key)+'" '+(key===v?'selected':'')+'>'+safe(label)+'</option>'}).join('')+'</select>':type==='area'?'<textarea maxlength="2800"'+attrs+'>'+safe(v)+'</textarea>':'<input maxlength="180" type="'+type+'" value="'+safe(v)+'"'+attrs+'>')+'</label>'
}
const choices=n=>[['','Fără referință'],...doc.assets.filter(a=>a.group===n).map(a=>[a.key,a.name])];
const assetBy=k=>k?doc.assets.find(a=>a.key===k||(a.group===9&&(a.productId===k||a.views?.some(v=>v.key===k)))):undefined;
const collection=()=>[...doc.photos,...profile.refs.map(a=>({...a,name:a.label})),...doc.assets.flatMap(a=>a.views?.length?a.views.map(v=>({key:v.key,name:a.name+' · '+v.name})):[a])];
const frame=(k,title,action)=>'<button class="thumb" data-act="'+action+'" title="'+safe(title)+'">'+media(k)+'<span>'+safe(title)+'</span></button>';
function wrap(n,body){
 return '<section class="cc workspace"><div class="cchead"><h1>'+safe(modules[n-1]?.[1]||tabs[n])+'</h1><span>'+safe(profile.name)+'</span>'+act('save','Salvează',true)+'</div><p role="status" id="feedback">'+safe(notice||'Proiect local · salvare automată')+'</p>'+body+'</section>'
}
const grid=(a,b)=>'<div class="split"><div class="ccbox">'+a+'</div><div class="ccbox">'+b+'</div></div>';
const row=s=>'<div class="actions">'+s+'</div>';
const shelf=s=>'<div class="shelf">'+s+'</div>';
function inventoryTools(d,result){
 const all=d.assets.filter(a=>[7,9].includes(a.group));
 const report=result?.objects;
 const links=report?report.map((o,i)=>'<a style="display:block;color:inherit;margin:7px 0" href="'+safe(img(o.layer))+'" download><span style="color:'+safe(o.color)+'">● </span>'+safe(o.tentative?microLabel(o.kind)+' (posibil)':o.name)+' · '+o.count+'/'+(result.frames||1)+' ↓</a>'+(!result.frames&&!o.tentative?act('extract:'+i,'Decupează în garderobă'):'')).join(''):'';
 const zoom=(report||[]).filter(o=>o.tentative).map(o=>'<section style="margin:12px 0"><strong>'+microLabel(o.kind)+' · '+o.direct+'/'+(result.frames||1)+' detectări directe</strong><div style="display:flex;gap:6px;margin-top:8px">'+[o.zoom,o.view].map((k,i)=>'<a style="width:48%;color:inherit" target="_blank" rel="noopener" href="'+safe(img(k))+'"><img style="width:100%;aspect-ratio:1;object-fit:contain;display:block" src="'+safe(img(k))+'">'+(i?'Catalog':'4× · cadru '+(o.best+1))+'</a>').join('')+'</div><p>Posibilă potrivire cu '+safe(o.name)+'. Modelul exact rămâne neconfirmat.</p></section>').join('');
 return zoom+'<h2>Recunoaștere din catalog</h2><p>Produse și garderobă · '+all.length+' articole. Selectează un material din galerie sau importă o fotografie ori un MP4. Analiza folosește până la trei imagini per articol.</p>'+
 field('autoCatalog','La import în Foto','',[['on','Analizează automat'],['off','Doar importă']],d.autoCatalog||'on')+field('scanItem','Caută în imagine sau clip','',[['','Tot catalogul'],...all.map(a=>[a.key,a.name])],all.some(a=>a.key===d.scanItem)?d.scanItem:'')+
 row(act('catalog','Detectează și urmărește',true)+act('jewel','Accesorii 4×')+act('clip','Importă MP4'))+
 '<p>Maximum 240 de cadre și 8 articole pe analiză. Căutare la primul cadru și apoi la fiecare 32 de cadre. Imaginile de referință cu produsul izolat oferă rezultate mai bune. Potrivirile sunt estimări vizuale.</p>'+
 (report?'<h2>Măști individuale · '+report.length+'</h2><p>Click pe articol pentru a descărca masca. Originalul rămâne separat.</p>'+links+row(act('maskReview','Inspectează')+act('preview:'+result.before,'Original')):'')+
 (d.catalogNote?'<p>'+safe(d.catalogNote)+'</p>':'')
}
function microLabel(k){return ({necklace:'Colier',anklet:'Brățară de gleznă',ear:'Cercel',wrist:'Brățară'})[k]||'Accesoriu'}
async function scanCatalog(detailsOnly=false){
 const d=doc,u=owner;
 const previous=d.maskTests?.find(x=>x.after===d.preview);
 const key=previous?.objects?previous.before:d.preview||d.photos[0]?.key;
 if(!key)throw Error('Importă un material în galerie.');
 const only=d.assets.some(a=>a.key===d.scanItem)?d.scanItem:'';
 await pending;
 flash('DINOv2 și SAM 3.1 · caut articole și urmăresc mișcarea…');
 const r=await req('/altera/catalog/'+u,json({key,only,detailsOnly}));
 if(d!==doc)throw Error('Personaj schimbat în timpul analizei.');
 if(!r.objects.length){d.catalogNote='Nicio potrivire suficient de clară. Au fost verificate '+r.total+' articole.';return}
 d.catalogNote='';
 (d.maskTests??=[]).unshift(r);
 d.photos.unshift({name:'Catalog · '+(r.frames?'Video':'Foto')+' · '+r.objects.length+' măști',key:r.after});
 d.preview=r.after
}

function trackTools(d){
 const result=d.maskTests?.find(x=>x.after===d.preview);
 const rows=result?.audit||[],hits=k=>rows.filter(r=>r[k]).length;
 const scores=rows.filter(r=>r.before!=null);
 const avg=k=>scores.length?(scores.reduce((z,x)=>z+x[k],0)/scores.length).toFixed(3):'—';
 return inventoryTools(d,result)+'<h2>Măști automate</h2><p>Analiză locală · un personaj · maximum 240 de cadre. Selectează un material din galerie și un portret frontal.</p>'+field('trackFace','Portret de referință','',profile.refs.map(r=>[r.key,r.label]),d.trackFace||profile.refs[0]?.key)+row(act('autoFace','Doar identitate')+act('autoSet','Corecție pentru setul BA882'))+'<p>Setul urmărește portofelul floral bej, colierul argintiu și brățara M. Folosește-l când sunt prezente în cadru. Rezultatul se salvează separat.</p>'+(rows.length?'<p>Scor mediu ArcFace '+avg('before')+' → '+avg('after')+' · Față evaluată '+scores.length+'/'+rows.length+' · Corectată '+hits('corrected')+'</p><p>Cadre cu intervenții · portofel '+hits('wallet')+' · colier '+hits('neck')+' · brățară '+hits('ankle')+'</p>':'')
}
async function autoTrack(products){
 const d=doc,u=owner;
 const key=d.maskTests?.find(v=>v.after===d.preview)?.before||d.preview||d.photos[0]?.key;
 const ref=d.trackFace||profile.refs[0]?.key;
 if(!key||!ref)throw Error('Selectează o fotografie sau un clip și portretul personajului.');
 flash('Analiză locală · detectare și urmărire cadru cu cadru…');
 const r=await req('/altera/track/'+u,json({key,ref,products}));
 if(d!==doc)throw Error('Personaj schimbat în timpul analizei.');
 (d.maskTests??=[]).unshift(r);
 d.photos.unshift({name:(products?'Set BA882':'Identitate')+' · '+(r.frames?'Video':'Foto')+' · '+d.maskTests.length,key:r.after});
 d.preview=r.after
}

function maskReview(d){
 const set=d.maskTests?.find(x=>x.after===d.preview);
 if(!set)return;
 const box=document.createElement('dialog');
 box.style.cssText='width:min(1120px,94vw);height:auto;max-height:92vh;overflow:auto;background:#181920;color:#fff;border:1px solid #625546;border-radius:16px;padding:18px;position:fixed;inset:0;margin:auto';
 const film=!!set.frames;
 box.innerHTML='<div style="display:flex;align-items:center;justify-content:space-between"><strong>Comparație · Măști locale</strong><button class="soft">Închide</button></div><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px">'+[set.before,set.after,set.mask].map((k,i)=>'<div>'+['Original',set.objects?'Detecții':'Corectat','Mască'][i]+'<div style="height:58vh;overflow:hidden;background:#101014">'+(film?'<video muted playsinline preload="auto"':'<img')+' style="width:100%;height:100%;object-fit:contain;cursor:zoom-in" src="'+safe(img(k))+'">'+(film?'</video>':'')+'</div></div>').join('')+'</div>'+(film?'<input type="range" min="0" max="'+(set.frames-1)+'" value="0" style="width:85%"><output> 1 / '+set.frames+'</output>':'')+'<p>Albastru · portofel　 Verde · colier　 Roșu · brățară　 Alb · identitate　 Negru · zonă protejată</p><p>Click pe detaliu pentru mărire în toate cele trei imagini. Click din nou pentru revenire.</p>';
 const readout=document.createElement('p');
const showFrame=i=>{
const small=set.objects?.filter(o=>o.tentative);
if(small?.length){readout.textContent='Cadru '+(i+1)+' · '+small.map(o=>{const p=o.positions.find(p=>p[0]===i);return microLabel(o.kind)+' '+(!p?'nedetectat':p[3]?'urmărit':'detectat')}).join(' · ');return}
 const a=set.audit?.[i];if(!a)return;
 const active=[a.corrected&&'față',a.wallet&&'portofel',a.neck&&'colier',a.ankle&&'brățară'].filter(Boolean).join(' · ');
 readout.textContent=(a.before==null?'Față neevaluată':'ArcFace '+a.before.toFixed(3)+' → '+a.after.toFixed(3))+'　'+(active||'Fără intervenții')
};
if(set.objects){
 const desc=box.querySelector('p');desc.replaceChildren();
 for(const o of set.objects){
 const mark=document.createElement('span');mark.style.color=o.color;mark.textContent='● '+(o.tentative?microLabel(o.kind)+' (posibil)':o.name)+'  ·  '+o.count+'/'+(set.frames||1)+'　';desc.append(mark)
 }
}
if(set.audit||set.objects?.some(o=>o.tentative)){box.append(readout);showFrame(0)}
ui.append(box);box.querySelector('button').onclick=()=>box.close();box.onclose=()=>box.remove();
 const layers=[...box.querySelectorAll('video,img')];let zoom=false;
 for(const v of layers)v.onclick=e=>{
 const b=v.getBoundingClientRect();zoom=!zoom;
 for(const a of layers){a.style.transformOrigin=((e.clientX-b.left)/b.width*100)+'% '+((e.clientY-b.top)/b.height*100)+'%';a.style.transform=zoom?'scale(4)':'none';a.style.cursor=zoom?'zoom-out':'zoom-in'}
 };
 if(film){const slider=box.querySelector('input');slider.oninput=()=>{
 showFrame(Number(slider.value));for(const a of layers)if(a.readyState>=1)a.currentTime=(Number(slider.value)+.25)/set.fps;
 box.querySelector('output').textContent=' '+(Number(slider.value)+1)+' / '+set.frames
 };for(const a of layers)a.onloadedmetadata=slider.oninput}
 box.showModal()
}


const commercialFields={"brand": "Brand", "category": "Categorie", "variant": "Variantă", "color": "Culoare", "material": "Material confirmat", "dimensions": "Dimensiuni", "features": "Caracteristici observabile", "seller": "Vânzător", "source": "Platformă", "market": "Piață", "price": "Preț de referință", "currency": "Valută", "offer": "Ofertă și disponibilitate", "checked": "Data verificării ofertei", "link": "Link produs", "affiliate": "Link afiliat", "commission": "Comision intern", "audience": "Public", "language": "Limba reclamei", "benefit": "Beneficiu demonstrabil", "approved": "Afirmații permise", "avoid": "Restricții", "cta": "Îndemn final", "proof": "Surse și verificare"};
const cKeys=Object.keys(commercialFields);
function draftCard(d,a){
 for(const k of cKeys)d['card_'+k]=String(a.commercial?.[k]??a[k]??'');
 d.cardBase=JSON.stringify(a.commercial||{});
}
function cardForm(d,a){
 return '<h3>Fișă comercială · '+safe(a.sku)+'</h3><p>Lasă goale informațiile neconfirmate. Prețul, comisionul și linkurile nu intră automat în scenariu.</p>'+cKeys.map(k=>field('card_'+k,commercialFields[k],['approved','avoid','proof','benefit','features','offer','commission','audience','cta'].includes(k)?'area':k==='checked'?'date':'text')).join('')
}
function adFacts(a){
 const c=a?.commercial||{};
 return {sku:a?.sku,brand:c.brand,category:c.category,language:c.language||'Română',market:c.market,approved:c.approved,avoid:c.avoid}
}
function campaignTests(a){
 return (doc.ugcTests||[]).filter(t=>t.productId===a?.productId).map(t=>'<h3>'+safe(t.title)+'</h3><video class="movie" controls preload="metadata" src="'+fileURL(t.file)+'"></video><p>'+safe(t.note)+'</p><a download="Chantalle-BA882.mp4" href="'+fileURL(t.file)+'">Descarcă MP4</a>').join('')
}
function demoShot(a){
 const refs=a.views||[], wallet=a.sku==='BA882';
 const keys=[...new Set(wallet?[refs[0]?.key,refs.find(v=>v.name==='Interior')?.key]:[a.key,...refs.map(v=>v.key)])].filter(Boolean).slice(0,3);
 const src=doc.photos.find(x=>!x.key.endsWith('.mp4')&&x.sources?.some(k=>keys.includes(k)))?.key||profile.refs[0]?.key;
 if(!src||!keys.length)return null;
 return {key:src,sourcePhoto:src,productId:a.productId,productRefs:keys,name:'Demo · '+a.name,seconds:7,crop:false,engine:'ref',size:'384x672',steps:4,seed:729,
 motion:wallet?"Vertical realistic Italian creator product demo. Reference image 1 is the woman and her outfit in the sunlit courtyard. Reference image 2 is the closed beige floral zip wallet. Reference image 3 is the same wallet open, with two tan accordion compartments. One continuous close shot, camera follows her hands. She holds the wallet horizontally in her left hand, unzips the top zipper with her right hand and spreads the opening. She slides one plain blue bank card halfway into the open compartment with her right hand. The blue card stays inside. She tilts the open wallet toward the lens and holds it there for a clear close-up of its tan lining and the blue card. Natural synchronized sound: zipper sliding, a soft card rustle. She says in Italian: \"Guarda, qui metto la carta. E questo \u00e8 l'interno.\" No music or subtitles.":'Vertical UGC. Reference 1 is the presenter. Other references show the same product: '+a.name+'. Show the product to the camera, demonstrate its use, then show its details up close. Keep the original shape and colors. Natural synchronized sound, no music.'}
}
function cardSummary(a){
 if(!a?.commercial)return '';
 return '<h3>'+safe(a.commercial.brand)+' · '+safe(a.sku)+'</h3><p>'+safe(a.commercial.approved)+'</p><p>'+safe(a.commercial.avoid)+'</p>'+act('useBrief','Preia public, beneficiu și CTA')+act('productDemo','Demonstrație cu produsul · H3 cu sunet')+'<p>Deschide un montaj separat. Verifică imaginea, acțiunea și replica înainte de generare.</p>'
}
const autoUGC={guide:'',edited:false,saved:false,owner:'',uid:'',pid:'',duration:20,language:'ambient',format:'auto',brandId:null,brands:null,showLogo:false,pending:false,preview:null,list:[],revision:0,stamp:'',timer:null,error:''};
const ugcFormats=[
 ['auto','Automat','Alege structura în funcție de produs și durată.'],
 ['demo','Demonstrație','Arată folosirea produsului. Pentru portofel include deschiderea, cardul și interiorul.'],
 ['detail','Produs în prim-plan','Pune accent pe formă, textură și finisaje, fără demonstrație.'],
 ['review','Recenzie naturală','Prezintă detaliile observabile într-un cadru de tip selfie.'],
 ['story','Poveste verticală','Pornește de la o situație de zi cu zi și arată rezultatul. Pentru mai multe cadre alege cel puțin 9 s.']
];
const brandTones={natural:'Natural',premium:'Elegant',energetic:'Energic',calm:'Calm'};
function currentBrand(){return autoUGC.brands?.items.find(b=>b.id===autoUGC.brandId)}
function brandSummary(b){
 if(!b)return '';
 return '<span class="brandSample">'+(b.logo?'<img alt="" src="'+url(b.logo)+'">':'')+
 [b.color,b.accent].map(c=>'<i style="background:'+(/^#[\da-f]{6}$/i.test(c)?c:'#888888')+'"></i>').join('')+
 '<b>'+safe(b.name)+'</b> · '+safe(brandTones[b.tone])+'</span>'
}
function updateBrandOptions(){
 const v=autoUGC,sel=$('#brandSelect');if(!sel||!v.brands)return;
 if(v.brandId===null){
 const match=autoProduct()?.commercial?.brand?.trim().toLowerCase();
 v.brandId=v.brands.items.find(b=>b.name.toLowerCase()===match)?.id||''
 }
 const b=currentBrand();
 sel.innerHTML='<option value="">Fără profil</option>'+v.brands.items.map(x=>'<option value="'+safe(x.id)+'">'+safe(x.name)+'</option>').join('');
 sel.value=b?.id||'';
 $('#brandDetail').innerHTML=brandSummary(b);
 $('#brandEdit').hidden=!b;
 $('#brandMark').hidden=!b?.logo;
 $('#brandLogo').checked=!!b?.logo&&v.showLogo;
}
async function loadBrands(){
 const v=autoUGC;if(v.brands)updateBrandOptions();
 try{
 const lib=await req('/altera/brands',{cache:'no-store'});
 if(!v.brands||lib.rev>v.brands.rev){
 const previous=currentBrand();
 v.brands=lib;
 if(previous&&JSON.stringify(previous)!==JSON.stringify(currentBrand())){
 v.preview=null;v.showLogo=false;v.error='Profilul a fost actualizat. Verifică scenariul.'
 }
 }
 updateBrandOptions();autoPaint()
 }catch(e){if($('#autoMsg'))$('#autoMsg').textContent='Profiluri indisponibile · '+e.message}
}
function editBrand(edit){
 const v=autoUGC,b=edit?currentBrand():null;
 if(!v.brands||v.pending||$('#brandEditor'))return;
 const revision=v.brands.rev;
 const box=document.createElement('dialog');box.id='brandEditor';
 box.innerHTML='<form><small>PROFIL COMUN TUTUROR PERSONAJELOR</small><h2>'+(b?'Editează profilul':'Profil nou de brand')+'</h2>'+
 '<label>Nume<input required maxlength="80" name="brandName" value="'+safe(b?.name??autoProduct()?.commercial?.brand??'')+'"></label>'+
 '<label>Ton vizual<select name="tone">'+Object.entries(brandTones).map(([k,label])=>'<option value="'+k+'" '+(b?.tone===k?'selected':'')+'>'+label+'</option>').join('')+'</select></label>'+
 '<div class="colors"><label>Culoare principală<input name="color" type="color" value="'+safe(b?.color||'#21352f')+'"></label>'+
 '<label>Accent<input name="accent" type="color" value="'+safe(b?.accent||'#cfae82')+'"></label></div>'+
 '<p>Culorile ghidează decorul. Produsul și hainele își păstrează culorile originale.</p>'+
 '<label>Expresii interzise în dialog<textarea name="avoid" maxlength="360" placeholder="Separate prin virgulă sau pe rânduri">'+safe(b?.avoid)+'</textarea></label>'+
 '<label>Siglă opțională · PNG, JPG sau WebP<input type="file" name="file" accept="image/png,image/jpeg,image/webp"></label>'+
 (b?.logo?'<label><input type="checkbox" name="remove"> Elimină sigla actuală</label>':'')+
 '<p>Numele rămâne în interfață. Poți activa sigla separat la export. Modificările nu schimbă reclamele deja create.</p>'+
 '<p role="status"></p><div class="actions"><button type="button" class="soft">Anulează</button><button type="submit" class="cta">Salvează profilul</button></div></form>';
 ui.append(box);
 const form=box.querySelector('form'),note=box.querySelector('[role=status]');
 let saving=false;
 box.onclose=()=>box.remove();
 box.oncancel=e=>{if(saving)e.preventDefault()};
 box.querySelector('[type=button]').onclick=()=>{if(!saving)box.close()};
 form.onsubmit=async e=>{
 e.preventDefault();if(saving)return;
 saving=true;form.inert=true;note.textContent='Se salvează…';
 try{
 const fields=new FormData(form),file=fields.get('file');
 let logo=fields.has('remove')?'':b?.logo||'';
 if(file?.size)logo=(await req('/altera/images',{method:'POST',body:file})).key;
 const brand={id:b?.id||'',name:fields.get('brandName'),tone:fields.get('tone'),color:fields.get('color'),accent:fields.get('accent'),avoid:fields.get('avoid'),logo};
 const lib=await req('/altera/brands',json({rev:revision,brand}));
 Object.assign(v,{brands:lib,brandId:lib.saved,preview:null,showLogo:false,error:''});
 box.close();updateBrandOptions();autoPaint()
 }catch(err){
 note.textContent=err.message;
 if(err.status===409){v.brands=null;loadBrands();note.textContent+=' Închide și redeschide editorul.'}
 }finally{saving=false;form.inert=false}
 };
 box.showModal()
}
main.addEventListener('click',e=>{
 const btn=e.target.closest('[data-brand-action]');if(!btn)return;
 e.stopPropagation();editBrand(btn.dataset.brandAction==='edit')
});
function autoProduct(){return doc.assets.find(a=>a.productId===autoUGC.pid&&a.group===9)}
const cameras={medium:'Plan mediu',portrait:'Portret',hands:'Mâini și produs',detail:'Prim-plan produs',wide:'Plan larg'};
const optics={
 move:['Mișcare',{static:'Static',in:'Dolly înainte',out:'Dolly înapoi',zoom:'Zoom înainte',orbit:'Orbită',pan:'Panoramare',tilt:'Înclinare',track:'Urmărire',handheld:'Din mână'}],
 angle:['Unghi',{front:'Frontal',side:'Lateral',high:'De sus',low:'De jos',pov:'POV',selfie:'Selfie'}],
 lens:['Obiectiv',{'24':'24 mm','35':'35 mm','50':'50 mm','85':'85 mm',macro:'Macro'}],
 focus:['Focalizare',{face:'Personaj',product:'Produs',hands:'Mâini',rack:'Personaj → produs'}],
 speed:['Viteză',{slow:'Lentă',natural:'Naturală',dynamic:'Dinamică'}]
};
function cameraControls(s){
 const select=(key,label,options,value)=>'<label>'+label+'<select data-story="'+key+'">'+Object.entries(options).map(([k,t])=>'<option value="'+k+'" '+(k===value?'selected':'')+'>'+t+'</option>').join('')+'</select></label>';
 const auto=s.cameraMode==='ai';
 return '<div class="cameraPanel"><small>CAMERA DIRECTOR</small>'+
 (s.aiCamera?select('cameraMode','Control',{ai:'Automat · Regizor AI',manual:'Manual'},s.cameraMode):'<p>Manual · Pentru setări automate, creează storyboardul cu AI.</p>')+
 '<fieldset '+(auto?'disabled':'')+'>'+select('camera','Încadrare',cameras,s.camera)+
 Object.entries(optics).map(([k,[label,opts]])=>select(k,label,opts,s.rig[k])).join('')+'</fieldset></div>'
}
function cameraSummary(s){
 return [cameras[s.camera],...Object.entries(optics).map(([k,[,items]])=>k==='speed'&&s.rig?.move==='static'?'':items[s.rig?.[k]])].filter(Boolean).join(' · ')
}
const boardData=j=>j.scenes.map(({camera,rig,cameraMode,aiCamera,note,line,beats})=>({camera,rig,cameraMode,aiCamera,note,line,beats}));
const draftKey=v=>'altera.ugc.board.1.'+v.owner+'.'+v.uid+'.'+v.pid;
function saveBoard(v){
 try{
 const {duration,language,format,brandId,showLogo,guide}=v;
 const j=v.preview;
 localStorage.setItem(draftKey(v),JSON.stringify({duration,language,format,brandId,showLogo,guide,
 model:j.model,board:boardData(j),seeds:j.scenes.map(s=>s.seed)}));
 return true
 }catch{return false}
}
function storyHTML(j){
 let offset=0;
 const time=x=>String(Math.floor(x/60)).padStart(2,'0')+':'+String(x%60).padStart(2,'0');
 const cards=j.scenes.map((s,i)=>{
 const start=offset;offset+=s.seconds;
 const field=(k,label,value,max)=>'<label>'+label+'<textarea rows="2" data-story="'+k+'" maxlength="'+max+'">'+safe(value)+'</textarea></label>';
 const a=s.seconds>=7?2:1,b=s.seconds-a;
 const marks=[0,a,b,s.seconds];
 const refs=j.refs.slice(0,s.motion.includes('<Picture 3>')?3:2);
 return '<article data-shot-index="'+i+'"><header><b>'+String(i+1).padStart(2,'0')+' · '+safe(s.name)+'</b><span>'+time(start)+' – '+time(offset)+'</span></header>'+
 '<div class="storyRefs">'+refs.map((k,r)=>'<figure><img alt="" loading="lazy" src="'+url(k)+'"><figcaption>'+['Personaj','Produs','Detaliu'][r]+'</figcaption></figure>').join('')+'</div>'+
 cameraControls(s)+
 field('note','Indicație de regie',s.note,320)+
 s.beats.map((x,n)=>field(n,time(start+marks[n])+' – '+time(start+marks[n+1])+' · '+['Intrare','Acțiune','Final'][n],x,400)).join('')+
 (j.language==='ambient'?'<p>Ambianță H3 · fără replici</p>':field('line','Replică · '+safe(j.language.toUpperCase()),s.line,180))+
 '<details><summary>Prompt H3 validat</summary><pre>'+safe(s.motion)+'</pre></details></article>'
 }).join('');
 return '<section class="ccbox storyBoard"><small>STORYBOARD　/　'+safe(j.model||'STANDARD')+'</small><h2>'+safe(j.person)+' · '+safe(j.product)+' · '+j.seconds+' s</h2>'+
 '<p>Mișcările și obiectivele sunt indicații pentru H3. Fotografiile sunt referințe. Editează gesturile și regia în engleză pentru H3. Verifică replicile înainte de randare.</p>'+
 brandSummary(j.brand)+(j.warnings||[]).map(w=>'<p class="ugcWarning">'+safe(w)+'</p>').join('')+
 '<div class="storyGrid">'+cards+'</div><p id="boardState" role="status"></p>'+
 row(act('autoCheck','Validează modificările')+act('autoStart','Generează din storyboard',true))+'</section>'
}
function boardState(){
 const v=autoUGC,area=$('#boardState');if(!area)return;
 area.textContent=v.guide!==v.preview.guide?'Brief modificat. Cere o nouă regie AI.':(v.edited?'Validează pentru a salva modificările și a actualiza prompturile.':v.saved?'Storyboard validat și salvat în acest browser.':'Validat. Ciorna nu s-a putut salva.')+(v.error?' '+v.error:'');
 for(const b of main.querySelectorAll('[data-act="autoStart"]'))b.disabled=v.pending||v.edited||v.guide!==v.preview.guide||v.list.some(j=>j.state==='running');
}
main.addEventListener('input',e=>{
 const t=e.target,v=autoUGC;
 if(t.id==='directorGuide'){v.guide=t.value;autoPaint();return}
 const k=t.dataset.story;if(!k||!v.preview||v.pending)return;
 const s=v.preview.scenes[Number(t.closest('article').dataset.shotIndex)];
 if(k==='cameraMode'){
 if(t.value==='ai'){
 s.manualCamera={camera:s.camera,rig:{...s.rig}};
 s.camera=s.aiCamera.camera;s.rig={...s.aiCamera.rig}
 }else if(s.manualCamera){
 s.camera=s.manualCamera.camera;s.rig={...s.manualCamera.rig}
 }
 s.cameraMode=t.value;t.closest('.cameraPanel').outerHTML=cameraControls(s)
 }else if(Object.hasOwn(optics,k))s.rig[k]=t.value;
 else if(['camera','line','note'].includes(k))s[k]=t.value;else s.beats[Number(k)]=t.value;
 v.edited=true;v.error='';v.saved=false;
 for(const d of main.querySelectorAll('#autoPlan article details'))d.hidden=true;
 boardState()
});
function autoForm(){
 const v=autoUGC,products=doc.assets.filter(a=>a.group===9);
 if(v.owner!==owner){Object.assign(v,{owner,uid:owner,pid:'',guide:'',brandId:null,showLogo:false,preview:null,list:[],stamp:'',error:''});v.revision++}
 if(!autoProduct())v.pid=(assetBy(doc.product)||products[0])?.productId||'';
 const a=autoProduct(),person=library.find(x=>x.id===v.uid);
 if(!a)return '<section class="ccbox"><h2>Reclamă automată</h2>'+jump(9,'Adaugă un produs')+'</section>';
 function select(k,label,opts){
 return '<label>'+label+'<select data-autofield="'+k+'">'+opts.map(([val,name])=>'<option value="'+safe(val)+'" '+(String(val)===String(v[k])?'selected':'')+'>'+safe(name)+'</option>').join('')+'</select></label>'
 }
 return '<section class="ccbox studio-engine auto-ad"><div><small>MINIMAX H3　 /　 9:16　 /　 AUDIO NATIV</small><h2>Reclamă automată</h2>'+
 select('uid','Personaj',library.filter(x=>x.id).map(x=>[x.id,x.name]))+
 select('pid','Produs din biblioteca globală',products.map(x=>[x.productId,(x.sku||'')+' · '+x.name]))+
 select('format','Format UGC',ugcFormats)+
 '<p id="formatHint">'+safe(ugcFormats.find(x=>x[0]===v.format)[2])+'</p>'+
 '<div class="brandArea"><label>Profil de brand<select data-autofield="brandId" id="brandSelect" disabled><option>Se încarcă…</option></select></label>'+
 '<div id="brandDetail"></div><label id="brandMark" hidden><input id="brandLogo" data-autofield="showLogo" type="checkbox"> Siglă în colțul stânga sus la export</label>'+
 '<div class="actions"><button type="button" class="soft" data-brand-action="new">+ Profil nou</button><button type="button" class="soft" data-brand-action="edit" id="brandEdit" hidden>Editează profilul</button></div></div>'+
 '<div class="duo"><label>Durată · 5–60 secunde<input type="number" step="1" min="5" max="60" data-autofield="duration" value="'+safe(v.duration)+'"></label>'+
 select('language','Sunet H3',[['ambient','Ambianță · fără voce sau muzică'],['ro','Română'],['it','Italiană'],['en','Engleză']])+'</div>'+
 '<p>Scenariu, demonstrație și export MP4. Generarea rulează pe PC și continuă dacă închizi fila. Lasă ComfyUI pornit.</p>'+
 '<div class="brandArea"><h3>Regizor AI · Ollama local</h3><label>Brief opțional pentru AI<textarea id="directorGuide" maxlength="480" rows="3" placeholder="Ritm calm, accent pe gesturi. La final să privească spre cameră.">'+safe(v.guide)+'</textarea></label>'+
 row(act('autoDirect','Creează storyboard cu AI',true)+act('autoPlan','Storyboard standard')+act('autoLoad','Reia ciorna'))+
 '<p>Se salvează ultima ciornă pentru această pereche personaj–produs în browser. O propunere nouă o înlocuiește.</p></div>'+
 row(act('autoStart','Generează reclama',true))+
 '<p id="autoMsg" role="status"></p></div>'+
 '<div class="engine-view"><div class="auto-pair">'+[person?.refs?.[0]?.key,a.key].map(k=>k?media(k):'').join('')+'</div><h3>'+safe(person?.name)+' · '+safe(a.sku)+'</h3><div id="autoResults"></div></div></section><div id="autoPlan"></div><h2>Campanie manuală</h2>'
}
function autoScript(j){
 return '<strong>'+safe(j.formatName||'Automat')+'</strong> · '+j.scenes.length+(j.scenes.length===1?' cadru':' cadre')+brandSummary(j.brand)+(j.showLogo?' · Siglă la export':'')+
 (j.warnings||[]).map(w=>'<p class="ugcWarning">'+safe(w)+'</p>').join('')+'<ol>'+j.scenes.map(s=>'<li><b>'+safe(s.name)+' · '+s.seconds+' s</b><br>'+safe(cameraSummary(s))+' '+safe(s.note)+'<br>'+safe(s.action).split('\n').join('<br>')+(s.line?'<br>„'+safe(s.line)+'”':'')+'</li>').join('')+'</ol>'
}
function autoPaint(){
 const v=autoUGC,area=$('#autoResults');if(!area)return;
 const items=v.list.filter(j=>j.productId===v.pid),current=v.list.find(j=>j.state==='running');
 const msg=$('#autoMsg');msg.textContent=v.error||(v.pending?(v.directing?'Regizorul pregătește cadrele în Ollama…':'Se pregătește cererea…'):current?current.sku+' · '+current.progress:'');
 for(const b of main.querySelectorAll('[data-brand-action],[data-act="autoPlan"],[data-act="autoStart"],[data-autofield]'))b.disabled=v.pending||(!v.brands&&(!b.dataset.autofield||['brandId','showLogo'].includes(b.dataset.autofield)))||(b.dataset.act==='autoStart'&&!!current);
 const board=$('#autoPlan');
 if(board.plan!==v.preview){
 board.plan=v.preview;board.innerHTML=v.preview?storyHTML(v.preview):''
 }
 for(const b of main.querySelectorAll('#directorGuide,[data-story],[data-act="autoCheck"],[data-act="autoDirect"],[data-act="autoLoad"]'))b.disabled=v.pending||!v.brands||(b.dataset.act==='autoCheck'&&v.guide!==v.preview?.guide);
 if(v.preview)boardState();
 else for(const b of main.querySelectorAll('[data-act="autoStart"]'))b.disabled=v.pending||!v.brands||!!current||!!v.guide.trim();
 const stamp=JSON.stringify(items.map(j=>[j.id,j.progress,j.state,j.scenes.filter(s=>s.file).length]));
 if(area.dataset.last===stamp)return;
 area.dataset.last=stamp;
 area.innerHTML=items.map((j,i)=>{
 const done=j.scenes.filter(s=>s.file).length;
 const movie=j.state==='done'?'<video class="movie" controls playsinline preload="metadata" src="'+fileURL(j.file)+'"></video>'+row('<a download="UGC-'+j.id.slice(0,8)+'.mp4" href="'+fileURL(j.file)+'">Descarcă MP4</a>'+(j.uid===owner?act('autoImport:'+j.id,'Copiază scenele în Video'):'')):'<progress max="'+j.scenes.length+'" value="'+done+'"></progress><p>'+safe(j.progress)+'</p>'+(j.state==='error'?act('autoResume:'+j.id,'Reia generarea'):'');
 return '<details '+(!i||j.state==='running'?'open':'')+'><summary>'+safe(j.person)+' · '+safe(j.formatName||'Automat')+' · '+j.seconds+' s · '+safe(j.language.toUpperCase())+' · '+new Date(j.created*1000).toLocaleString('ro-RO')+'</summary>'+movie+'<details><summary>Scenariu și cadre</summary>'+autoScript(j)+j.scenes.map(s=>s.file?'<p><a download href="'+fileURL(s.file)+'">'+safe(s.name)+' · MP4 H3</a></p>':'').join('')+'</details></details>'
 }).join('')||'<p>Aici apar reclamele create pentru selecția ta.</p>'
}
async function autoRefresh(){
 const v=autoUGC,rev=++v.revision;clearTimeout(v.timer);
 if(page!==4||!$('#autoResults'))return;
 try{
 const list=await req('/altera/ugc/'+v.uid);
 if(rev!==v.revision)return;
 v.list=list;autoPaint();
 if(list.some(x=>x.state==='running'))v.timer=setTimeout(autoRefresh,6000)
 }catch(e){if(rev===v.revision){$('#autoMsg').textContent='Reconectare · '+e.message;v.timer=setTimeout(autoRefresh,12000)}}
}
main.addEventListener('change',e=>{
 const k=e.target.dataset.autofield;if(!k||autoUGC.pending)return;
 const v=autoUGC;v[k]=k==='duration'?Number(e.target.value):k==='showLogo'?e.target.checked:e.target.value;
 if(k==='pid'||k==='uid')v.guide='';
 if(k==='pid'){v.brandId=null;v.showLogo=false}
 if(k==='brandId'){v.showLogo=false;updateBrandOptions()}
 if(k==='format')$('#formatHint').textContent=ugcFormats.find(x=>x[0]===v.format)[2];
 v.preview=null;v.error='';if(k==='uid')v.list=[];
 if(k==='uid'||k==='pid')render(4);else autoPaint()
})
async function autoAction(cmd,id){
 const v=autoUGC;if(v.pending||running)return;
 if(v.preview&&v.edited&&['autoDirect','autoLoad','autoPlan'].includes(cmd)&&!confirm('Înlocuiești modificările nevalidate?'))return;
 if(cmd==='autoStart'&&((v.preview&&(v.edited||v.guide!==v.preview.guide))||(!v.preview&&v.guide.trim())))return;
 if(cmd==='autoImport'){
 const j=v.list.find(x=>x.id===id&&x.state==='done'&&x.uid===owner);if(!j)return;
 const cuts=doc.cuts??=[];
 if(cuts.some(c=>c.autoId===id))return flash('Acest montaj există deja în Video.');
 cuts.unshift({autoId:id,name:'UGC · '+j.sku+' · '+j.seconds+' s · '+id.slice(0,4),format:'9:16',audio:'',shots:j.scenes.map(x=>({name:x.name,key:x.file,seconds:x.seconds,motion:x.motion,seed:x.seed,productRefs:j.refs.slice(1),sourcePhoto:j.refs[0],engine:'ref',size:'384x672',steps:4,crop:true}))});
 if(!doc.exports.includes(j.file))doc.exports.unshift(j.file);
 await save();if(!unsaved.has(doc))flash('Montaj separat în Video.');return
 }
 const a=autoProduct();if(!a)return;
 if(cmd!=='autoResume'&&(!Number.isInteger(v.duration)||v.duration<5||v.duration>60)){v.error='Alege între 5 și 60 de secunde întregi.';autoPaint();return}
 const planning=['autoPlan','autoCheck','autoDirect','autoLoad'].includes(cmd);
 v.directing=cmd==='autoDirect';
 v.pending=true;v.error='';v.revision++;clearTimeout(v.timer);autoPaint();
 try{
 clearTimeout(timer);timer=null;await save();if(unsaved.has(doc))throw Error(notice);
 const params=cmd==='autoResume'?{resume:id}:{productId:a.productId,view:a.key,seconds:v.duration,language:v.language,format:v.format,brandId:v.brandId||'',showLogo:v.showLogo,preview:planning};
 if(cmd==='autoDirect')Object.assign(params,{director:true,guide:v.guide});
 if(cmd==='autoLoad'){
 const d=JSON.parse(localStorage.getItem(draftKey(v))||'null');
 if(!d)throw Error('Nu există o ciornă pentru această selecție.');
 Object.assign(params,{format:d.format,seconds:d.duration,language:d.language,brandId:d.brandId,showLogo:d.showLogo,guide:d.guide,model:d.model,board:d.board,seeds:d.seeds})
 }
 if((cmd==='autoStart'||cmd==='autoCheck')&&v.preview){
 Object.assign(params,{model:v.preview.model,guide:v.preview.guide,board:boardData(v.preview),seeds:v.preview.scenes.map(s=>s.seed)});
 if(cmd==='autoStart')params.planKey=v.preview.planKey
 }
 const uid=v.uid,original=v.owner;
 const j=await req('/altera/ugc/'+uid,json(params));
 if(original!==v.owner||uid!==v.uid||v.pid!==a.productId)return;
 v.preview=planning?j:null;
 if(planning){
 v.edited=false;
 Object.assign(v,{format:j.format,duration:j.seconds,language:j.language,brandId:j.brand?.id||'',showLogo:j.showLogo,guide:j.guide});
 v.saved=saveBoard(v);
 if(page===4){
 if(cmd==='autoLoad'||cmd==='autoPlan')render(4);else $('#directorGuide').value=v.guide;
 autoPaint();$('#autoPlan')?.scrollIntoView?.({behavior:'smooth',block:'start'})
 }
 }
 if(!v.preview)v.list=[j,...v.list.filter(x=>x.id!==j.id)]
 }catch(e){v.error=e.message}
 finally{v.pending=false;autoPaint();autoRefresh()}
}

function pageBody(n){
 const d=doc, refs=profile.refs,sel=d.shots[shot],goods=assetBy(d.product);
 if(n>=7){
 const all=d.assets.filter(a=>a.group===n&&(n!==9||!d.productFilter||[a.name,a.sku,a.info].join(' ').toLowerCase().includes(d.productFilter.toLowerCase().trim())));
 return grid('<h2>Adaugă în colecție</h2>'+(n===9?'<p>Produsele sunt comune tuturor personajelor. Selecția și unghiul rămân separate pentru fiecare personaj. Importă simultan fotografiile aceluiași produs.</p>'+field('newSku','SKU · opțional'):'')+field('name'+n,'Denumire')+field('info'+n,['Descriere, culoare și material','Detalii despre loc și lumină','Brand, caracteristici și link'][n-7],'area')+(n!==8?field('kind'+n,'Utilizare','',[['wear','Îmbracă'],['hold','În mână'],['ear','Cercei'],['necklace','Colier'],['wrist','Încheietură'],['anklet','Gleznă']],d['kind'+n]||(n===7?'wear':'hold')):'')+act('asset','＋ Importă fotografie',true)+'<p>PNG, JPG sau WebP. În Produse, imaginile selectate împreună formează o singură fișă.</p>'+jump(n===9?4:3,n===9?'Commercial Studio':'Photo Studio')+(n===8?studioLayout(d):n===7?memoryUI(d):goods?'<h2>'+safe(goods.name)+'</h2>'+act('manualProduct:'+goods.key,'Fișă comercială')+act('vision:product','Propune fișa din fotografie')+(d.productDraftKey===goods.key?field('proposedName','Denumire propusă')+field('proposedInfo','Verifică descrierea','area')+cardForm(d,goods)+act('editProduct','Salvează fișa globală',true):''):''),
 (n===9?field('productFilter','Caută în biblioteca globală după SKU sau nume')+row(act('filterProducts','Caută')+act('clearProducts','Arată toate')):'')+'<h2>'+(n===9?'Produse · bibliotecă globală':tabs[n])+' · '+all.length+'</h2>'+shelf(all.map(a=>frame(a.key,a.name,'use:'+a.key)).join(''))+'<p>Click pe fotografie pentru a selecta sau deselecta referința.</p>'+all.map(a=>'<div class="entry"><strong>'+((d.wardrobe.includes(a.key)||[d.location,d.product].includes(a.key))?'✓ ':'')+safe(a.name)+'</strong>'+(n===9?'<p>SKU · '+safe(a.sku||'—')+'</p>':'')+'<p>'+safe(a.info)+'</p>'+(a.views?.length?shelf(a.views.map(v=>frame(v.key,(v.key===a.key?'✓ ':'')+v.name,'angleRef:'+v.key)).join(''))+'<p>Alege imaginea de referință pentru Foto și Reclame.</p>':'')+(a.docs||[]).map(v=>'<a target="_blank" rel="noopener" href="'+safe(url(v.key))+'">'+safe(v.name)+' ↗</a> ').join('')+(a.listing?'<a target="_blank" rel="noopener" href="'+safe(url(a.listing))+'">Captură TikTok Shop ↗</a> ':'')+(n===9?act('toWardrobe:'+a.key,'Copiază în garderobă'):'')+(n===9?act('manualProduct:'+a.key,'Editează fișa globală'):act('remove:'+a.key,'Scoate din colecție'))+'</div>').join(''))
 }
 if(n===2)return grid('<h2>Viața personajului</h2>'+field('city','Oraș')+field('job','Ocupație')+field('voice','Personalitate și stil de comunicare','area')+field('habits','Obiceiuri și activități','area')+field('journal','Jurnal și continuitate','area')+field('episode','Episod nou','area')+row(act('episode','Jurnal → Foto')+act('ai:life','Propune o scenă · Ollama'))+memoryUI(d),
 '<div class="portrait">'+media(refs[0]?.key)+'</div><h2>'+safe(profile.name)+'</h2><p>'+safe(profile.story)+'</p>'+field('location','Locație activă','',choices(8))+row(jump(8,'Locații')+jump(7,'Garderobă')+jump(3,'Foto')))
 if(n===3)return grid(photoPanel(d)+graphBtn('photo')+'<h2>Ședință foto</h2>'+field('face','Referință principală','',refs.map(r=>[r.key,r.label]),d.face||refs[0]?.key)+field('angle','Încadrare','',['Waist-up portrait','Close-up portrait','Full length head to toe','Three-quarter portrait'])+field('light','Lumină','',['Soft daylight','Golden hour','Studio softbox','Evening window light'])+field('location','Locație','',choices(8))+field('product','Produs','',choices(9))+'<p>Ținută · '+(d.wardrobe.map(k=>safe(assetBy(k)?.name)).join(', ')||'cea din referință')+'</p>'+row(jump(7,'Garderobă')+jump(8,'Locații')+jump(9,'Produse'))+field('scene','Scenă și acțiune · preferabil în engleză','area')+row(act('ai:scene','Rescrie cu Ollama')+(d.layout?.active&&d.layout.source===d.location?act('noLayout','Dezactivează compoziția Blender'):''))+act('photo','Generează fotografia',true)+'<p>Model local · două referințe noi pe etapă. Fiecare etapă se salvează separat. Verifică identitatea și produsele.</p>'+memoryUI(d)+row(act('vision:clothes','Identifică ținuta')+act('vision:scene','Descrie scena în prompt'))+'<p>Qwen · verifică lista propusă înainte de generare.</p>'+field('itemName','Piese din fotografie · una pe linie, max. 8','area')+row(act('isolate','Recreează în garderobă')+act('plate','Creează decor gol')),
 '<div class="portrait">'+media(d.preview||d.photos[0]?.key||refs[0]?.key)+'</div>'+row((d.maskTests?.some(v=>v.after===d.preview)?act('maskReview','Compară măștile',true):'')+act('append','＋ În storyboard')+act('catalog','Detectează din catalog')+jump(5,'Video Studio'))+'<h2>Fotografii · '+d.photos.length+'</h2>'+shelf(d.photos.map(a=>frame(a.key,a.name,'preview:'+a.key)).join(''))+act('still','Importă fotografie')+trackTools(d))
 if(n===4)return autoForm()+grid('<h2>Campanie UGC</h2>'+field('title','Nume campanie')+field('product','Produs','',choices(9))+jump(9,'Bibliotecă produse')+cardSummary(goods)+field('audience','Public')+field('benefit','Beneficiu demonstrabil')+field('cta','Îndemn final')+act('draft','Propune 5 scene',true)+act('ai:commercial','Scenariu local · Ollama'),
 (goods?'<div class="portrait">'+media(goods.key)+'</div><p>'+safe(goods.info)+'</p>':'')+field('script','Scenariu · un cadru pe linie','area')+row(act('story','Adaugă la storyboard',true)+jump(3,'Foto')+jump(5,'Video'))+campaignTests(goods))
 if(n===5){
 const shots=d.shots,total=shots.reduce((a,b)=>a+Number(b.seconds),0);
 return videoDrop(sel)+mdPanel(sel)+row('<strong>'+safe(d.timelineName||'Montaj principal')+'</strong>'+field('newCutName','Nume montaj nou')+act('newCut','＋ Montaj nou')+(d.cuts||[]).map((a,i)=>act('loadCut:'+i,'Deschide · '+safe(a.name))).join(''))+(sel?videoPanel(sel):'<p>Importă o fotografie sau adaugă o scenă pentru a alege motorul video.</p>')+row(act('add','＋ Scenă')+act('clip','Importă MP4')+act('sound','Adaugă audio')+jump(3,'Foto'))+
 '<p>'+safe(d.title||'Montaj')+' · '+total+' s · '+shots.length+' scene</p>'+
 '<div class="cut"><div class="ccbox"><h2>Storyboard</h2>'+shots.map((s,i)=>'<button class="shot '+(shot===i?'on':'')+'" data-act="shot:'+i+'">'+(s.key.endsWith('.mp4')?'▶':media(s.key))+'<span>'+(i+1)+' · '+safe(s.name)+'</span><b>'+s.seconds+'s</b></button>').join('')+'</div><div class="ccbox"><div class="portrait">'+(sel?media(sel.key):'Adaugă o scenă sau importă un clip.')+'</div>'+row(act('prev','←')+act('next','→'))+'</div><div class="ccbox">'+(sel?field('s.name','Scena '+(shot+1),'text',null,sel.name)+field('s.key','Material','',collection().map(a=>[a.key,a.name]),sel.key)+field('s.crop','Încadrare','',[['fit','Cadru complet'],['crop','Umple cadrul']],sel.crop?'crop':'fit')+row(act('left','Mută ←')+act('right','Mută →')+act('drop','Elimină')):'')+field('format','Format MP4','',['9:16','16:9','1:1'])+act('export','Exportă MP4',true)+(d.exports.length?act('plan','Planifică ultimul export'):'')+'</div></div>'+
 (sel?'<div class="ccbox">'+row((!sel.pendingWan?act('frameAI','Generează fotografia scenei'):'')+(sel.previousFrame?act('restoreFrame','Material anterior'):'')+act('qc','Verifică și corectează identitatea')+(sel.originalQc?act('undoQc','Revino înainte de corecție'):'')+act('preview:'+sel.key,'Inspectează în Foto'))+'</div>':'')+
 (sel?row(field('autoQc','Identitate la procesarea în serie','',[['off','Păstrează clipurile'],['on','Corectează fața']],d.autoQc||'off')+act('sequence','Animează și exportă în serie')):'')+
 '<h2>Timeline</h2><div class="track">'+shots.map((s,i)=>'<button data-act="shot:'+i+'" class="'+(i===shot?'on':'')+'" style="flex:'+Number(s.seconds)+'">'+(i+1)+' · '+s.seconds+'s</button>').join('')+'</div>'+
 (d.audio?row('<audio controls src="'+fileURL(d.audio)+'"></audio>'+act('mute','Scoate audio')):'')+'<p>Montaj la 24 fps. Sunetul original al clipurilor se păstrează dacă nu alegi o pistă separată. Un clip mai scurt își păstrează ultimul cadru.</p>'+
 (d.exports.length?'<h2>Ultimul export</h2><video controls class="movie" src="'+fileURL(d.exports[0])+'"></video>'+row(d.exports.map((f,i)=>'<a download="ALTERA-'+(d.exports.length-i)+'.mp4" href="'+fileURL(f)+'">Descarcă #'+(d.exports.length-i)+'</a>').join('')+jump(6,'Calendar')):'')
 }
 return grid('<h2>Planifică o postare</h2>'+field('topic','Titlu')+field('date','Data','date')+field('channel','Platformă','',['TikTok','Instagram','Fanvue','YouTube'])+field('caption','Descriere','area')+field('content','Material','',[['','Fără material'],...d.exports.map((f,i)=>[f,'Export #'+(d.exports.length-i)]),...d.photos.map(a=>[a.key,a.name])])+row(act('ai:caption','Scrie descriere · Ollama')+act('event','Adaugă în calendar',true)+(d.events.length?act('calendar','Exportă .ics'):''))+'<p>Planificare locală, fără publicare automată.</p>',
 '<h2>Calendar editorial</h2>'+d.events.map((a,i)=>'<div class="entry"><small>'+safe(a.date)+' · '+safe(a.channel)+'</small><h3>'+safe(a.name)+'</h3><p>'+safe(a.caption)+'</p>'+row((a.content?'<a href="'+img(a.content)+'" target="_blank" rel="noopener">Material</a>':'')+act('done:'+i,a.done?'✓ Publicat':'Marchează publicat')+act('del:'+i,'Elimină'))+'</div>').join(''))
}
function addShot(k,name,seconds=4){
 const last=doc.shots[shot];doc.shots.push({key:k,name,seconds,crop:false,engine:last?.engine||'wan',size:last?.size||'auto',steps:last?.steps||types[last?.engine||'wan']});shot=doc.shots.length-1
}
function importAsset(code){
 const n=page,d=doc,input=document.createElement('input');input.type='file';input.accept=code==='clip'?'.mp4':code==='sound'?'.wav,.mp3,.m4a':'image/png,image/jpeg,image/webp';
 input.multiple=n===9&&code==='asset';input.onchange=()=>job(async()=>{
 const f=input.files[0];if(!f||d!==doc)return;
 const sku=(d.newSku||'').trim();
 if(n===9&&code==='asset'&&sku&&d.assets.some(a=>a.group===9&&String(a.sku||'').toLowerCase()===sku.toLowerCase()))throw Error('Acest SKU există deja în biblioteca globală.');
 if(code==='sound'||code==='clip'){
 const ext=f.name.split('.').pop().toLowerCase();
 const {file}=await req('/altera/media/'+ext,{method:'POST',body:f});
 if(code==='sound')d.audio=file;else{d.photos.unshift({key:file,name:f.name});d.preview=file;if(n===5)addShot(file,f.name)}
 }else{
 const {key:k}=await req('/altera/images',{method:'POST',body:f});
 if(code==='asset'){
 const views=[];
 if(n===9){views.push({key:k,name:'Imagine 1'});for(const file of [...input.files].slice(1)){
 const result=await req('/altera/images',{method:'POST',body:file});views.push({key:result.key,name:'Imagine '+(views.length+1)})}}
 if(n===9){d.newSku='';d.productFilter=''} d.assets.unshift({key:k,views,...(n===9?{productId:k,sku:sku||'ALT-'+k.slice(0,10).toUpperCase()}:{}),kind:d['kind'+n]||(n===7?'wear':n===9?'hold':''),name:d['name'+n]||f.name,info:d['info'+n]||'',group:n});d['name'+n]=d['info'+n]=''}
 else{d.photos.unshift({key:k,name:f.name});d.preview=k;if(n===5)addShot(k,f.name)}
 }
 if(n===3 && (code==='clip'||code==='still') && d.autoCatalog!=='off' && d.assets.some(a=>a.group===7||a.group===9)){await save();if(d===doc)await scanCatalog()}
 });input.click()
}
let running=false;
async function job(fn){
 if(running)return;running=true;main.inert=true;clearTimeout(timer);timer=null;flash('Procesare locală…');
 try{await save();if(notice.startsWith('Eroare de salvare'))return;await fn();await save()}catch(e){flash(e.message)}
 finally{running=false;main.inert=false;render(page)}
}
const defaultMotion='Static camera, natural breathing, slight head turn and gentle smile. Subtle movement of hair and clothing.';
const movieModels={wan:'Wan 2.2 · I2V',h3:'MiniMax H3 · FL2VA',ref:'MiniMax H3 · REF2VA',ltx:'LTX 2.3 · Distilled'};
const photoModels={qwen:'Qwen Image 2.1',h3:'MiniMax H3 Image'};
const fpsFor=m=>m==='wan'?16:24;
const framesFor=(m,t)=>m==='wan'?16*t+1:m==='ltx'?24*t+1:5+17*Math.ceil((24*t-5)/17);
const range=(min,max)=>Array.from({length:max-min+1},(_,i)=>String(i+min));
const types={wan:4,h3:8,ref:4,ltx:8,qwen:25,xl:24};
const stepList=range(2,50);
const pickSeed=v=>{
 if(v==null||v==='')return crypto.getRandomValues(new Uint32Array(1))[0];
 if(!Number.isSafeInteger(+v)||+v<0)throw Error('Seed invalid. Introdu un întreg pozitiv sau lasă gol.');
 return +v
};
const photoPanel=d=>'<h2>Generare imagine</h2><div class="duo">'+field('photoEngine','Model foto','',Object.entries(photoModels),d.photoEngine||'qwen')+field('photoSteps','Pași · Steps','',stepList,String(d.photoSteps||25))+'</div><div class="duo">'+field('photoSize','Rezoluție de referință','',['512','640','768','928','1024','1280'],String(d.photoSize||928))+field('photoSeed','Seed · gol = aleatoriu','number')+'</div>';
let poseOverlay=false;
const poseCache=new WeakMap();
function poseValid(a){return !!a?.pose&&a.pose.start===a.start&&a.pose.end===a.end}
function posePanel(a){
 return `<div id="mdStage" style="position:relative;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;background:#070a10;border-radius:10px;overflow:hidden">
 <video playsinline muted id="mdPlayer" preload="auto" style="display:block;width:100%;height:auto;max-height:420px;aspect-ratio:${a.width}/${a.height};object-fit:contain;cursor:pointer" src="${safe(a.url||fileURL(a.file))}"></video>
 <canvas id="mdSkeleton" width="640" height="640" style="display:block;width:100%;height:100%;position:absolute;inset:0;pointer-events:none"></canvas></div>
 <div style="display:flex;align-items:center;gap:6px;margin:9px 0">
 ${mdButton('toggle','▶ / Ⅱ')}<input aria-label="Poziție în filmare" id="mdSeek" type="range" min="0" max="${a.duration}" step="0.001" value="${a.start}" style="flex:1;min-width:50px;accent-color:#94f3c5"><output id="mdClock" style="font-variant-numeric:tabular-nums"></output></div>
 <div style="display:flex;flex-wrap:wrap;gap:6px">${mdButton('extract',poseValid(a)?'Reextrage scheletul':'Extrage scheletul',true)+mdButton('overlay','Suprapunere / alături')+mdButton('back','−1 cadru')+mdButton('forward','+1 cadru')}</div>
 <p id="mdPoseInfo" style="color:#a7eed1"></p>`
}
const poseParts=['pose','foot','hand_left','hand_right','face'];
function posePack(frames,a){
 const bytes=new Uint8Array(frames.length*136*5),buf=new DataView(bytes.buffer);
 let i=0,found=0;
 for(const f of frames){
 const p=f.people?.[0],w=f.canvas_width,h=f.canvas_height;
 if(!w||!h)throw Error('Format SDPose necunoscut.');
 if(p?.pose_keypoints_2d?.some((v,j)=>j%3===2&&v>=.5))found++;
 for(const [k,n] of [18,6,21,21,70].entries()){
 const flat=p?.[poseParts[k]+'_keypoints_2d']||[];
 for(let j=0;j<n;j++){
 const [x,y,c]=flat.slice(j*3,j*3+3);
 if(x>=0&&y>=0&&x<=w&&y<=h&&c>0){
 buf.setUint16(i,Math.round(65535*x/w));buf.setUint16(i+2,Math.round(65535*y/h));bytes[i+4]=Math.min(255,Math.round(c*255))
 }
 i+=5
 }
 }
 }
 if(!found)throw Error('Nu am detectat o persoană. Încearcă un cadru cu corpul la vedere.');
 let raw='';for(let j=0;j<i;j+=8192)raw+=String.fromCharCode(...bytes.subarray(j,j+8192));
 return {version:1,start:a.start,end:a.end,count:frames.length,found,data:btoa(raw)}
}
function drawMotion(v,time=v.currentTime){
 const a=mdDraft,c=$('#mdSkeleton'),box=$('#mdStage');if(!a||!c||!v.isConnected||v!==$('#mdPlayer'))return;
 const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;
 const valid=poseValid(a),p=valid?a.pose:null;
 const scale=Math.min(2,window.devicePixelRatio||1);
 if(c.width!==Math.round(w*scale)||c.height!==Math.round(h*scale)){c.width=Math.round(w*scale);c.height=Math.round(h*scale)}
 const ctx=c.getContext('2d');ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,w,h);
 const cell=v.clientWidth,r=Math.min(cell/a.width,h/a.height),vw=a.width*r,vh=a.height*r;
 const ox=(poseOverlay?0:w-cell)+(cell-vw)/2,oy=(h-vh)/2;
 const inside=p&&time>=p.start-.001&&time<=p.end+.001;
 const index=inside?Math.max(0,Math.min(p.count-1,Math.floor((time-p.start)*p.count/(p.end-p.start)+.0001))):0;
 $('#mdSeek').value=time;$('#mdClock').textContent=time.toFixed(2)+' s';
 $('#mdPoseInfo').textContent=p?(inside?'Cadru '+(index+1)+' / '+p.count:'În afara fragmentului')+' · corp detectat în '+p.found+' cadre':a.pose?'Interval modificat. Extrage din nou scheletul.':'Selectează fragmentul și extrage scheletul cu SDPose.';
 if(!inside){if(!poseOverlay){ctx.fillStyle='#98aabc';ctx.textAlign='center';ctx.font='13px sans-serif';ctx.fillText('SDPose',ox+vw/2,h/2)}return}
 if(!poseCache.has(p))poseCache.set(p,new DataView(Uint8Array.from(atob(p.data),ch=>ch.charCodeAt(0)).buffer));
 const b=poseCache.get(p);
 const points=Array.from({length:136},(_,i)=>{const j=(index*136+i)*5;return b.getUint8(j+4)>=128?[ox+b.getUint16(j)*vw/65535,oy+b.getUint16(j+2)*vh/65535]:null});
 ctx.lineCap='round';ctx.lineJoin='round';
 function limb(ids,color,size=2){
 ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=size;
 let prev=null;for(const id of ids){const q=points[id];if(q){if(prev){ctx.beginPath();ctx.moveTo(...prev);ctx.lineTo(...q);ctx.stroke()}ctx.beginPath();ctx.arc(...q,size*.82,0,Math.PI*2);ctx.fill()}prev=q}
 }
 limb([16,14,0,15,17],'#f4cb70');limb([0,1],'#f4cb70');
 limb([4,3,2,1,8,9,10],'#ff8065',3);limb([7,6,5,1,11,12,13],'#4cddeb',3);
 if(a.feet){limb([13,20,18,19],'#8debab');limb([10,23,21,22],'#ffb979')}
 if(a.hands)for(const base of [24,45])for(let f=1;f<=17;f+=4)limb([base,base+f,base+f+1,base+f+2,base+f+3],'#b3ff8b',1.25);
 if(a.face)for(let i=66;i<136;i++)limb([i],'#fbeac6',1.1)
}
function attachMotion(){
 const v=$('#mdPlayer'),a=mdDraft;if(!v||!a||v.dataset.ready)return;
 v.dataset.ready='1';$('#mdStage').style.gridTemplateColumns=poseOverlay?'1fr':'repeat(2,minmax(0,1fr))';
 const paint=()=>drawMotion(v);
 v.onloadedmetadata=()=>{v.currentTime=a.start;paint()};v.onseeked=v.onpause=v.onloadeddata=paint;
 v.onclick=()=>mdAction('toggle').catch(e=>mdNote(e.message));
 $('#mdSeek').oninput=e=>{v.pause();v.currentTime=+e.target.value;paint()};
 const tick=(_,m)=>{if(!v.isConnected||v.paused)return;drawMotion(v,m?.mediaTime??v.currentTime);if(v.currentTime>=a.end){v.pause();return}schedule()};
 const schedule=()=>{v._frame=v.requestVideoFrameCallback?v.requestVideoFrameCallback(tick):requestAnimationFrame(tick)};
 v.onplay=()=>schedule();
 v.onpause=()=>{if(v._frame){if(v.cancelVideoFrameCallback)v.cancelVideoFrameCallback(v._frame);else cancelAnimationFrame(v._frame)}paint()};
 if(v.readyState)v.onloadedmetadata();
 requestAnimationFrame(paint)
}
async function extractMotion(a){
 mdRange(a);const d=doc;
 if(running)return;
 running=true;main.inert=true;$('#mdPlayer').pause();
 try{
 mdNote('Pregătesc analiza SDPose…');
 if(!a.file)a.file=(await req('/altera/media/mp4',{method:'POST',body:a.blob})).file;
 const g={},scale=Math.min(1,800/Math.max(a.width,a.height));
 const length=Math.max(2,Math.round((a.end-a.start)*24));
 await mdInput(g,a,Math.max(1,Math.round(a.width*scale)),Math.max(1,Math.round(a.height*scale)),length);
 g[48]=node('PreviewAny',{source:['47',0]});
 const {prompt_id:id}=await req('/prompt',json({prompt:g,client_id:api.clientId}));followJob(id,g);
 const start=Date.now();
 for(let i=0;i<1200;i++){
 const h=(await req('/history/'+id))[id];
 if(h){
 const raw=h.outputs?.[48]?.text?.[0];if(!raw)throw Error(jobError(h));
 const frames=JSON.parse(raw);
 if(!Array.isArray(frames)||!frames.length)throw Error('SDPose nu a returnat cadre.');
 if(a!==mdDraft||d!==doc)return;
 a.pose=posePack(frames,a);vreset();
 mdNote('Schelet extras · '+frames.length+' cadre. Verifică și salvează în bibliotecă.');
 return
 }
 mdNote('Analiză SDPose · '+Math.floor((Date.now()-start)/1000)+' s'+progressFor(id));await new Promise(r=>setTimeout(r,1000))
 }
 throw Error('Analiza nu a răspuns în 20 min.')
 }finally{main.inert=false;running=false}
 function vreset(){const v=$('#mdPlayer');if(v){v.currentTime=a.start;drawMotion(v);$('[data-md=extract]').textContent='Reextrage scheletul'}}
}

const poseModel='sdpose_wholebody_fp16.safetensors', funModel='minimax_h3_fun_controlnet_union_pruned_int8_convrot.safetensors';
let mdOpen=false,mdDraft=null,mdProject=null,mdHealth='Verifică modelele înainte de utilizare.',mdMessage='';
function mdClear(){if(mdDraft?.url)URL.revokeObjectURL(mdDraft.url);mdDraft=null;mdMessage=''}
function mdButton(k,t,on=false){return '<button type="button" class="'+(on?'cta':'soft')+'" data-md="'+k+'">'+safe(t)+'</button>'}
function mdPanel(s){
 if(mdProject!==doc){mdClear();mdProject=doc;mdOpen=false}
 const list=doc.motionLibrary||[],active=list.find(x=>x.id===s?.poseId),a=mdDraft;
 return `<details id="motionDirector" ${mdOpen?'open':''} style="margin:12px 0;border:1px solid #476559;border-radius:14px;padding:15px;background:#14241f55">
 <summary style="cursor:pointer;font-size:16px;font-weight:600">Motion Director　<span style="color:#96eec7">Pose · ${list.length} în bibliotecă</span> ${active?' · '+safe(active.name):''}</summary>
 <p>MiniMax H3 · Fun ControlNet Union　/　SDPose</p>
 ${row(mdButton('upload','＋ Video de referință',true)+mdButton('check','Verifică modelele'))}
 <small id="mdHealth">${safe(mdHealth)}</small>
 <p id="mdMessage" role="status">${safe(mdMessage)}</p>
 <div data-mdzone style="border:1px dashed #6b9787;padding:12px;border-radius:10px">
 ${!a?'Trage aici un MP4 de maximum 500 MB. Recomandat 24 fps, o singură persoană, mâinile și picioarele vizibile.':`
 ${posePanel(a)}
 <p>${safe(a.source)} · ${a.width} × ${a.height} · ${a.duration.toFixed(2)} s</p>
 <label>Nume mișcare<input maxlength="90" data-mdfield="name" value="${safe(a.name)}"></label>
 <div class="duo"><label>Început (s)<input type="number" step="0.01" min="0" data-mdfield="start" value="${a.start}"></label>
 <label>Sfârșit (s)<input type="number" step="0.01" min="0" data-mdfield="end" value="${a.end}"></label></div>
 ${row(mdButton('in','Început aici')+mdButton('out','Sfârșit aici')+mdButton('play','▶ Verifică fragmentul'))}
 <label>Intensitate ControlNet<input type="number" min="0.1" max="2" step="0.05" data-mdfield="strength" value="${a.strength}"></label>
 ${row(['hands','face','feet'].map((k,i)=>'<label style="display:inline-flex;align-items:center;gap:6px"><input style="width:auto" type="checkbox" data-mdfield="'+k+'" '+(a[k]?'checked':'')+'>'+['Mâini','Față','Picioare'][i]+'</label>').join(''))}
 ${row((a.id?mdButton('update','Actualizează mișcarea',true):'')+mdButton('save',a.id?'Salvează ca variantă':'Salvează mișcarea',!a.id)+mdButton('cancel','Renunță'))}`}
 </div>
 <h3>Biblioteca de mișcări · ${safe(profile.name)}</h3>
 <p>Salvează clipul cu sau fără schelet. Datele Pose se redeschid fără recalculare. Sunetul sursei nu se transferă.</p>
 ${active?row(mdButton('off','Dezactivează Pose pentru scenă')):''}
 ${list.map((x,i)=>`<div style="padding:12px 0;border-top:1px solid #456057">
 <strong>${active===x?'✓ ':''}${safe(x.name)}</strong> · ${x.start}–${x.end} s · ×${x.strength}
 <p>${poseValid(x)?'✓ Schelet · '+x.pose.count+' cadre':'Doar referință'} · ${safe(x.source)} · Corp${x.hands?' · Mâini':''}${x.face?' · Față':''}${x.feet?' · Picioare':''}</p>
 ${row(mdButton('view:'+i,'Vezi / creează variantă')+(s?mdButton('use:'+i,'Aplică pe scena '+(shot+1),true)+mdButton('inspect:'+i,'Vezi graful Pose ↗'):'')+mdButton('remove:'+i,'Scoate din bibliotecă'))}</div>`).join('')||'<p>Nicio mișcare salvată încă.</p>'}
 </details>`
}
function mdNote(t){mdMessage=t;const el=$('#mdMessage');if(el)el.textContent=t}
function mdRefresh(){const box=$('#motionDirector');if(box){mdOpen=true;box.outerHTML=mdPanel(doc.shots[shot]);attachMotion()}}
async function mdCheck(){
 const missing=[];
 for(const [type,field,file] of [['CheckpointLoaderSimple','ckpt_name',poseModel],['ModelPatchLoader','name',funModel],['SDPoseKeypointExtractor'],['SDPoseDrawKeypoints'],['MiniMaxH3FunControlNetApply'],['VideoFrameSample'],['Video Slice']]){
 const spec=(await req('/object_info/'+encodeURIComponent(type)))[type];
 if(!spec)missing.push(type);
 else if(field&&!(spec.input.required[field][1]?.options||spec.input.required[field][0]).includes(file))missing.push(file)
 }
 mdHealth=missing.length?'Lipsesc din ComfyUI · '+missing.join(', '):'SDPose și Fun ControlNet INT8 disponibile · noduri detectate';
 const el=$('#mdHealth');if(el)el.textContent=mdHealth;
 if(missing.length)throw Error(mdHealth)
}
async function mdFile(f){
 if(!f||running)return;
 if(!/\.mp4$/i.test(f.name)||!f.size||f.size>500000000)return mdNote('Alege un MP4 valid, maximum 500 MB.');
 const d=doc,url=URL.createObjectURL(f),v=document.createElement('video');v.preload='metadata';
 try{
 await new Promise((ok,no)=>{const timeout=setTimeout(no,15000);v.onloadedmetadata=()=>{clearTimeout(timeout);ok()};v.onerror=()=>{clearTimeout(timeout);no()};v.src=url});
 if(doc!==d||!v.videoWidth||!Number.isFinite(v.duration)||v.duration<.5)throw Error();
 mdClear();mdDraft={url,blob:f,source:f.name,name:f.name.slice(0,-4).slice(0,90),duration:v.duration,width:v.videoWidth,height:v.videoHeight,start:0,end:Math.min(5,Math.floor(v.duration*100)/100),strength:1,hands:true,feet:true,face:false};
 mdRefresh()
 }catch{URL.revokeObjectURL(url);mdNote('Clipul nu poate fi citit. Încearcă MP4 H.264 de minimum 0,5 s.')}
}
function mdRange(a){
 if(![a.start,a.end].every(Number.isFinite)||a.start<0||a.end>a.duration+.001||a.end-a.start<.5||a.end-a.start>15.001)throw Error('Alege între 0,5 și 15 secunde în limitele clipului.')
}
async function mdAction(code){
 const [k,i]=code.split(':'),a=mdDraft,d=doc,s=d.shots[shot],x=d.motionLibrary?.[i],v=$('#mdPlayer');
 if(running)return;
 mdNote('');
 if(k==='upload'){
 const input=document.createElement('input');input.type='file';input.accept='video/mp4,.mp4';input.onchange=()=>mdFile(input.files[0]);input.click();return
 }
 if(k==='check'){mdNote('Verific modelele…');await mdCheck();mdNote('Verificare terminată fără rularea modelelor.');return}
 if(k==='cancel'){mdClear();mdRefresh();return}
 if(k==='view'){mdClear();mdDraft={...x};mdRefresh();return}
 if(k==='extract')return extractMotion(a);
 if(k==='overlay'){poseOverlay=!poseOverlay;$('#mdStage').style.gridTemplateColumns=poseOverlay?'1fr':'repeat(2,minmax(0,1fr))';drawMotion(v);return}
 if(k==='toggle'||k==='play'){mdRange(a);if(k==='toggle'&&!v.paused){v.pause();return}if(k==='play'||v.currentTime<a.start||v.currentTime>=a.end-.01)v.currentTime=a.start;await v.play();return}
 if(k==='back'||k==='forward'){mdRange(a);v.pause();const dt=poseValid(a)?(a.end-a.start)/a.pose.count:1/24;v.currentTime=Math.max(a.start,Math.min(a.end-dt,v.currentTime+(k==='back'?-dt:dt)));drawMotion(v);return}
 if(k==='in'||k==='out'){const p=k==='in'?'start':'end';a[p]=Math.floor(v.currentTime*100)/100;$('[data-mdfield="'+p+'"]').value=a[p];drawMotion(v);return}

 if(k==='save'||k==='update'){
 mdRange(a);if(!a.name.trim()||!(a.strength>=.1&&a.strength<=2))throw Error('Completează numele și intensitatea între 0,1 și 2.');
 const {url,blob,...item}=a;item.name=a.name.trim();item.id=k==='update'?a.id:crypto.randomUUID();
 if(a.pose&&!poseValid(a))throw Error('Extrage din nou scheletul pentru fragmentul schimbat.');
 const old=d.motionLibrary?.findIndex(m=>m.id===item.id)??-1;
 if(k==='update'&&old<0)throw Error('Referința lipsește.');
 if(JSON.stringify(d).length+JSON.stringify(item).length-(old>=0?JSON.stringify(d.motionLibrary[old]).length:0)>3900000)throw Error('Proiectul este prea mare pentru o nouă mișcare.');
 if(d.motionLibrary?.some(p=>p.id!==item.id&&p.name.toLowerCase()===item.name.toLowerCase()))throw Error('Alege un nume diferit pentru această mișcare.');
 await job(async()=>{
 if(!a.file){mdNote('Se încarcă referința…');a.file=(await req('/altera/media/mp4',{method:'POST',body:blob})).file}
 item.file=a.file;if(old>=0)d.motionLibrary[old]=item;else (d.motionLibrary??=[]).unshift(item)
 });
 if(d.motionLibrary?.includes(item)&&!unsaved.has(d)){mdClear();mdNote('Mișcare salvată · '+item.name);mdRefresh()}
 return
 }
 if(k==='inspect'){
 if(!s||!sourcePhoto(s)||s.pendingWan)throw Error('Selectează o scenă cu fotografie, fără randare în curs.');
 await mdCheck();if(d===doc&&s===doc.shots[shot])await openStudioGraph('movie',x);return
 }
 if(k==='remove'){
 if([d,...(d.cuts||[])].some(c=>c.shots?.some(z=>z.poseId===x.id)))throw Error('Mișcarea este folosită într-un montaj. Dezactivează Pose acolo mai întâi.');
 if(!confirm('Scoți „'+x.name+'” din bibliotecă? Fișierul original rămâne pe disc.'))return;
 d.motionLibrary.splice(i,1)
 }else{
 if(!s||s.pendingWan)throw Error('Selectează o scenă fără randare în curs.');
 if(k==='off')delete s.poseId;
 else if(k==='use'){
 if(!sourcePhoto(s))throw Error('Alege mai întâi fotografia personajului.');
 await mdCheck();
 if(d!==doc||s!==d.shots[shot])return;
 if(!['h3','ref'].includes(s.engine)){if(!confirm('Schimbi scena pe MiniMax H3 FL2VA, 20 pași, pentru Pose?'))return;s.engine='h3';s.steps=20}
 s.poseId=x.id;s.seconds=Math.max(1,Math.round(x.end-x.start));
 mdNote('Pose activ. Durata scenei a fost adaptată. Pentru rezultate naturale folosește un ghid de 5–15 s la 24 fps.')
 }else return
 }
 clearTimeout(timer);timer=null;await save();render(page)
}
main.addEventListener('toggle',e=>{if(e.target.id==='motionDirector')mdOpen=e.target.open},true);
main.addEventListener('click',e=>{const b=e.target.closest('[data-md]');if(!b)return;e.stopPropagation();mdAction(b.dataset.md).catch(err=>mdNote(err.message))},true);
main.addEventListener('input',e=>{const t=e.target,k=t.dataset.mdfield;if(!k||!mdDraft)return;mdDraft[k]=t.type==='checkbox'?t.checked:t.type==='number'?t.valueAsNumber:t.value;drawMotion($('#mdPlayer'))});
async function mdGraph(g,id){
 if(!id)return g;
 const x=doc.motionLibrary?.find(m=>m.id===id);
 if(!x)throw Error('Referința Pose lipsește. Alege altă mișcare.');
 mdRange(x);await mdCheck();
 const {width,height,length}=g[6].inputs;
 await mdInput(g,x,width,height,length);
 g[48]=node('SDPoseDrawKeypoints',{keypoints:['47',0],draw_body:true,draw_head:true,draw_hands:x.hands,draw_face:x.face,draw_feet:x.feet,stick_width:4,face_point_size:2,score_threshold:.5});
 g[49]=node('ModelPatchLoader',{name:funModel});
 g[50]=node('MiniMaxH3FunControlNetApply',{model:g[14].inputs.model,model_patch:['49',0],vae:['3',0],control_video:['48',0],strength:x.strength,start_percent:0,end_percent:1});
 g[12].inputs.model=g[14].inputs.model=['50',0];
 return g
}
async function mdInput(g,x,width,height,length){
  const response=await api.fetchApi(fileURL(x.file));
  if(!response.ok)throw Error('Fișierul de mișcare nu mai este disponibil.');
 const form=new FormData();form.append('image',await response.blob(),'altera-motion-'+x.file);form.append('type','input');
 const uploaded=await req('/upload/image',{method:'POST',body:form});
 g[41]=node('LoadVideo',{file:uploaded.name});
 g[42]=node('Video Slice',{video:['41',0],start_time:x.start,duration:x.end-x.start,strict_duration:false});
 g[43]=node('VideoFrameSample',{video:['42',0],num_frames:length,strategy:'uniform',seed:0});
 g[44]=node('GetVideoComponents',{video:['43',0]});
 g[45]=node('ImageScale',{image:['44',0],width,height,upscale_method:'area',crop:'center'});
 g[46]=node('CheckpointLoaderSimple',{ckpt_name:poseModel});
 g[47]=node('SDPoseKeypointExtractor',{model:['46',0],vae:['46',2],image:['45',0],batch_size:1});
 return g
}

function videoDrop(s){
 const k=s&&sourcePhoto(s);
 return '<div id="videoDrop" style="display:flex;flex-wrap:wrap;align-items:center;gap:12px;border:1px dashed #aa936f;border-radius:14px;padding:14px;margin:12px 0;background:#b5956010">'+
 (k?'<img alt="Sursa scenei" style="width:64px;height:76px;object-fit:contain;border-radius:7px" src="'+safe(img(k))+'">':'')+
 '<div style="flex:1;min-width:190px"><strong>Imagine de pornire</strong><br>Trage aici sau lipește cu Ctrl + V · PNG, JPG, WebP<br><small>'+(!s||s.pendingWan?'Se creează o scenă nouă.':'Prima imagine schimbă sursa scenei '+(shot+1)+'. Restul adaugă scene.'+(s.key.endsWith('.mp4')?' Clipul rămâne până la regenerare.':''))+'</small></div>'+
 (s&&!s.pendingWan?'<button type="button" class="cta" data-vpick="current">Încarcă în scena curentă</button>':'')+
 '<button type="button" class="'+(s&&!s.pendingWan?'soft':'cta')+'" data-vpick="new">＋ Scene din imagini</button></div>'
}
function setVideoImage(s,k){
 s.sourcePhoto=k;
 if(k&&!s.key.endsWith('.mp4')){s.key=k;delete s.original;delete s.originalQc}
}
function videoFiles(files,newOnly=false){
 if(!files.length||running||page!==5||!doc)return;
 const d=doc,s=d.shots[shot],items=Array.from(files);
 if(items.some(f=>!/^image\/(png|jpeg|webp)$/i.test(f.type)))return flash('Alege imagini PNG, JPG sau WebP.');
 return job(async()=>{
 const loaded=[];
 for(const f of items){
 flash('Import imagine '+(loaded.length+1)+' / '+items.length);
 const {key}=await req('/altera/images',{method:'POST',body:f});
 if(!key)throw Error('Imaginea nu a putut fi importată.');
 loaded.push({key,name:f.name||'Fotografie'});
 }
 if(doc!==d||d.shots[shot]!==s)throw Error('Scena s-a schimbat. Reia importul.');
 const replace=s&&!newOnly&&!s.pendingWan,first=replace?shot:d.shots.length;
 for(const p of loaded){
 if(!d.photos.some(a=>a.key===p.key))d.photos.unshift(p);
 if(replace&&p===loaded[0])setVideoImage(s,p.key);
 else addShot(p.key,p.name,s?.seconds||4);
 }
 shot=first;flash('Imagini importate · '+loaded.length)
 })
}
main.addEventListener('click',e=>{
 const b=e.target.closest('[data-vpick]');if(!b)return;
 e.stopPropagation();
 const input=document.createElement('input');
 input.type='file';input.multiple=true;input.accept='image/png,image/jpeg,image/webp';
 input.onchange=()=>videoFiles(input.files,b.dataset.vpick==='new');input.click()
},true);
for(const type of ['dragover','dragleave','drop','paste'])window.addEventListener(type,e=>{
 if(!panel.open||page!==5||!doc)return;
 const box=main.querySelector('#videoDrop');if(!box)return;
 if(type==='paste'){
 const files=Array.from(e.clipboardData?.files||[]).filter(f=>f.type.startsWith('image/'));
 if(!files.length)return;
 e.preventDefault();e.stopImmediatePropagation();videoFiles(files);return
 }
 if(type!=='dragleave'&&!Array.from(e.dataTransfer?.types||[]).includes('Files'))return;
 e.preventDefault();e.stopImmediatePropagation();
 box.style.background=type==='dragover'?'#b5956044':'#b5956010';
 if(type==='drop'&&e.composedPath().some(el=>el.dataset?.mdzone!==undefined)){mdFile(e.dataTransfer.files[0]);return}
 if(type==='drop')videoFiles(e.dataTransfer.files,e.composedPath().some(el=>el.dataset?.vpick==='new'))
},true);

function videoPanel(s){
 const m=s.engine||'wan',duration=Math.max(1,Math.min(30,Math.round(s.seconds))),steps=Number(s.steps||types[m]);
 const key=sourcePhoto(s),video=s.key.endsWith('.mp4');
 const info=[movieModels[m],duration+' s',steps+' pași',fpsFor(m)+' fps',framesFor(m,duration)+' cadre'].join(' · ');
 return '<div class="ccbox studio-engine"><div><h2>Generare video · scena '+(shot+1)+' · '+safe(s.name)+'</h2>'+row(act('prev','← Anterior')+act('next','Următor →')+(video?'<a download href="'+safe(img(s.key))+'">Descarcă clipul original</a>':''))+'<div class="duo">'+field('s.engine','Model video','',Object.entries(movieModels),m)+field('s.seconds','Durată video · secunde','',range(1,30),String(duration))+'</div><div class="duo">'+field('s.steps','Pași · Steps','',stepList,String(steps))+field('s.size','Rezoluție','',[['auto','Automat · sursă'],['384x672','384 × 672'],['448x800','448 × 800'],['576x1024','576 × 1024'],['672x384','672 × 384'],['800x448','800 × 448'],['512x512','512 × 512']],s.size||'auto')+'</div>'+
 '<div class="duo">'+field('s.seed',s.lastSeed!=null?'Seed · ultimul '+Number(s.lastSeed):'Seed · gol = aleatoriu','number',null,s.seed??'')+field('s.sourcePhoto','Imagine inițială','',[['','Selectează o fotografie'],...collection().filter(p=>!p.key.endsWith('.mp4')).map(p=>[p.key,p.name])],key||'')+'</div>'+
 (s.productRefs?.length?'<p>Referințe de produs · H3 REF2VA</p>'+shelf(s.productRefs.map((k,i)=>frame(k,'Produs '+(i+1),'preview:'+k)).join('')):'')+
 field('s.motion','Acțiune, cameră și sunet','area',null,s.motion||'')+
 '<p>'+info+'</p><p>'+(m==='wan'?'LightX2V activ la 4 pași. Pentru modelul de bază folosește 20–30 de pași.':m==='ltx'?'LTX 2.3 Distilled · 8 pași recomandați.':'MiniMax H3 · encoder 32B · necesită mult RAM. Durata se aliniază la grila modelului. '+(m==='ref'&&steps===4?'Turbo REF2VA activ.':'Model de bază fără LoRA.'))+(duration>5||s.size?.includes('1024')?' Risc de memorie insuficientă pe 12 GB.':'')+'</p>'+
 row(s.pendingWan?act('resume','Preia rezultatul')+act('detach','Renunță la preluare'):act('ai:motion','Propune mișcare')+act('wan',video?'Regenerează din fotografie':'Animează scena',true)+act('applyAll','Aplică setările tuturor scenelor')+graphBtn('movie'))+
 (video&&s.original?act('original','Revino la fotografie'):'')+'</div><div class="engine-view"><div class="portrait">'+media(video?s.key:key||s.key)+'</div><p>'+(video?'Clip curent':'Imagine inițială')+'</p>'+(video&&key?'<details><summary>Vezi fotografia pentru regenerare</summary><div class="portrait">'+media(key)+'</div></details>':'')+'</div></div>'
}
function sourcePhoto(s){
 if(s.sourcePhoto)return s.sourcePhoto;
 if(!s.key.endsWith('.mp4'))return s.key;
 const source=s.original||doc.photos.find(a=>a.key===s.key)?.source;
 return source&&!source.endsWith('.mp4')?source:''
}
const hClip='MiniMax-H3\\qwen3vl_32b_minimax_h3_int8_convrot.comfy.safetensors';
const node=(class_type,inputs)=>({class_type,inputs});
const unet=name=>node('UNETLoader',{unet_name:name+'.safetensors',weight_dtype:'default'});
const vaeNode=name=>node('VAELoader',{vae_name:name+'.safetensors'});
const miniClip=()=>node('CLIPLoader',{clip_name:hClip,type:'minimax',device:'default'});
function photoSettings(g,engine,steps,size){
 g[6].inputs.steps=Number(steps);
 if(engine!=='h3'){g[5].inputs.resolution=Number(size);return g}
 g[1]=unet('minimax_h3_image_pruned_int8_convrot');g[2]=miniClip();g[3]=vaeNode('minimax_h3_image_vae_fp16');
 const old=g[5].inputs;
 const prompt=old.prompt.replace(/<image(\d+)>/g,'<Picture $1>');
 const refs=Object.fromEntries(Object.entries(old).filter(([k])=>k.startsWith('images.')));
 g[5]=node('MiniMaxH3ImageConditioning',{clip:['2',0],vae:['3',0],prompt,width:Math.round(Number(size)*.75/32)*32,height:Number(size),...refs});
 g[15]=node('ConditioningZeroOut',{conditioning:['5',0]});
 Object.assign(g[6].inputs,{negative:['15',0],latent_image:['5',1]});
 return g
}
function altVideo(m,img,text,width,height,seconds,steps,seed){
 const g={1:node('LoadImage',{image:img})},ltx=m==='ltx',ref=m==='ref',length=framesFor(m,seconds);
 const add=(id,t,inputs)=>{g[id]=node(t,inputs);return [String(id),0]};
 let model=['2',0],cond,latent,sigmas;
 if(ltx){
 g[2]=unet('ltx-2.3-22b-distilled-1.1_transformer_only_fp8_scaled');
 g[3]=vaeNode('LTX23_video_vae_bf16');g[4]=vaeNode('LTX23_audio_vae_bf16');
 const clip=add(5,'DualCLIPLoader',{clip_name1:'gemma_3_12B_it_fp8_e4m3fn.safetensors',clip_name2:'ltx-2.3_text_projection_bf16.safetensors',type:'ltxv',device:'default'});
 const pos=add(6,'CLIPTextEncode',{clip,text}),neg=add(7,'ConditioningZeroOut',{conditioning:pos});
 cond=add(8,'LTXVConditioning',{positive:pos,negative:neg,frame_rate:24});
 const vid=add(9,'LTXVImgToVideo',{positive:cond,negative:['8',1],vae:['3',0],image:['1',0],width,height,length,batch_size:1,strength:1});
 cond=vid;
 const audio=add(10,'LTXVEmptyLatentAudio',{frames_number:length,frame_rate:24,batch_size:1,audio_vae:['4',0]});
 latent=add(11,'LTXVConcatAVLatent',{video_latent:['9',2],audio_latent:audio});
 sigmas=steps===8?add(12,'ManualSigmas',{sigmas:'1,0.99375,0.9875,0.98125,0.975,0.909375,0.725,0.421875,0'}):add(12,'LTXVScheduler',{steps,max_shift:2.05,base_shift:.95,stretch:true,terminal:.1,latent:['9',2]})
 }else{
 g[2]=unet('minimax_h3_'+(ref?'ref':'fl')+'2va_pruned_int8_convrot');
 g[3]=vaeNode('minimax_h3_video_vae_int8_convrot');g[4]=vaeNode('minimax_h3_audio_vae_fp32');g[5]=miniClip();
 const input={clip:['5',0],vae:['3',0],width,height,length,prompt:text};
 cond=ref?add(6,'MiniMaxH3ReferenceToVideo',{...input,ref_image_size:'match','ref_images.ref_image_1':['1',0]}):add(6,'MiniMaxH3ImageToVideo',{...input,first_frame:['1',0]});
 latent=['6',1];
 if(ref&&steps===4)model=add(7,'LoraLoaderModelOnly',{model,lora_name:'minimax_h3_ref2v_turbo_4step_v0.1_comfyui_bf16.safetensors',strength_model:1});
 sigmas=add(12,'BasicScheduler',{model,scheduler:'simple',steps,denoise:1})
 }
 const noise=add(13,'RandomNoise',{noise_seed:seed}),guider=add(14,'BasicGuider',{model,conditioning:cond}),sampler=add(15,'KSamplerSelect',{sampler_name:ltx?'euler':'res_multistep'});
 const av=add(16,'SamplerCustomAdvanced',{noise,guider,sampler,sigmas,latent_image:latent});
 const samples=add(17,'LTXVSeparateAVLatent',{av_latent:av});
 const audio=ltx?add(18,'LTXVAudioVAEDecode',{samples:['17',1],audio_vae:['4',0]}):add(18,'VAEDecodeAudio',{samples:['17',1],vae:['4',0]});
 const images=ltx?add(20,'VAEDecodeTiled',{samples,vae:['3',0],tile_size:384,overlap:64,temporal_size:64,temporal_overlap:8}):add(20,'VAEDecode',{samples,vae:['3',0]});
 const video=add(21,'CreateVideo',{images,audio,fps:24});
 add(22,'SaveVideo',{video,filename_prefix:'ALTERA/Motion',format:'mp4','format.codec':'h264'});
 return g
}

async function motionGraph(key,text,seconds,seed,settings={}){
 const res=await api.fetchApi('/altera/images/'+key);
 if(!res.ok)throw Error('Imagine indisponibilă');
 const data=new FormData(),blob=await res.blob();
 data.append('image',blob,'altera-'+key+'.png');data.append('type','input');
 const upload=await req('/upload/image',{method:'POST',body:data});
 const bitmap=await createImageBitmap(blob),aspect=bitmap.width/bitmap.height;bitmap.close();
 const width=Math.min(832,Math.max(256,Math.round(Math.sqrt(344064*aspect)/16)*16));
 const height=Math.min(832,Math.max(256,Math.round(width/aspect/16)*16));
 const m=settings.engine||'wan',steps=Number(settings.steps||types[m]);
 const [w,h]=settings.size&&settings.size!=='auto'?settings.size.split('x').map(Number):m==='wan'?[width,height]:[width,height].map(v=>Math.round(v/32)*32);
 if(settings.poseId&&!['ref','h3'].includes(m))throw Error('Pose necesită MiniMax H3. Dezactivează Pose sau alege MiniMax.');
 if(settings.productRefs?.length&&m!=='ref')throw Error('Demonstrația cu referințe de produs necesită MiniMax H3 REF2VA.');
 if(m!=='wan'){
 const g=altVideo(m,upload.name,text,w,h,seconds,steps,seed);
 if(m==='ltx'){
 const field=(await req('/object_info/DualCLIPLoader')).DualCLIPLoader.input.required.clip_name1;
 const choices=field[1]?.options||field[0];
 const scaled='gemma_3_12B_it_fp8_scaled.safetensors';
 if(!choices.includes(g[5].inputs.clip_name1)&&choices.includes(scaled))g[5].inputs.clip_name1=scaled;
 }
 for(const [i,k] of (settings.productRefs||[]).slice(0,3).entries()){
 const res=await api.fetchApi('/altera/images/'+k);
 if(!res.ok)throw Error('Lipsește referința produsului '+(i+1));
 const form=new FormData();form.append('image',await res.blob(),'altera-product-'+k+'.png');form.append('type','input');
 const image=await req('/upload/image',{method:'POST',body:form});
 g[32+i]=node('LoadImage',{image:image.name});
 g[6].inputs['ref_images.ref_image_'+(i+2)]=[String(32+i),0]
 }
 return mdGraph(g,settings.poseId)
 }
 const g={"1":{"class_type":"LoadImage","inputs":{"image":""}},"2":{"class_type":"VAELoader","inputs":{"vae_name":"wan_2.1_vae.safetensors"}},"3":{"class_type":"CLIPLoader","inputs":{"clip_name":"umt5_xxl_fp8_e4m3fn_scaled.safetensors","type":"wan","device":"default"}},"4":{"class_type":"CLIPTextEncode","inputs":{"clip":["3",0],"text":""}},"5":{"class_type":"CLIPTextEncode","inputs":{"clip":["3",0],"text":"cut, zoom, morphing, rigid still photo, distorted fingers, changing clothes, text, watermarks"}},"6":{"class_type":"WanImageToVideo","inputs":{"positive":["4",0],"negative":["5",0],"vae":["2",0],"width":464,"height":832,"length":65,"batch_size":1,"start_image":["1",0]}},"10":{"class_type":"UNETLoader","inputs":{"unet_name":"wan2.2_i2v_high_noise_14B_fp8_scaled.safetensors","weight_dtype":"default"}},"11":{"class_type":"LoraLoaderModelOnly","inputs":{"model":["10",0],"lora_name":"wan2.2_i2v_lightx2v_4steps_lora_v1_high_noise.safetensors","strength_model":1}},"12":{"class_type":"ModelSamplingSD3","inputs":{"model":["11",0],"shift":5}},"13":{"class_type":"KSamplerAdvanced","inputs":{"model":["12",0],"add_noise":"enable","noise_seed":810287,"steps":4,"cfg":1,"sampler_name":"euler","scheduler":"simple","positive":["6",0],"negative":["6",1],"latent_image":["6",2],"start_at_step":0,"end_at_step":2,"return_with_leftover_noise":"enable"}},"14":{"class_type":"UNETLoader","inputs":{"unet_name":"wan2.2_i2v_low_noise_14B_fp8_scaled.safetensors","weight_dtype":"default"}},"15":{"class_type":"LoraLoaderModelOnly","inputs":{"model":["14",0],"lora_name":"wan2.2_i2v_lightx2v_4steps_lora_v1_low_noise.safetensors","strength_model":1}},"16":{"class_type":"ModelSamplingSD3","inputs":{"model":["15",0],"shift":5}},"17":{"class_type":"KSamplerAdvanced","inputs":{"model":["16",0],"add_noise":"disable","noise_seed":810287,"steps":4,"cfg":1,"sampler_name":"euler","scheduler":"simple","positive":["6",0],"negative":["6",1],"latent_image":["13",0],"start_at_step":2,"end_at_step":4,"return_with_leftover_noise":"disable"}},"20":{"class_type":"VAEDecodeTiled","inputs":{"samples":["17",0],"vae":["2",0],"tile_size":256,"overlap":64,"temporal_size":32,"temporal_overlap":8}}};
 g[1].inputs.image=upload.name;
 g[4].inputs.text='One continuous realistic shot, preserve facial identity, outfit, accessories and setting. '+text;
 Object.assign(g[6].inputs,{width:w,height:h,length:seconds*16+1});
 const split=Math.ceil(steps/2);
 Object.assign(g[13].inputs,{steps,end_at_step:split});
 Object.assign(g[17].inputs,{steps,start_at_step:split,end_at_step:steps});
 if(steps!==4){g[12].inputs.model=['10',0];g[16].inputs.model=['14',0];delete g[11];delete g[15];g[13].inputs.cfg=g[17].inputs.cfg=3.5}
 for(const node of [13,17])g[node].inputs.noise_seed=seed;
 g[21]={class_type:'CreateVideo',inputs:{images:['20',0],fps:16}};
 g[22]={class_type:'SaveVideo',inputs:{video:['21',0],filename_prefix:'ALTERA/Motion',format:'mp4','format.codec':'h264'}};
 return g;
}
async function renderTimeline(){
 const d=doc;
 if(d.shots.some(s=>s.pendingWan))throw Error('Preia mai întâi rezultatele în așteptare.');
 const {file}=await req('/altera/render/'+owner,json({shots:d.shots,format:d.format,audio:d.audio}));
 d.exports.unshift(file);d.content=file;
}
async function runSequence(){
 const d=doc;
 for(let i=0;i<d.shots.length;i++){
 const s=d.shots[i];shot=i;
 if(s.pendingWan)await resumeWan(s);
 else if(!s.key.endsWith('.mp4')){await animateShot();if(!s.key.endsWith('.mp4'))return}
 await save();
 if(d.autoQc==='on'&&!s.originalQc){
 d.preview=s.key;await autoTrack(false);
 s.originalQc=s.key;s.key=d.preview;await save()
 }
 }
 await renderTimeline()
}
async function animateShot(){
 const d=doc,s=d.shots[shot],key=sourcePhoto(s);if(s?.pendingWan)throw Error('Există deja o generare pentru acest cadru.');
 if(!key||key.endsWith('.mp4'))throw Error('Selectează o fotografie în storyboard.');
 const seconds=Math.max(1,Math.min(30,Math.round(s.seconds))),seed=pickSeed(s.seed),engine=s.engine||'wan';
 const settings={engine,steps:Number(s.steps||types[engine]),size:s.size||'auto',productRefs:s.productRefs,poseId:s.poseId};
 if((seconds>5||settings.size.includes('1024'))&&!confirm('Durata sau rezoluția poate depăși 12 GB VRAM. Continui?'))return;
 const text=s.motion||defaultMotion;
 const graph=await motionGraph(key,text,seconds,seed,settings);
 const {prompt_id:id}=await req('/prompt',json({prompt:graph,client_id:api.clientId}));followJob(id,graph);
 s.pendingWan={id,key,seconds,seed,text,settings,previous:s.key};await save();
 await resumeWan(s)
}
async function resumeWan(s){
 const d=doc,{id,key,seconds,seed,text,settings={engine:'wan',steps:4},previous=key}=s.pendingWan,engineLabel=movieModels[settings.engine];if(!progressByJob.has(id))followJob(id);const started=Date.now();
 for(let i=0;i<1800;i++){
 const h=(await req('/history/'+id))[id];
 if(!h&&(i%20===0||(!progressByJob.get(id)?.node&&i%3===0))){
 const q=await req('/queue');
 const pos=q.queue_pending.findIndex(a=>a[1]===id);progressByJob.get(id).queue=q.queue_running.some(a=>a[1]===id)?'Execuție activă în ComfyUI':pos>=0?'În coadă · poziția '+(pos+1):'Verific rezultatul';
 if(![...q.queue_pending,...q.queue_running].some(entry=>entry[1]===id)&&i>0)throw Error('Generarea nu mai apare în coadă. Încearcă Preia rezultatul sau renunță la preluare.')
 }
 if(!h){flash(engineLabel+' · '+settings.steps+' pași · '+seconds+' s video · Procesare '+Math.floor((Date.now()-started)/60000)+' min '+(Math.floor((Date.now()-started)/1000)%60)+' s'+progressFor(id));await new Promise(r=>setTimeout(r,2000));continue}
 const output=h.outputs?.[22];
 const video=Object.values(output||{}).flat().find(v=>v?.filename?.endsWith('.mp4'));
 if(!video){delete s.pendingWan;await save();throw Error(engineLabel+' · '+jobError(h))}
 const res=await api.fetchApi('/view?'+new URLSearchParams({filename:video.filename,type:'output',subfolder:video.subfolder||''}));
 if(!res.ok)throw Error('Nu am putut citi clipul.');
 const {file}=await req('/altera/media/mp4',{method:'POST',body:await res.blob()});
 d.photos.unshift({name:engineLabel+' · '+s.name,key:file,seed,source:key,prompt:text,settings});
 if(s.key===previous){Object.assign(s,{key:file,seconds:video.metadata?.duration>0&&video.metadata.duration<=30?video.metadata.duration:seconds,original:key,sourcePhoto:key,lastSeed:seed});delete s.originalQc}
 delete s.pendingWan;d.preview=file;return
 }
 throw Error('Verifică istoricul și reia preluarea clipului.')
}

const tool=payload=>req('/altera/tools/'+owner,json(payload));
const cleanPhotos=d=>d.photos.filter(p=>!d.maskTests?.some(m=>m.after===p.key&&m.objects));
function saveLook(d){
 const snapshot={};
 for(const k of ['angle','light','face','scene','wardrobe','location','product','layout'])snapshot[k]=structuredClone(d[k]??'');
 (d.looks??=[]).unshift({name:d.lookName||'Cadru '+((d.looks?.length||0)+1),snapshot});
 d.lookName=''
}
function memoryUI(d){
 return '<h2>Memorie vizuală</h2>'+field('lookName','Nume combinație')+act('remember','Salvează ținuta, locația și scena')+(d.looks||[]).map((a,i)=>row(act('recall:'+i,safe(a.name))+act('forget:'+i,'Șterge'))).join('')
}
function studioLayout(d){
 const l=d.layout;
 return '<h2>Blender · platou foto</h2>'+field('location','Fundal','',choices(8))+'<p>Folosește un decor gol. Camera privește un manechin 3D în fața unei fotografii plane. Rotirea camerei nu reconstruiește decorul.</p>'+
 [['x','Poziția personajului · pași de 25 cm',-4,4,0],['depth','Distanța camerei · m',3,10,4],['yaw','Panoramare · grade',-45,45,0],['lens','Obiectiv · mm',24,85,50]].map(([k,t,min,max,v])=>field(k,t,'',Array.from({length:max-min+1},(_,i)=>String(min+i)),String(d[k]??v))).join('')+
 act('layout','Randează în Blender',true)+(l?'<div class="portrait">'+media(l.key)+'</div><p>'+safe(l.note)+'</p><a download href="'+api.apiURL('/altera/blend/'+l.key)+'">Descarcă scena .blend</a>'+row(act('applyLayout','Folosește compoziția în Foto')):'')
}
async function assistant(mode){
 const d=doc;
 const fields={life:'scene',scene:'scene',commercial:'script',caption:'caption',motion:'motion'};
 const task={life:'Write one candid English photo prompt inspired by the daily routine. Give an action and place.',scene:'Rewrite the current scene as a short English photo prompt. Keep all requested details.',commercial:'Write exactly five UGC shots in the language specified in commercial.language, one per line. No numbering. Only use approved claims. Never invent details or prices. Respect restrictions.',caption:'Write one natural Romanian social media caption, no unsupported claims.',motion:'Write one English sentence of 20 words describing ONLY gentle movement and camera motion. Never introduce objects, props, locations, appearance or products. Preserve all visible details.'};
 const context={character:profile.name,age:profile.age,story:profile.story,city:d.city,occupation:d.job,habits:d.habits,voice:d.voice,journal:d.journal,place:assetBy(d.location)?.name,clothes:d.wardrobe.map(k=>assetBy(k)?.name),product:assetBy(d.product)?.name,commercial:adFacts(assetBy(d.product)),benefit:d.benefit,audience:d.audience,cta:d.cta,scene:d.scene,shot:d.shots[shot]?.name,title:d.title,topic:d.topic};
 const target=mode==='motion'?d.shots[shot]:d,k=fields[mode];
 if(target[k]&&!confirm('Înlocuiești textul existent cu propunerea locală?'))return;
 flash('Ollama · Llama 3.1 pe CPU…');
 const {text}=await tool({mode:'assistant',prompt:task[mode]+' Return only the result. Preserve the same adult person and age. Context: '+JSON.stringify(mode==='motion'?{shot:context.shot}:context)});
 if(!text)throw Error('Răspuns gol.');
 target[k]=text.replace(/^"|"$/g,"");
 if(mode==='life')render(3)
}
async function generateFrame(links,description,override){
 const seed=pickSeed(doc.photoSeed),graph=await photoGraph(links,description,seed);
 if(override)graph[5].inputs.prompt=override;
 photoSettings(graph,doc.photoEngine||'qwen',doc.photoSteps||25,doc.photoSize||928);
 const {prompt_id:id}=await req('/prompt',json({prompt:graph,client_id:api.clientId}));followJob(id,graph);
 for(let i=0;i<1200;i++){
 await new Promise(r=>setTimeout(r,2000));const h=(await req('/history/'+id))[id];
 if(!h){flash(photoModels[doc.photoEngine||'qwen']+' · '+(i+1)*2+' s'+progressFor(id));continue}
 const im=h.outputs?.[7]?.images?.[0];if(!im)throw Error(jobError(h));
 const res=await api.fetchApi('/view?'+new URLSearchParams(im));if(!res.ok)throw Error('Rezultat indisponibil.');
 const {key}=await req('/altera/images',{method:'POST',body:await res.blob()});
 return {key,seed,prompt:graph[5].inputs.prompt,engine:doc.photoEngine||'qwen',steps:graph[6].inputs.steps}
 }
 throw Error('Verifică istoricul ComfyUI.')
}
async function makeAsset(group){
 const d=doc,key=d.maskTests?.find(t=>t.after===d.preview)?.before||d.preview;
 if(!key||key.endsWith('.mp4'))throw Error('Selectează o fotografie.');
 const what=group===8?'Remove all people, belongings and foreground products. Reconstruct the empty background naturally, preserving the architecture, lighting and perspective.':'Isolate only this garment or accessory: '+d.itemName+'. Show the exact single product centered on white, no human, no typography. Preserve cut, color, print and details.';
 if(group===7&&!d.itemName?.trim())throw Error('Descrie articolul de extras.');
 const result=await generateFrame([{key}],'','Edit <image1>. '+what);
 d.assets.unshift({...result,name:group===8?(d.name8||'Decor '+(d.assets.length+1)):d.itemName,group,info:'Qwen · reconstrucție din fotografie',source:key});
 if(group===8)d.location=result.key;
 render(group)
}
function photoPlan(){
 const d=doc,face=profile.refs.find(r=>r.key===d.face)||profile.refs[0];if(!face)throw Error('Adaugă o referință în Personaj.');
 const product=assetBy(d.product),layout=d.layout?.active&&d.layout.source===d.location?d.layout:null;
 const queue=[];
 if(d.location)queue.push({key:layout?.key||d.location,role:layout?'Replace the green mannequin with the person, matching framing and background from':'Use only the background from'});
 const worn=d.wardrobe.map(assetBy).filter(a=>a&&!(product?.wear&&product.sku&&a.parentSku===product.sku));
 if(product)worn.push(product);
 for(const a of worn){
 const role=({anklet:'Wear the anklet on one visible ankle',necklace:'Replace necklaces with the necklace',wrist:'Wear on wrist',ear:'Wear earrings',hold:'Hold the product',wear:'Wear the garment'})[a.kind]||(a.wear||a.group===7?'Wear the clothing or accessory':'Hold the product');
 queue.push({key:a.key,role:role+' ('+a.name+') from'})
 }
 const scene=[d.angle,d.light,d.scene].filter(Boolean).join('. ');
 return {face,queue,scene}
}
async function createPhoto(){
 const d=doc,{face,queue,scene}=photoPlan();let base=face;
 do{
 const links=[base,...queue.splice(0,2)];
 const result=await generateFrame(links,base===face?scene:'Apply only the new items. Preserve framing, pose, face, background, previous garments and other products. '+scene);
 d.photos.unshift({...result,name:(queue.length?'Etapă ':'Foto ')+(d.photos.length+1),sources:links.map(v=>v.key)});d.preview=result.key;base=result;
 if(queue.length)await save()
 }while(queue.length)
}
function exportCalendar(d){
 const escape=v=>String(v||'').replaceAll('\\','\\\\').replaceAll('\n','\\n').replaceAll(',','\\,').replaceAll(';','\\;');
 const stamp=new Date().toISOString().replace(/[-:]|\.\d+/g,'');
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ALTERA Studio//RO',...d.events.flatMap((e,i)=>['BEGIN:VEVENT','UID:'+owner+'-'+i+'-'+e.date+'@altera.local','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+e.date.replaceAll('-',''),'SUMMARY:'+escape(e.channel+' · '+e.name),'DESCRIPTION:'+escape(e.caption),'END:VEVENT']),'END:VCALENDAR',''];
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/calendar'}));a.download='ALTERA.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function action(raw){
 if(running||!doc)return;
 const [cmd,arg]=raw.split(':'),i=+arg,d=doc,arr=d.shots,goods=assetBy(d.product),product=goods?.name||d.title||'produsul';
 let dest=page;
 switch(cmd){
  case 'vision':if((arg==='scene'&&d.scene||arg==='clothes'&&d.itemName)&&!confirm('Înlocuiești textul existent cu analiza imaginii?'))return;return job(async()=>{
 const key=arg==='product'?d.product:d.maskTests?.find(t=>t.after===d.preview)?.before||d.preview;
 if(!key||key.endsWith('.mp4'))throw Error('Selectează o fotografie.');
 flash('Qwen local · analiză vizuală pe CPU…');
 const r=await req('/altera/vision/'+owner,json({key,task:arg}));
 if(arg==='product'){
 if(!r.name||!r.info)throw Error('Lipsesc datele produsului.');
 draftCard(d,assetBy(key));d.productDraftKey=key;d.proposedName=String(r.name);d.proposedInfo=String(r.info)
 }else if(arg==='clothes'){
 if(!Array.isArray(r.items)||!r.items.length)throw Error('Nu am găsit articole.');
 d.itemName=r.items.slice(0,8).map(String).join('\n')
 }else if(r.scene)d.scene=String(r.scene)
 });
 case 'useBrief':{
 const c=goods?.commercial;if(!c)return;
 if((d.cta||d.benefit||d.audience)&&!confirm('Înlocuiești publicul, beneficiul și CTA din campanie?'))return;
 for(const k of ['audience','benefit','cta'])d[k]=c[k]||'';break}
 case 'productDemo':{
 if(!goods)return flash('Selectează produsul.');
 if(arr.some(s=>s.pendingWan))return flash('Finalizează generarea în curs.');
 const demo=demoShot(goods);if(!demo)return flash('Adaugă o fotografie a personajului și a produsului.');
 (d.cuts??=[]).unshift({name:d.timelineName||'Montaj principal',shots:d.shots,audio:d.audio||'',format:d.format});
 d.timelineName='Demo · '+profile.name+' · '+goods.sku;d.shots=[demo];d.audio='';d.format='9:16';shot=0;dest=5;break}
 case 'filterProducts':break;
 case 'clearProducts':d.productFilter='';break;
 case 'manualProduct':{
 const item=assetBy(arg);if(item?.group!==9)return;
 draftCard(d,item);d.product=item.key;d.productDraftKey=item.key;d.proposedName=item.name;d.proposedInfo=item.info||'';break}
 case 'editProduct':if(goods&&d.productDraftKey===goods.key&&d.proposedName.trim()){
 if(d.cardBase!==JSON.stringify(goods.commercial||{}))return flash('Redeschide fișa comercială actualizată.');
 const spec=Object.fromEntries(cKeys.map(k=>[k,String(d['card_'+k]||'').trim()]));
 if(spec.price&&!/^[0-9]{1,9}([.,][0-9]{1,2})?$/.test(spec.price))return flash('Preț invalid.');
 if([spec.link,spec.affiliate].some(v=>v&&!v.startsWith('https://')))return flash('Linkurile trebuie să înceapă cu https://');
 if(!confirm('Salvezi fișa comercială pentru toate personajele?'))return;
 goods.commercial=spec;for(const k of ['seller','source','market','currency'])goods[k]=spec[k];
 if(spec.price)goods.price=Number(spec.price.replace(',','.'));else delete goods.price;
 for(const k of cKeys)delete d['card_'+k];delete d.cardBase;
 goods.name=d.proposedName.trim();goods.info=d.proposedInfo;d.productDraftKey=''
 }break;
 case 'ai':return job(()=>assistant(arg));
 case 'remember':saveLook(d);break;
 case 'recall':{
 const l=d.looks[i].snapshot;
 if([...l.wardrobe,l.product,l.location].some(k=>k&&!assetBy(k)))return flash('O referință lipsește din colecție.');
 Object.assign(d,structuredClone(l));dest=3;break}
 case 'forget':if(confirm('Ștergi această combinație?'))d.looks.splice(i,1);break;
 case 'layout':return job(async()=>{
 if(!d.location)throw Error('Selectează un fundal.');
 const params={x:+(d.x??0),depth:+(d.depth??4),yaw:+(d.yaw??0),lens:+(d.lens??50)};
 const result=await tool({mode:'layout',key:d.location,...params});
 d.layout={...result,source:d.location,note:params.lens+' mm · '+params.depth+' m · '+params.yaw+'°',...params}
 });
 case 'applyLayout':d.location=d.layout.source;d.layout.active=true;dest=3;break;
 case 'noLayout':d.layout.active=false;break;
 case 'plate':return job(()=>makeAsset(8));
 case 'isolate':return job(async()=>{
 const names=(d.itemName||'').split('\n').map(x=>x.trim()).filter(Boolean);
 if(!names.length||names.length>8)throw Error('Completează 1–8 articole, câte unul pe linie.');
 const original=d.itemName;
 try{for(const name of names){d.itemName=name;await makeAsset(7);d.itemName=original;await save()}}finally{d.itemName=original}
 });
 case 'extract':return job(async()=>{
 const hit=d.maskTests.find(t=>t.after===d.preview),o=hit.objects[i];
 const {key}=await tool({mode:'extract',key:hit.before,mask:o.layer});
 d.assets.unshift({key,name:o.name+' · decupaj',group:7,info:'Decupaj din mască · verifică marginile',source:hit.before});render(7)
 });
 case 'frameAI':return job(async()=>{
 const s=arr[shot],prev=d.scene;
 try{d.scene=[s.name,s.motion].filter(Boolean).join('. ');await createPhoto();s.previousFrame=s.key;s.key=d.preview;delete s.sourcePhoto;delete s.original;delete s.originalQc}
 finally{d.scene=prev}
 });
 case 'restoreFrame':arr[shot].key=arr[shot].previousFrame;delete arr[shot].previousFrame;break;
 case 'newCut':case 'loadCut':{
 const name=cmd==='newCut'?(d.newCutName?.trim()||'Montaj '+((d.cuts?.length||0)+2)):'';
 if(cmd==='newCut'&&!name)return;
 const cuts=d.cuts??=[];
 const chosen=name?{name,shots:[],audio:'',format:'9:16'}:cuts.splice(i,1)[0];
 if(!chosen)return;
 cuts.unshift({name:d.timelineName||'Montaj principal',shots:d.shots,audio:d.audio||'',format:d.format});
 d.newCutName="";d.timelineName=chosen.name;d.shots=chosen.shots;d.audio=chosen.audio;d.format=chosen.format;shot=0;break}
 case 'applyAll':{
 if(!confirm('Aplici modelul, pașii, rezoluția și durata tuturor scenelor?'))return;
 const s=arr[shot];for(const a of arr)if(!a.pendingWan){Object.assign(a,{engine:s.engine||'wan',steps:s.steps||types[s.engine||'wan'],size:s.size||'auto',seconds:s.seconds});if(!['ref','h3'].includes(a.engine))delete a.poseId}break}
 case 'wan':return job(animateShot);
 case 'resume':return job(()=>resumeWan(arr[shot]));
 case 'detach':if(confirm('Renunți la preluare? Procesarea din ComfyUI nu va fi oprită.'))delete arr[shot].pendingWan;break;
 case 'original':arr[shot].key=arr[shot].original;break;
 case 'qc':return job(async()=>{
 const s=arr[shot];d.preview=s.key;
 if(!d.photos.some(p=>p.key===s.key)){d.photos.push({name:s.name,key:s.key});await save()}
 await autoTrack(false);
 s.originalQc=s.key;s.key=d.preview
 });
 case 'undoQc':arr[shot].key=arr[shot].originalQc;delete arr[shot].originalQc;break;
 case 'plan':d.content=d.exports[0];d.topic=d.title||profile.name;dest=6;break;
 case 'calendar':return exportCalendar(d);
 case 'episode':if(!d.episode?.trim())return flash('Completează episodul.');
 d.journal=[d.journal,new Date().toLocaleDateString('ro-RO')+' · '+d.episode].filter(Boolean).join('\n');d.scene=d.episode;d.episode='';dest=3;break;
 case 'toWardrobe':{
 const a=assetBy(arg);if(!a)return;
 if(d.assets.some(x=>x.group===7&&x.source===arg))return flash('Există deja în garderobă.');
 return job(async()=>{const r=await api.fetchApi('/altera/images/'+arg);if(!r.ok)throw Error('Lipsește referința.');
 const {key}=await req('/altera/images',{method:'POST',body:await r.blob()});
 d.assets.unshift({key,source:arg,name:a.name,group:7,kind:a.kind||'wear',info:a.info});render(7)})}
 case 'jewel':return job(()=>scanCatalog(true));case 'catalog':return job(scanCatalog);case 'autoFace':case 'autoSet':return job(()=>autoTrack(cmd==='autoSet'));case 'maskReview':return maskReview(d);case 'photo':return job(createPhoto);
 case 'asset':case 'clip':case 'sound':case 'still':return importAsset(cmd);
 case 'angleRef':{
 const a=d.assets.find(a=>a.views?.some(v=>v.key===arg));if(!a)return;
 const old=a.key;a.key=arg;d.product=arg;if(d.scanItem===old)d.scanItem=arg;for(const l of d.looks||[])if(l.snapshot.product===old)l.snapshot.product=arg;break}
 case 'use':case 'remove':{
 const a=assetBy(arg);if(!a)return;
 if(cmd==='remove'&&a.group===9)return flash('Fișă globală protejată.');if(cmd==='remove'){if(!confirm('Scoți referința din colecție? Fișierul rămâne pe disc.'))return;d.assets=d.assets.filter(v=>v.key!==arg)}
 if(a.group===7)d.wardrobe=d.wardrobe.includes(arg)||cmd==='remove'?d.wardrobe.filter(k=>k!==arg):[...d.wardrobe,arg];
 else{const field=a.group===8?'location':'product';d[field]=d[field]===arg?'':cmd==='remove'?d[field]:arg}
 break}
 case 'preview':d.catalogNote='';d.preview=arg;dest=3;break;
 case 'append':case 'add':{const k=(cmd==='append'?(d.maskTests?.find(t=>t.objects&&t.after===d.preview)?.before||d.preview):'')||cleanPhotos(d)[0]?.key||profile.refs[0]?.key;if(!k)return flash('Importă o fotografie.');addShot(k,'Cadru '+(arr.length+1));dest=5;break}
 case 'draft':if(d.script&&!confirm('Înlocuiești scenariul curent?'))return;
 d.script=['Introducere · '+(d.audience||profile.name),'Prezentare · '+product,'Demonstrație · '+(d.benefit||'Cum se folosește'), 'Detaliu · '+product,d.cta||'Descoperă '+product].join('\n');break;
 case 'story':{
 const lines=(d.script||'').split('\n').filter(s=>s.trim());if(!lines.length)return flash('Completează scenariul.');
 const pool=[...cleanPhotos(d),...profile.refs];if(!pool.length)return flash('Adaugă fotografii.');
 const start=arr.length;lines.forEach((s,j)=>addShot(j===3&&goods?goods.key:pool[j%pool.length].key,s,[3,4,5,3,5][j]||4));shot=start;dest=5;break}
 case 'shot':shot=i;break;
 case 'prev':case 'next':shot=Math.max(0,Math.min(arr.length-1,shot+(cmd==='prev'?-1:1)));break;
 case 'left':case 'right':{const x=shot+(cmd==='left'?-1:1);if(arr[x]){[arr[shot],arr[x]]=[arr[x],arr[shot]];shot=x}break}
 case 'drop':arr.splice(shot,1);shot=Math.max(0,shot-1);break;
 case 'mute':d.audio='';break;
 case 'export':if(!arr.length)return flash('Adaugă o scenă.');return job(renderTimeline);
 case 'sequence':{
 const count=arr.filter(s=>!s.key.endsWith('.mp4')).length;
 if(!arr.length)return flash('Adaugă o scenă.');
 if(!confirm('Procesezi '+count+' fotografii cu setările fiecărei scene și exporți montajul? Generarea poate dura mult.'+(d.autoQc==='on'?' Corecția feței se aplică și clipurilor existente.':'')))return;
 return job(runSequence)
 }
 case 'event':if(!d.date||!d.topic?.trim())return flash('Completează titlul și data.');
 d.events.push({name:d.topic,date:d.date,caption:d.caption,content:d.content,channel:d.channel});d.events.sort((a,b)=>a.date.localeCompare(b.date));d.topic=d.caption='';break;
 case 'done':d.events[i].done=!d.events[i].done;break;
 case 'del':if(confirm('Elimini această postare din calendar?'))d.events.splice(i,1);break
 }
 clearTimeout(timer);timer=null;save();render(dest)
}
main.addEventListener('input',e=>{
 const k=e.target.dataset.bind;if(!k||!doc)return;
 const v=e.target.value;if(k==='s.engine'){doc.shots[shot].steps=types[v];if(!['ref','h3'].includes(v))delete doc.shots[shot].poseId}if(k==='photoEngine')doc.photoSteps=v==='h3'?6:25;if(k==='s.key'){delete doc.shots[shot].sourcePhoto;delete doc.shots[shot].original;delete doc.shots[shot].originalQc}
 if(k==='s.sourcePhoto')setVideoImage(doc.shots[shot],v);else if(k.startsWith('s.'))doc.shots[shot][k.slice(2)]=k==='s.crop'?v==='crop':k==='s.seconds'?Math.min(30,Math.max(1,Number(v)||1)):v;
 else doc[k]=v;edit()
});
main.addEventListener('change',e=>{const k=e.target.dataset.bind;if(k&&['product','photoEngine','s.engine','s.steps','s.key','s.sourcePhoto','s.seconds','s.crop','s.size'].includes(k))render(page)});
function dashboard(){
 const d=doc,hero=(d?cleanPhotos(d):[]).find(x=>!x.key.endsWith('.mp4'))||profile.refs[0];
 main.innerHTML=home();if(!profile.id||!ready){main.innerHTML='<h1>ALTERA Studio</h1>'+jump(1,'Deschide Character Creator');return}
 if(!profile.id||!ready)return;
 avatar();
 const banner=$('.hero');
 if(!hero)banner.querySelector('.pic')?.remove();if(hero)banner.querySelector('.pic').outerHTML='<img class="bannerPhoto" src="'+url(hero.key)+'">';
 banner.querySelector('small').textContent='Proiect local · '+profile.name;
 banner.querySelector('h2').textContent=d?.title||'Proiect nou';
 banner.querySelector('p').textContent=(d?.shots.length||0)+' scene · '+(d?.photos.length||0)+' materiale';
 const panel=$('.strip');panel.innerHTML=d?shelf([...cleanPhotos(d),...profile.refs.map(a=>({...a,name:a.label})),...d.assets].slice(0,10).map(a=>frame(a.key,a.name,'preview:'+a.key)).join('')):'';
}

 function render(n){
 const old=page;
 if(old!==n&&timer){clearTimeout(timer);timer=null;if(doc)save()}
 page=n;
 ui.querySelectorAll('aside button').forEach(b=>b.classList.toggle('selected',+b.dataset.page===n&&!b.classList.contains('profile')));
 if(n===0)dashboard();
 else if(n===1)creator();
 else if(!profile.id)main.innerHTML='<h1>Salvează întâi personajul</h1>'+jump(1,'Personaj');
 else if(!doc||owner!==profile.id)main.textContent=notice||'Se încarcă…';
 else main.innerHTML=wrap(n,pageBody(n));
 if(n===4&&$('#autoResults')){loadBrands();autoPaint();autoRefresh()}if(n===5)attachMotion();if(old!==n)main.scrollTop=0
 }
let switchingGraph=false,openedGraph=null;

async function openStudioGraph(target='',examplePose=null){
 if(switchingGraph)return;
 switchingGraph=true;
 const say=t=>{if(page===1)status(t);else if($('#feedback'))flash(t);else{let p=$('#graphMessage');if(!p){p=document.createElement('p');p.id='graphMessage';main.prepend(p)}p.textContent=t}};
 try{
 const s=doc?.shots?.[shot],requested=target||(page===5&&s?'movie':page===1?(profile.refs.length?'identity':'portrait'):profile.refs.length?'photo':'portrait');
 let g,title,signature;
 const video=requested==='movie';
 if(video){
 const key=sourcePhoto(s);
 if(!key)throw Error('Selectează mai întâi o imagine inițială pentru generarea video.');
 const opts=examplePose?{engine:['ref','h3'].includes(s.engine)?s.engine:'h3',steps:['ref','h3'].includes(s.engine)?s.steps:20,size:s.size||'auto',poseId:examplePose.id}:s.pendingWan?.settings||{engine:s.engine||'wan',steps:Number(s.steps||types[s.engine||'wan']),size:s.size||'auto',productRefs:s.productRefs,poseId:s.poseId};
 const text=s.pendingWan?.text||s.motion||defaultMotion;
 const source=doc.photos.find(a=>a.key===s.key);
 const seed=s.pendingWan?.seed??(s.seed!==''&&s.seed!=null?pickSeed(s.seed):s.lastSeed??source?.seed??pickSeed(''));
 const seconds=examplePose?Math.max(1,Math.round(examplePose.end-examplePose.start)):Math.round(s.seconds);
 signature=JSON.stringify([owner,requested,shot,key,opts,seconds,text,s.seed,s.lastSeed,doc.motionLibrary?.find(x=>x.id===opts.poseId)]);
 title=movieModels[opts.engine]+' - '+(shot+1)+(opts.poseId?' - Pose':'');
 g=await motionGraph(key,text,seconds,seed,opts)
 }else if(requested==='portrait'){
 const text=profile.prompt?.trim()||generatePrompt(),seed=pickSeed(profile.seed);
 signature=JSON.stringify([owner,requested,ccConfig,text,profile.seed]);
 title='Portret - '+ccConfig.portrait;
 g=portraitGraph(text,seed)
 }else if(requested==='identity'){
 const ref=profile.refs[0],label=[...selected][0]||'Frontal';
 if(!ref)throw Error('Adaugă o referință de identitate.');
 const body=label.startsWith('Corp')&&profile.refs.slice(1).find(x=>x.label==='Corp întreg');
 signature=JSON.stringify([owner,requested,ccConfig,label,notes,ref.key,body?.key,profile.seed]);
 const staged=await photoGraph(body?[ref,body]:[ref],'',0);
 g=photoSettings(identity(staged[4].inputs.image,label,pickSeed(profile.seed),notes,body?staged[11].inputs.image:''),ccConfig.edit,ccConfig.editSteps,928);
 title='Identitate - '+label
 }else{
 if(!doc)throw Error('Așteaptă încărcarea proiectului.');
 const {face,queue,scene}=photoPlan(),seq=[face,...queue.slice(0,2)];
 signature=JSON.stringify([owner,requested,seq,queue,scene,doc.photoEngine,doc.photoSteps,doc.photoSize,doc.photoSeed]);
 title=photoModels[doc.photoEngine||'qwen']+(queue.length>2?' - toate etapele':'');
 g={};let offset=0;
 do{
 const links=[face,...queue.splice(0,2)];
 const description=offset?'Apply only the new items. Preserve framing, pose, face, background, previous garments and other products. '+scene:scene;
 const stage=photoSettings(await photoGraph(links,description,pickSeed(doc.photoSeed)),doc.photoEngine||'qwen',doc.photoSteps||25,doc.photoSize||928);
 for(const [id,n] of Object.entries(stage)){
 if(offset&&id==='4')continue;
 for(const [k,v] of Object.entries(n.inputs))if(Array.isArray(v))n.inputs[k]=[String(offset&&v[0]==='4'?offset-100+8:Number(v[0])+offset),v[1]];
 g[offset+Number(id)]=n
 }
 offset+=100
 }while(queue.length)
 }
 if(!target&&openedGraph?.signature===signature&&openedGraph.graph===app.rootGraph&&app.rootGraph.nodes?.length){mode(false);return}
 const name='ALTERA - '+title.replace(/[^\p{L}\p{N} .-]/gu,' ').trim()+' - '+Date.now().toString(36);
 if(!app.loadApiJson)throw Error('ComfyUI nu oferă importul grafului API.');
 await app.loadApiJson(structuredClone(g),name,{newWorkflow:true});
 if(!app.rootGraph?.nodes?.length)throw Error('Graful nu a putut fi deschis.');
 openedGraph={signature,graph:app.rootGraph};
 mode(false);
 const current=openedGraph;
 setTimeout(()=>{
 const c=app.canvas, nodes=current.graph?.nodes;
 if(current!==openedGraph||app.rootGraph!==current.graph||!nodes?.length||!c?.ds||!c.canvas)return;
 const {width:w,height:h}=c.canvas.getBoundingClientRect();
 if(w<160||h<200)return;
 const bounds=nodes.map(n=>[n.pos[0],n.pos[1]-36,n.pos[0]+n.size[0],n.pos[1]+n.size[1]]);
 const [l,t,r,b]=[0,1,2,3].map(i=>(i<2?Math.min:Math.max)(...bounds.map(a=>a[i])));
 const scale=Math.max(.1,Math.min(1,(w-90)/(r-l+80),(h-145)/(b-t+80)));
 if(!Number.isFinite(scale+l+t+r+b))return;
 c.ds.scale=scale;
 c.ds.offset[0]=(w/2+12)/scale-(l+r)/2;
 c.ds.offset[1]=(h/2+12)/scale-(t+b)/2;
 c.setDirty(true,true);
 },300);
 }catch(e){say('Noduri · '+e.message)}finally{switchingGraph=false}
}

function portraitGraph(text,seed){
 let graph=portrait(model,text,seed);graph[5].inputs.steps=Number(ccConfig.portraitSteps);
 if(ccConfig.portrait!=='xl'){
 graph=identity('','Frontal',seed);delete graph[4];delete graph[5].inputs['images.image_1'];graph[5].inputs.prompt=text;
 photoSettings(graph,ccConfig.portrait,ccConfig.portraitSteps,1024)}
return graph
}

 function mode(studio){
 if(studio&&!panel.open){panel.showModal();panel.querySelector('[data-mode="studio"]').focus()}
 if(!studio&&panel.open)panel.close();
 dock.hidden=studio;
 localStorage.setItem(key+'mode',studio?'studio':'nodes');
 }
 window.addEventListener('beforeunload',e=>{if((autoUGC.preview&&autoUGC.edited)||$('#brandEditor')||dirty||busy||running||changes||timer||unsaved.has(doc)){e.preventDefault();e.returnValue=''}});
 panel.oncancel=e=>{e.preventDefault();mode(false)};
 ui.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.graph){openStudioGraph(b.dataset.graph);return}
 if(b.dataset.act?.startsWith('auto')&&['autoStart','autoPlan','autoResume','autoImport','autoCheck','autoDirect','autoLoad'].includes(b.dataset.act.split(':')[0])){autoAction(...b.dataset.act.split(':'));return}if(b.dataset.act){action(b.dataset.act);return}
 if(running&&b.dataset.page)return flash('Așteaptă finalizarea procesării.');
 if(b.dataset.mode){if(b.dataset.mode==='nodes')return openStudioGraph();mode(true)}
 else if(b.dataset.page)render(+b.dataset.page);
 else if(b.dataset.asset){let i=+b.dataset.asset;
 main.innerHTML=`<button class="back" data-page="${page}">←　${tabs[page]}</button><h1>${items[i]}</h1><div class="detail">${thumb(i)}</div><p>Referință demonstrativă · Elara Vey</p><button class="cta" data-page="${i===0?1:i<7?7:i===7?9:8}">Vezi colecția</button>`;}
 });
 panel.addEventListener('keydown',e=>e.stopPropagation());
let updateState=null,updateBusy=false;
const updateButton=$('#updateButton'),updateBox=$('#updateBox'),updateText=$('#updateText');
function paintUpdate(note=''){
 const s=updateState;
 updateButton.textContent=s?.restart?(s.automatic?'Repornire…':'Repornire necesară'):s?.available?'Actualizare '+s.latest:'Actualizări';
 updateButton.classList.toggle('available',!!(s?.available||s?.restart));
 $('#updateCheck').disabled=updateBusy||!!s?.restart;
 $('#updateInstall').hidden=!s?.available||!!s?.restart;
 $('#updateInstall').disabled=updateBusy;
 $('#updateTitle').textContent='ALTERA Studio'+(s?.current?' · '+s.current:'');
 updateText.textContent=note||(s?.restart?(s.automatic?'Versiunea '+s.latest+' este instalată. ComfyUI repornește și fila se va reîncărca automat.':'Repornirea automată nu a reușit. Verifică serverul. Backup în Backups/Updates/'+s.backup):
 s?.available?'Versiunea '+s.latest+' este disponibilă pe GitHub. Se actualizează doar extensia. Personajele, produsele, proiectele și modelele rămân pe disc. ComfyUI va reporni automat, apoi fila se va reîncărca.':
 s?'Ai cea mai recentă versiune.':'Verificare GitHub…');
}
const returnKey=key+'afterUpdate';
function editing(){return !!(autoUGC.preview&&autoUGC.edited)||!!$('#brandEditor')||dirty||busy||running||changes||timer||unsaved.has(doc)||autoUGC.pending}
function updateLock(locked){
 $('.body').inert=locked;
 $('header').inert=locked;
 $('#updateClose').disabled=locked;
 if(locked)updateBox.hidden=false
}
async function waitForRestart(previous){
 const deadline=Date.now()+300000;
 while(Date.now()<deadline){
  await new Promise(resolve=>setTimeout(resolve,2000));
  const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),4500);
  let live;
  try{live=await req('/altera/update/status',{cache:'no-store',signal:ctrl.signal})}
  catch{continue}
  finally{clearTimeout(timeout)}
  if(live.instance===previous.instance){
   if(live.failed){updateState=live;return false}
   continue
  }
  if(!live.instance||live.current!==previous.latest)continue;
  if(editing())throw Error('Versiunea nouă rulează. Salvează modificările înainte de reîncărcare.');
  try{sessionStorage.setItem(returnKey,JSON.stringify({page,version:live.current}))}catch{}
  window.location.reload();
  return true
 }
 throw Error('Serverul nu a confirmat noua versiune în 5 minute. Verifică pornirea ComfyUI.')
}
async function checkUpdates(manual=false){
 if(updateBusy||updateState?.restart)return;
 updateBusy=true;paintUpdate('Verificare GitHub…');
 let error='';
 try{
 updateState=await req('/altera/update'+(manual?'?refresh=1':''),{cache:'no-store'});
 if(updateState.restart&&updateState.automatic&&!editing()){
 updateLock(true);paintUpdate();await waitForRestart(updateState)
 }
 }
 catch(e){error=e.message||'GitHub indisponibil.'}
 finally{updateBusy=false;updateLock(false);paintUpdate(error)}
}
async function installUpdate(){
 if(updateBusy||!updateState?.available||updateState.restart)return;
 if(editing()){
 paintUpdate('Salvează modificările și așteaptă terminarea lucrului înainte de actualizare.');return
 }
 if(!confirm('Instalezi ALTERA Studio '+updateState.latest+'? Se creează un backup, apoi ComfyUI repornește automat. Fila se va reîncărca.'))return;
 updateBusy=true;updateLock(true);paintUpdate('Se descarcă și se verifică fișierele…');
 let error='';
 try{
 const opts=json({commit:updateState.commit});
 opts.headers['X-Altera-Update']=updateState.token;
 try{updateState=await req('/altera/update',opts)}
 catch(e){
 if(e.status)throw e;
 updateState={...updateState,restart:true,automatic:true,available:false}
 }
 if(updateState.restart&&updateState.automatic){
 paintUpdate();await waitForRestart(updateState)
 }
 }catch(e){error=e.message||'Actualizarea a eșuat.'}
 finally{updateBusy=false;updateLock(false);paintUpdate(error)}
}
updateButton.onclick=()=>{updateBox.hidden=!updateBox.hidden};
$('#updateClose').onclick=()=>{updateBox.hidden=true};
$('#updateCheck').onclick=()=>checkUpdates(true);
$('#updateInstall').onclick=installUpdate;
checkUpdates();
setInterval(()=>checkUpdates(),6*60*60*1000);
 let restored=null;
 try{restored=JSON.parse(sessionStorage.getItem(returnKey));sessionStorage.removeItem(returnKey)}catch{}
 const back=Number.isInteger(restored?.page)&&restored.page>=0&&restored.page<=9;
 render(back?restored.page:0);initProfiles();mode(back||localStorage.getItem(key+'mode')!=='nodes');
 api.fetchApi('/system_stats').then(r=>r.json()).then(s=>{const d=s.devices[0];$('.gpu span').textContent=d.name.replace(/^cuda:\d+ NVIDIA GeForce /,'').split(' :')[0]+' · '+Math.round(d.vram_total/2**30)+' GB'}).catch(()=>{});
}
app.registerExtension({name:"Altera.Studio.Home",setup:mount});
