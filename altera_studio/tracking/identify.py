from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).parent))
from scan import *
from comfy.ldm.sam3.tracker import unpack_masks
import av,json,subprocess
colors=[[46,214,177],[164,115,255],[255,168,62],[255,91,137],[106,194,255],[231,227,75],[191,92,50],[255,255,255]]
def crop(im,m):
 a=np.array(im);m=np.asarray(Image.fromarray(m).resize(im.size,Image.Resampling.NEAREST))
 y,x=np.where(m)
 a[~m]=255
 if not len(y):return Image.fromarray(a)
 return ImageOps.pad(Image.fromarray(a[y.min():y.max()+1,x.min():x.max()+1]),(280,280),color='white')
def describe(pics):
 f=encode(pics,20,20)
 return F.normalize(f.mean(1),dim=-1)
def readmedia(src):
 if src.endswith('.png'):return [Image.open(src).convert('RGB')],0
 ims=[]
 with av.open(src) as v:
  fps=float(v.streams.video[0].average_rate or 24)
  for frame in v.decode(video=0):
   if len(ims)>=240:raise ValueError('Maximum 240 frames')
   a=frame.to_image().convert('RGB')
   if max(a.size)>960:a.thumbnail((960,960))
   a=a.crop((0,0,a.width//2*2,a.height//2*2))
   ims.append(a)
 return ims,fps
def write(dst,frames,size,fps,gray=False):
 if not fps:
  Image.fromarray(next(frames)).save(dst);return
 w,h=size
 with subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','gray' if gray else 'rgb24','-s',f'{w}x{h}','-r',str(fps),'-i','-','-an','-vcodec','libx264','-preset','veryfast','-crf','12','-pix_fmt','yuv420p','-movflags','+faststart',str(dst)],stdin=subprocess.PIPE) as p:
  for f in frames:p.stdin.write(f.tobytes())
  p.stdin.close()
  if p.wait():raise ValueError('Video encoding failed')
@torch.inference_mode()
def run(conf):
 src=conf['src'];out=Path(conf['out']);items=conf['items']
 ims,fps=readmedia(src);im=ims[0];w,h=im.size
 small={v['kind'] for v in items if v.get('kind') in ('necklace','anklet','wrist','ear')}
 extra={}
 if small:
  subprocess.run([conf['cpu'],'-I',here/'tiny.py',src,out,*sorted(small)],check=True,timeout=900,creationflags=subprocess.CREATE_NO_WINDOW)
  extra=json.loads((out/'tiny.json').read_text())
 refs,ms=zip(*[reference(Image.open(i['path'])) for i in items])
 feat=torch.cat([encode(refs[i:i+10],20,20) for i in range(0,len(refs),10)])
 if any(i.get('kind') not in small for i in items):m,sam,dt=load()
 def find(im,known):
  accepted=[]
  if all(a.get("kind") in small for a in items):return []
  for idx,(x,y,a) in enumerate(match(im,feat,ms)):
   if items[idx]["key"] in known or items[idx].get("kind") in small:continue
   r=seed(im,a,refs[idx],ms[idx])
   if not r:continue
   box,pt,score,region=r
   mask=segment_box(sam,dt,im,box)
   region=np.asarray(Image.fromarray(region).resize(im.size,Image.Resampling.NEAREST))
   iou=(region&mask).sum()/max(1,(region|mask).sum())
   if not mask.any():continue
   # Unstructured regions (e.g. paving or sky) are weak evidence even when colour matches.
   inside=nd.binary_erosion(mask,iterations=max(1,im.height//550))
   if inside.sum()<42:continue
   lum=np.asarray(im.convert('L'))[inside]
   if np.std(lum)<10 or np.percentile(lum,95)-np.percentile(lum,5)<28:continue
   rm=ms[idx].cpu().numpy().reshape(20,20)
   u=describe([crop(im,mask),crop(refs[idx],rm)])
   sim=float(u[0]@u[1])
   print('candidate',idx,round(score,3),round(iou,3),round(sim,3),round(float(mask.mean()),4),flush=True)
   if iou<.32 or sim<.70 or score<.42:continue
   accepted.append((score+sim+iou,idx,mask))
  selected=[]
  for _,idx,mask in sorted(accepted,reverse=True,key=lambda v:v[0]):
   if any(items[j]['key']==items[idx]['key'] for j,v in selected):continue
   if any((v&mask).sum()/max(1,(v|mask).sum())>.74 for j,v in selected):continue
   selected.append((idx,mask))
   if len(selected)>=8:break
  return selected
 selected=[]; chunks=[]
 carry={}
 for start in range(0,len(ims),32):
  offset=int(bool(start and carry))
  group=ims[start-offset:start+32]
  ids=list(carry);active=list(carry.values())
  known={items[selected[k][0]]['key'] for k in ids}
  current=find(group[0],known) if len(ids)<8 and len(known)<len({a['key'] for a in items}) else []
  if start and current:
   # New matches in motion must also be found nearby in a different frame.
   neighbor=ims[min(len(ims)-1,start+4) if len(ims)-start>2 else start-3]
   verify=find(neighbor,known)
   current=[(idx,mask) for idx,mask in current if any(items[j]['key']==items[idx]['key'] and
     np.linalg.norm(np.array(nd.center_of_mass(mask))-nd.center_of_mass(v))<.2*max(w,h) and
     .33<v.sum()/mask.sum()<3 for j,v in verify)]
  for idx,mask in current:
   if any((v&mask).sum()/max(1,(v|mask).sum())>.74 for v in active):continue
   k=next((k for k,(j,_) in enumerate(selected) if items[j]['key']==items[idx]['key']),None)
   if k is None:
    if len(selected)>=8:continue
    k=len(selected);selected.append((idx,mask))
   active.append(mask);ids.append(k)
  if not active:continue
  masks=np.stack(active)
  if fps and len(group)>1:
   imgs=torch.from_numpy(np.stack([np.asarray(i) for i in group])).movedim(-1,1).float()/255
   init=torch.tensor(masks[:,None],device=device,dtype=dt)
   tr=sam.forward_video(images=imgs,initial_masks=init,target_device=torch.device(device),target_dtype=dt,max_objects=len(active))
   packed=tr['packed_masks']
   masks=np.concatenate([(F.interpolate(unpack_masks(chunk).float(),size=(h,w),mode='bilinear',align_corners=False)>.5).numpy() for chunk in packed.cpu().split(4)],0)
   del tr,imgs
  else:masks=masks[None]
  carry={k:a.copy() for k,a in zip(ids,masks[-1]) if .06*selected[k][1].sum()<a.sum()<4*selected[k][1].sum()}
  chunks.append((start,ids,np.packbits(masks[offset:],axis=-1)))
 details={}
 for kind,info in extra.items():
  if len(selected)>=8:break
  candidates=[i for i,item in enumerate(items) if item.get('kind')==kind]
  chip=Image.open(out/(kind+'.png')).convert('RGB')
  # Rank references for inspection only. Tiny details are not SKU evidence.
  gallery=[chip]+[refs[i] for i in candidates]
  descriptors=torch.cat([describe(gallery[n:n+8]) for n in range(0,len(gallery),8)])
  sims=(descriptors[1:]@descriptors[0]).cpu().tolist()
  pos=int(np.argmax(sims));idx=candidates[pos]
  bits=np.load(out/(kind+'.npy'),allow_pickle=False)
  orig=np.unpackbits(bits[info['best']],axis=-1,count=w).astype(bool)
  j=len(selected);selected.append((idx,orig));chunks.append((0,[j],bits[:,None]))
  details[j]=dict(info,kind=kind,tentative=True,similarity=round(sims[pos],3),view=Path(items[idx]['path']).stem)
 if not selected:
  (out/'report.json').write_text('{"objects":[]}');return
 masks=np.zeros((len(ims),len(selected),h,w),dtype=bool)
 for start,ids,data in chunks:
  masks[start:start+len(data),ids]=np.unpackbits(data,axis=-1,count=w)
 # An outfit and its constituent garments can be present as different catalog entries.
 # When their masks coincide, keep the outfit as a union so the tracker cannot drop a sleeve.
 for j,(_,orig) in enumerate(selected):
  if j in details:continue
  children=[k for k,(_,a) in enumerate(selected) if k!=j and a.sum()<orig.sum()*.9 and (orig&a).sum()>.87*a.sum()]
  if len(children)>=2 and np.logical_or.reduce([selected[k][1] for k in children]).sum()>.82*orig.sum():
   masks[:,j]=np.logical_or.reduce([masks[:,k] for k in children])
 order=np.argsort([-int(a.sum()) for _,a in selected])
 ext='.mp4' if fps else '.png';stats=[]
 for j,(idx,orig) in enumerate(selected):
  area=masks[:,j].mean((1,2))
  if j not in details:masks[(area<orig.mean()*.045)|(area>min(.98,orig.mean()*5)),j]=False
  stats.append(dict(key=items[idx]['key'],color='#%02x%02x%02x'%tuple(colors[j]),count=int(masks[:,j].any((1,2)).sum())))
  if j in details:stats[-1].update(details[j],count=stats[-1]['count'])
  write(out/(str(j)+ext),(m[j].astype('uint8')*255 for m in masks),im.size,fps,True)
 def render(overlay):
  for i,arr in enumerate(masks):
   rgb=np.zeros((h,w,3),np.uint8)
   for j in order:rgb[arr[j]]=colors[j]
   if overlay:
    imdata=np.array(ims[i]);active=arr.any(0)
    imdata[active]=imdata[active]*.58+rgb[active]*.42;rgb=imdata
   yield rgb
 for name in ['out','mask']:write(out/(name+ext),render(name=='out'),im.size,fps)
 (out/'report.json').write_text(json.dumps(dict(objects=stats,frames=len(ims) if fps else 0,fps=fps)))
if __name__=='__main__':run(json.loads(Path(sys.argv[1]).read_text('utf-8-sig')))
