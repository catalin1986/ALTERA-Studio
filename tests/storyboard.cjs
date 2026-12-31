// Run from the repository root with Node. No HTTP, real catalog or GPU required.
const fs=require('node:fs'),assert=require('node:assert/strict')
const text=fs.readFileSync('altera_studio/web/altera.js','utf8')
function part(a,b){let i=text.indexOf(a),j=text.indexOf(b,i);assert(i>=0&&j>i,a);return text.slice(i,j)}
const tested=[part('const url=k=>','async function req('),part('const fileURL=f=>','function inventoryTools('),part('const autoUGC=','function pageBody(')].join('\n')
const api={apiURL:p=>p}, doc={assets:[{productId:'wallet',key:'front',name:'Wallet',group:9}]}
const library=[{id:'one',name:'Actor'}], events={},el={},$=k=>el[k]??={innerHTML:'',dataset:{}}
const main={querySelectorAll:()=>[],addEventListener(k,f){(events[k]??=[]).push(f)}}
const storage=new Map(),localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}
let calls=[]
const req=async(p,opt)=>{
 if(p==='/altera/brands')return {items:[],rev:0}
 if(!opt)return []
 const x=JSON.parse(opt.body);calls.push(x)
 return {...x,uid:'one',id:'ad',person:'Actor',product:'Wallet',refs:['face','front'],
 model:'qwen-32k:latest',planKey:'approved',guide:x.guide||'',scenes:[{...x.board?.[0],
 name:'Demo',seconds:8,camera:'medium',
 rig:x.board?.[0].rig||{move:'in',angle:'front',lens:'35',focus:'product',speed:'slow'},
 cameraMode:x.board?.[0].cameraMode||'ai',aiCamera:{camera:'medium',rig:{move:'in',angle:'front',lens:'35',focus:'product',speed:'slow'}},seed:42,line:'',motion:'<Picture 1>',
 note:x.board?.[0].note||'Smile.',beats:['Hold','Open','Show']}]}
}
const build=Function('main','$','doc','owner','library','req','api','save','unsaved','running','page','timer','localStorage','render',tested+';return {autoUGC,autoForm,autoAction,loadBrands}')
const {autoUGC:v,autoForm,autoAction,loadBrands}=build(main,$,doc,'one',library,req,api,async()=>{},new WeakSet(),false,4,null,localStorage,()=>{})
;(async()=>{
 v.pid='wallet';v.owner='one';v.uid='one';v.duration=8
 assert(autoForm().includes('autoDirect'))
 await loadBrands()
 await autoAction('autoDirect')
 assert.equal(v.error,'')
 assert(calls[0].director && calls[0].preview)
 assert($('#autoPlan').innerHTML.includes('00:08'))
 assert($('#autoPlan').innerHTML.includes('CAMERA DIRECTOR'))
 const set=(story,value)=>events.input.forEach(fn=>fn({target:{dataset:{story},value,closest:()=>({dataset:{shotIndex:'0'}})}}))
 set('cameraMode','manual');set('move','orbit');set('lens','85')
 set('cameraMode','ai');assert.equal(v.preview.scenes[0].rig.move,'in')
 set('cameraMode','manual');assert.equal(v.preview.scenes[0].rig.move,'orbit')
 for(const fn of events.input)fn({target:{dataset:{story:'note'},value:'Look up.',closest:()=>({dataset:{shotIndex:'0'}})}})
 await autoAction('autoStart')
 assert.equal(calls.length,1)
 await autoAction('autoCheck')
 assert.equal(calls[1].board[0].note,'Look up.')
 v.preview=null
 await autoAction('autoLoad')
 assert.equal(v.preview.scenes[0].note,'Look up.')
 await autoAction('autoStart')
 assert.equal(calls.at(-1).board[0].rig.lens,'85')
 assert.equal(calls.at(-1).board[0].cameraMode,'manual')
 assert.equal(calls.at(-1).planKey,'approved')
 assert.deepEqual(calls.at(-1).seeds,[42])
 assert.equal(calls.at(-1).preview,false)
 assert(!calls.at(-1).director)
 assert.equal(v.error,'')
 console.log('Storyboard controls, edit lock, saved draft, restore and approved render passed.')
})().catch(e=>{console.error(e);process.exit(1)})
