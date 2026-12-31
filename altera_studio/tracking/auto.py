from pathlib import Path
import cv2 as cv,numpy as np,mediapipe as mp,sys,os,json
cv.setNumThreads(3)
here=Path(__file__).parent
vision=mp.tasks.vision
def task(name,kind,options,**kw):
 return kind.create_from_options(options(base_options=mp.tasks.BaseOptions(model_asset_path=str(here/(name+'.task'))),**kw))
pose=task('pose',vision.PoseLandmarker,vision.PoseLandmarkerOptions,output_segmentation_masks=True)
face=task('face',vision.FaceLandmarker,vision.FaceLandmarkerOptions,min_face_detection_confidence=.35)
def detect(model,im):
 return model.detect(mp.Image(image_format=mp.ImageFormat.SRGB,data=cv.cvtColor(im,cv.COLOR_BGR2RGB)))
def body(im):
 r=detect(pose,im)
 if not r.pose_landmarks:return None,None
 return np.float32([[p.x*im.shape[1],p.y*im.shape[0],p.visibility] for p in r.pose_landmarks[0]]),r.segmentation_masks[0].numpy_view().squeeze().copy()
def mesh(im,b=None):
 h,w=im.shape[:2];x=y=0
 if b is not None:
  cx,cy=b[0,:2];s=max(45,int(np.linalg.norm(b[7,:2]-b[8,:2])*1.15))
  x=max(0,int(cx)-s);y=max(0,int(cy)-s)
  im=im[y:int(cy)+s,x:int(cx)+s]
 if not im.size:return
 r=detect(face,im)
 if r.face_landmarks:return np.float32([[x+p.x*im.shape[1],y+p.y*im.shape[0]] for p in r.face_landmarks[0]])
arc=cv.dnn.readNetFromONNX(str(Path(os.environ.get('ALTERA_MODELS',Path(__file__).resolve().parents[3]/'models'))/'insightface/models/buffalo_l/w600k_r50.onnx'))
def descriptor(im,f):
 pts=np.float32([f[[33,133]].mean(0),f[[362,263]].mean(0),f[1],f[61],f[291]])
 mat=cv.estimateAffinePartial2D(pts,np.float32([[38.29,51.7],[73.53,51.5],[56.03,71.73],[41.55,92.36],[70.73,92.2]]),method=cv.LMEDS)[0]
 crop=cv.warpAffine(im,mat,(112,112))
 arc.setInput(cv.dnn.blobFromImage(crop,1/127.5,(112,112),(127.5,)*3,swapRB=True))
 v=arc.forward().flatten();return v/np.linalg.norm(v)
from scipy.spatial import Delaunay
import subprocess
def unit(im):return np.clip(im,0,255).astype('uint8')
def blend(im,patch,m):
 return unit(np.rint(im+(patch.astype(np.float32)-im)*m[:,:,None]))
