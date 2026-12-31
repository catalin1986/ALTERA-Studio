import sys,os
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
sys.path.insert(0,str(Path(__file__).resolve().parents[3]))
import comfy.model_management as mm,comfy.sd
from universal import *
sam_path=str(Path(os.environ.get('ALTERA_MODELS',Path(__file__).resolve().parents[3]/'models'))/'checkpoints/sam3.1_multiplex_fp16.safetensors')
def load():
 m=comfy.sd.load_checkpoint_guess_config(sam_path,output_vae=False,output_clip=False,embedding_directory=[])[0]
 mm.load_model_gpu(m)
 return m,m.model.diffusion_model,m.model.get_dtype()
def match(im,feat,ms):
 h=56 if im.height>im.width*1.6 else max(16,min(80,round((1680*im.height/im.width)**.5)));w=round(1680/h)
 targets=encode([im],h,w)[0]
 for j,m in enumerate(ms):
  s=targets@feat[j,m].T
  a=s.topk(min(5,s.shape[1]),dim=1).values.mean(1).reshape(h,w).cpu().numpy()
  from scipy.ndimage import gaussian_filter
  y,x=np.unravel_index(gaussian_filter(a,.8).argmax(),a.shape)
  yield (x+.5)/w,(y+.5)/h,a
import scipy.ndimage as nd
def seed(im,raw,ref,m):
 sz=(120,224)
 field=np.asarray(Image.fromarray(raw).resize(sz))
 color=np.asarray(im.resize(sz)).astype(float)
 palette=np.asarray(ref.resize((20,20)))[m.cpu().numpy().reshape(20,20)]
 mid=np.median(palette,0)
 # Correct for brightness but penalize large luminance shifts and mismatched chroma.
 diff=color-mid
 delta=np.sqrt(((diff-diff.mean(-1,keepdims=True))**2).sum(-1)+(.45*diff.mean(-1))**2)
 affinity=np.exp(-.5*(delta/32)**2)
 heat=nd.gaussian_filter(field*affinity**.45,1.3)
 y,x=np.unravel_index(heat.argmax(),heat.shape)
 active=(field>max(.31,heat.max()*.64))&(affinity>.34)
 labels,count=nd.label(nd.binary_closing(active,iterations=1))
 if not labels[y,x]:return
 region=labels==labels[y,x]
 yy,xx=np.where(region)
 if len(yy)<8 or heat.max()<.395:return
 # Break weak connections between overlapping items.
 y0,y1=yy.min(),yy.max()+1
 if y1-y0>60:
  p=nd.gaussian_filter1d(region.sum(1).astype(float),1)
  for sign in (-1,1):
   for j in range(y+sign*7,y0 if sign<0 else y1,sign):
    if p[j]<p[y]*.32:
     if sign<0:y0=j
     else:y1=j
     break
  region[:y0]=False;region[y1:]=False
  yy,xx=np.where(region)
 box=np.float32([[xx.min()-2,y0-2],[xx.max()+3,y1+2]])/sz
 return np.clip(box,0,1),[x/120,y/224],float(heat.max()),region
@torch.inference_mode()
def segment_box(sam,dtype,im,box):
 frame=torch.tensor(np.array(im),device=device,dtype=dtype).permute(2,0,1)[None]/255.
 frame=F.interpolate(frame,(1008,1008),mode='bilinear',align_corners=False)
 result=sam.forward_segment(frame,box_inputs=torch.tensor(box[None]*1008,device=device,dtype=dtype))
 return F.interpolate(result.float(),(im.height,im.width),mode='bilinear',align_corners=False)[0,0].cpu().numpy()>0
