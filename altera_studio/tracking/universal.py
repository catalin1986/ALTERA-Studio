from pathlib import Path
import numpy as np,torch,sys
from PIL import Image,ImageOps
from transformers import Dinov2Model
import torch.nn.functional as F
here=Path(__file__).parent
device='cuda' if torch.cuda.is_available() else 'cpu'
torch.set_num_threads(4)
net=Dinov2Model.from_pretrained(str(here/'dino'),local_files_only=True).eval().to(device)
@torch.inference_mode()
def encode(images,h=40,w=28):
 a=np.stack([np.asarray(i.resize((14*w,14*h),Image.Resampling.BICUBIC)) for i in images])
 x=torch.tensor(a,device=device).float()/255
 x=(x-x.new_tensor([.485,.456,.406]))/x.new_tensor([.229,.224,.225])
 with torch.autocast(device_type=device,enabled=device=='cuda'):
  out=net(x.permute(0,3,1,2),output_hidden_states=True)
 return F.normalize(torch.cat([F.normalize(out.hidden_states[i][:,1:].float(),dim=-1) for i in (9,12)],-1),dim=-1)
def reference(im):
 if im.height>im.width*1.75:
  a=np.asarray(im.convert('RGB').resize((100,200)))
  black=(a.max(2)<16).mean(1)>.94
  rows=np.where(~black)[0]
  if black[45] and black[159] and not black[100]:
   lo=np.where(black[:100])[0][-1]+1;hi=np.where(black[101:])[0][0]+101
   if hi-lo>30:im=im.crop((0,int(im.height*lo/200),im.width,int(im.height*hi/200)))
 im=ImageOps.contain(im.convert('RGB'),(420,420))
 a=np.array(im)
 bg=np.median(np.vstack([a[:4].reshape(-1,3),a[-4:].reshape(-1,3),a[:,:4].reshape(-1,3),a[:,-4:].reshape(-1,3)]),0)
 mask=np.linalg.norm(a.astype(float)-bg,axis=2)>28
 if mask.mean()<.025 or mask.mean()>.78:
  mask[:]=False;h,w=mask.shape;mask[h//5:4*h//5,w//5:4*w//5]=1
 mask=np.asarray(Image.fromarray(mask).resize((20,20))).ravel().copy()
 if not mask.any():mask[:]=True
 return im,torch.tensor(mask,device=device)