def stabilize(im,ref,rf,f,weight):
 # Remap reference triangles to the current expression. No geometry changes outside facial oval.
 h,w=im.shape[:2];L=np.int32(f.min(0)).clip(0);R=np.minimum(np.int32(f.max(0)+2),[w,h])
 x,y=L;W,H=R-L
 if min(W,H)<25:return im,None
 p=f-L
 loops=lambda group:sorted({k for e in group for k in (e.start,e.end)})
 C=vision.FaceLandmarksConnections
 oval=loops(C.FACE_LANDMARKS_FACE_OVAL)
 eyes=[loops(v) for v in [C.FACE_LANDMARKS_LEFT_EYE,C.FACE_LANDMARKS_RIGHT_EYE,C.FACE_LANDMARKS_LIPS]]
 indices=np.unique(oval+sum(eyes,[])+[1,2,4,5,6,9,10,19,45,50,52,55,64,70,94,97,101,105,107,117,123,129,151,152,168,195,197,200,205,206,207,214,220,275,280,282,285,294,300,326,330,334,336,346,352,358,425,426,427,434,440])
 tri=Delaunay(p[indices]);grid=np.indices((H,W),np.float32)[::-1].reshape(2,-1).T
 ti=tri.find_simplex(grid);tf=tri.transform[ti];a=np.einsum('ijk,ik->ij',tf[:,:2],grid-tf[:,2])
 xy=np.einsum('ij,ijk->ik',np.c_[a,1-a.sum(1)],rf[indices[tri.simplices[ti]]]).reshape(H,W,2)
 patch=cv.remap(ref,xy.astype('float32'),None,cv.INTER_LINEAR,borderMode=cv.BORDER_REFLECT)
 roi=im[y:y+H,x:x+W]
 # Restore skin texture in local light. Leave blinking, smile and teeth from the frame.
 sigma=max(2,W*.14)
 low=lambda a:cv.GaussianBlur(a.astype('float32'),(0,0),sigma)
 patch=unit(patch+.90*(low(roi)-low(patch)))
 mask=np.zeros((H,W),np.float32)
 cv.fillConvexPoly(mask,cv.convexHull(np.int32(p[oval])),1.)
 mask=cv.erode(mask,np.ones((max(3,H//9),)*2,np.uint8))
 for line in eyes:
  cv.fillConvexPoly(mask,cv.convexHull(np.int32(p[line])),0.)
 mask=cv.GaussianBlur(mask,(0,0),max(1.,W*.027))*weight
 # Keep the blink and lips intact even when the eyelid polygon collapses.
 protected=np.zeros_like(mask)
 for line in eyes:
  cv.fillConvexPoly(protected,cv.convexHull(np.int32(p[line])),1.)
 radius=max(2,round(W*.045))
 protected=cv.dilate(protected,cv.getStructuringElement(cv.MORPH_ELLIPSE,(2*radius+1,)*2))
 mask*=1-cv.GaussianBlur(protected,(0,0),max(.6,radius*.35))
 mask[ti.reshape(H,W)<0]=0
 out=im.copy();out[y:y+H,x:x+W]=blend(roi,patch,mask)
 return out,(x,y,mask)
def wallet(hsv,b,S,person):
 h,w=hsv.shape[:2];best=0;obj=None
 for hand in (15,16):
  x,y=b[hand,:2];sign=1 if x>b[0,0] else -1
  if b[hand,2]<.45:continue
  l,r=sorted([round(x-sign*.7*S),round(x-sign*.045*S)])
  l=max(0,l);r=min(w,r);t=max(0,int(y-.22*S));u=min(h,int(y+.57*S))
  if r<=l or u<=t:continue
  sub=hsv[t:u,l:r];mask=cv.inRange(sub,(3,31,86),(20,83,238))
  mask[person[t:u,l:r]<.48]=0
  ker=np.ones((3,3),np.uint8)
  m=cv.morphologyEx(cv.medianBlur(mask,3),cv.MORPH_OPEN,ker,iterations=2)
  for cnt in cv.findContours(m,cv.RETR_EXTERNAL,cv.CHAIN_APPROX_SIMPLE)[0]:
   area=cv.contourArea(cnt)/S**2
   if not .046<area<.42:continue
   rect=cv.minAreaRect(cnt);ww,hh=rect[1]
   if min(ww,hh)<.09*S or max(ww,hh)>.87*S or area*S**2<.45*ww*hh:continue
   cx,cy=rect[0];score=area/(1+abs(cx+l-x+.32*S*sign)/S+abs(cy+t-y-.18*S)/S)
   if score<=best:continue
   full=np.zeros((h,w),np.uint8);cv.drawContours(full,[cnt+[l,t]],-1,255,-1)
   full[t:u,l:r][sub[:,:,1]>90]=0
   pts=cv.boxPoints(rect)+[l,t];idx=np.argsort(pts[:,1]);top=pts[idx[:2]];bot=pts[idx[2:]]
   q=np.float32([*top[top[:,0].argsort()],*bot[bot[:,0].argsort()[::-1]]])
   # Use the actual top edge for orientation and reject fragments on the strap.
   yy,xx=np.where(full>0)
   left,right=np.percentile(xx,[4,96]);top,bottom=np.percentile(yy,[4,96])
   if bottom-top<.25*S:continue
   xs=np.arange(round(left),round(right))
   if len(xs)<6:continue
   heights=np.argmax(full[:,xs]>0,axis=0)
   slope=np.clip(np.polyfit(xs,heights,1)[0],-.55,.20)
   offset=(right-left)*slope*.5
   q=np.float32([[left,top-offset*.65],[right,top+offset*.65],[right,bottom+offset*.65],[left,bottom-offset*.65]])
   full[int(bottom+1):]=0
   best=score;obj=(full,q)
 return obj
def spot(hsv,center,rad,ankle=False):
 x,y=np.int32(center);rx,ry=np.int32(rad);l=max(0,x-rx);t=max(0,y-ry);u=y+ry;r=x+rx
 if u<=t or r<=l:return
 s=hsv[t:u,l:r]
 if not s.size:return
 sat=s[:,:,1].astype(float);v=s[:,:,2].astype(float)
 if ankle:
  m=(v>164)&(sat<97)&(sat>10)&(s[:,:,0]<32)
 else:m=(v>148)&(sat<66)
 skin=cv.inRange(s,(0,67,65),(26,220,255))
 near=cv.blur(skin,(13,13))
 score=(cv.GaussianBlur(v.astype('float32'),(0,0),4))
 resp=(v-score)*(near>(188 if ankle else 105))*m
 yy,xx=np.unravel_index(resp.argmax(),resp.shape)
 if resp[yy,xx]<(28 if ankle else 17):return
 if ankle:
  X=l+xx;Y=t+yy
  ring=hsv[max(0,Y-4):Y+5,max(0,X-8):X+9]
  if ring.shape[:2]!=(9,17) or np.mean(ring[:,:,1]>85)<.91 or np.mean(ring[:,:,2])>185 or ring[4,8,2]<185:return
  if min(ring[4,0,1],ring[4,-1,1],ring[-1,8,1])<80:return
 return np.float32([l+xx,t+yy])
def place(im,mask,patch,xy,width,ch):
 w=max(4,round(width));h=round(w*patch.shape[0]/patch.shape[1])
 x,y=np.int32(xy-[w/2,h/2])
 if x<0 or y<0 or x+w>im.shape[1] or y+h>im.shape[0]:return
 layer=cv.resize(patch,(w,h),interpolation=cv.INTER_AREA);a=layer[:,:,3]/255.
 roi=im[y:y+h,x:x+w];roi[:]=blend(roi,layer[:,:,:3],a)
 mask[y:y+h,x:x+w,ch]=unit(a*255)
def main(src,reference,out,maskout,report,items='all'):
 ref=cv.imread(reference);rf=mesh(ref)
 if rf is None:raise ValueError('Portret frontal nedetectat')
 v=descriptor(ref,rf);video=src.endswith('.mp4')
 cap=cv.VideoCapture(src);fps=(cap.get(cv.CAP_PROP_FPS) or 16) if video else 0
 heart,ank,tex=[cv.imread(str(here/(k+'.png')),-1) for k in ('heart','ank','print')]
 records=[];ankle_side=None;foot=None;prev=None;last=None;writers=[]
 def writer(path,w,h):
  return subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{w}x{h}','-r',str(fps),'-i','-','-an','-c:v','libx264','-preset','veryfast','-crf','14','-pix_fmt','yuv420p','-movflags','+faststart',path],stdin=subprocess.PIPE)
 while True:
  ok,img=cap.read()
  if not ok:break
  if len(records)>=240 or img.shape[0]*img.shape[1]>9000000:raise ValueError("Media size limit")
  img=img[:,:,:3].copy();H,W=img.shape[:2];scale=H/832;small=cv.resize(img,(round(W/scale),832))
  b,person=body(small);dst=img.copy();mask=np.zeros_like(img)
  row={'frame':len(records)+1,'wallet':False,'neck':False,'ankle':False,'corrected':False}
  if b is not None:
   f=mesh(small,b);S=np.linalg.norm(b[11,:2]-b[12,:2])
   if f is not None:
    f=f*scale;score=float(v@descriptor(img,f));row.update(before=round(score,4),after=round(score,4))
    if .20<score<.78:
     cand,zone=stabilize(img,ref,rf,f,.46)
     if zone is not None:
      fm=mesh(cand,np.c_[b[:,:2]*scale,b[:,2]])
      if fm is not None:
       sc=float(v@descriptor(cand,fm))
       if sc>=score:
        dst=cand;row.update(after=round(sc,4),corrected=True)
        x,y,m=zone;mask[y:y+m.shape[0],x:x+m.shape[1]]=unit(m[:,:,None]*255)
   hsv=cv.cvtColor(small,cv.COLOR_BGR2HSV)
   if items=='all' and 55<S<245 and row.get('before',0)>.19:
    gray=cv.cvtColor(small,cv.COLOR_BGR2GRAY)
    obj=wallet(hsv,b,S,person)
    if obj:
     full,q=obj
     if last is not None:
      pr,valid,err=cv.calcOpticalFlowPyrLK(prev,gray,last,None,winSize=(19,19),maxLevel=2)
      if valid.all() and np.max(np.linalg.norm(pr-q,axis=1))<.17*S:q=q*.4+pr*.6
     last=q.copy()
     limit=np.zeros_like(full);cv.fillConvexPoly(limit,np.int32(q),255)
     full=cv.bitwise_and(full,limit)
     q*=scale
     tl,tr,br,bl=q;vec=(tr-tl);width=max(1,np.linalg.norm(vec));vec*=np.clip(1.34*np.linalg.norm(bl-tl)/width,1.15,2.4)
     mat=cv.getPerspectiveTransform(np.float32([[0,0],[317,0],[317,174],[0,174]]),np.float32([tl,tl+vec,bl+vec,bl]))
     layer=cv.warpPerspective(tex,mat,(W,H),borderMode=cv.BORDER_REPLICATE)
     shade=cv.blur(cv.cvtColor(img,cv.COLOR_BGR2GRAY),(11,11))
     layer=unit(layer*np.clip(shade/190,.72,1.12)[:,:,None])
     alpha=cv.resize(cv.GaussianBlur(cv.erode(full,np.ones((3,3),np.uint8)),(5,5),.85),(W,H))
     mask[:,:,0]=unit(alpha*.75*np.clip((width/(S*scale)-.11)/.19,0,1));dst=blend(dst,layer,mask[:,:,0]/255.);row['wallet']=bool(mask[:,:,0].max()>0)
    else:last=None
    if foot is not None and prev is not None:
     flow,ok,err=cv.calcOpticalFlowPyrLK(prev,gray,foot.reshape(1,2),None,winSize=(15,15),maxLevel=2)
     x,y=np.int32(flow[0]);foot=None
     if ok[0] and err[0]<14 and 6<x<hsv.shape[1]-6 and 5<y<827 and np.linalg.norm(flow[0]-b[ankle_side,:2])<.57*S:
      skin=hsv[y-4:y+5,x-6:x+7]
      if np.mean(skin[:,:,1]>80)>.77 and person[y,x]>.82 and np.max(skin[:,:,2])>157:
       foot=flow[0].copy()
    prev=gray
    mid=b[[11,12],:2].mean(0)
    n=spot(hsv,mid+[0,.08*S],[S*.24,S*.22])
    if n is not None:
     place(dst,mask,heart,(n+[1,0])*scale,.088*S*scale,1);row['neck']=True
    for side in [27,28]:
     if b[side,2]<.75 or (ankle_side and side!=ankle_side):continue
     a=spot(hsv,b[side,:2]+[0,S*.32],[.18*S,.21*S],True)
     if a is not None and person[int(a[1]),int(a[0])]>.80:
      ankle_side=side;foot=a;break
    if foot is not None:
     place(dst,mask,ank,(foot+[2,1])*scale,.078*S*scale,2);row['ankle']=True
   else:foot=prev=last=None
  else:foot=prev=last=None
  records.append(row)
  if not video:
   cv.imwrite(out,dst);cv.imwrite(maskout,mask);break
  if not writers:writers=[writer(p,W,H) for p in (out,maskout)]
  for wr,im in zip(writers,[dst,mask]):wr.stdin.write(im.tobytes())
 for wr in writers:
  wr.stdin.close()
  if wr.wait():raise RuntimeError('Export')
 if not records:raise ValueError('Media')
 Path(report).write_text(json.dumps(dict(fps=fps,frames=records)))
if __name__=='__main__':main(*sys.argv[1:])
