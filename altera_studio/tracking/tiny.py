from pathlib import Path
import cv2 as cv,numpy as np,sys,json
cv.setNumThreads(3)
def init():
 import mediapipe as mp
 v=mp.tasks.vision
 model=v.PoseLandmarker.create_from_options(v.PoseLandmarkerOptions(base_options=mp.tasks.BaseOptions(model_asset_path=str(Path(__file__).with_name('pose.task'))),output_segmentation_masks=True))
 def run(im):
  result=model.detect(mp.Image(image_format=mp.ImageFormat.SRGB,data=cv.cvtColor(im,cv.COLOR_BGR2RGB)))
  if not result.pose_landmarks:return None,None
  return np.float32([[p.x*im.shape[1],p.y*im.shape[0],p.visibility] for p in result.pose_landmarks[0]]),result.segmentation_masks[0].numpy_view().squeeze().copy()
 return run
def inspect(im,person,center,S,kind):
 h,w=im.shape[:2];ank=kind=='anklet';cx,cy=center
 rx,ry=np.array({'necklace':(.29,.27),'anklet':(.23,.25),'wrist':(.18,.16),'ear':(.13,.15)}[kind])*S
 x=max(0,int(cx-rx));y=max(0,int(cy-ry));x2=min(w,int(cx+rx));y2=min(h,int(cy+ry))
 if min(y2-y,x2-x)<12:return []
 # Interpolate for sub-pixel contours, keeping all thresholds in native units.
 z=4
 roi=cv.resize(im[y:y2,x:x2],None,fx=z,fy=z,interpolation=cv.INTER_CUBIC)
 hue,sat,val=cv.split(cv.cvtColor(roi,cv.COLOR_BGR2HSV))
 lum=cv.cvtColor(roi,cv.COLOR_BGR2GRAY).astype(np.float32)
 D=S*z
 sig=max(3,D*.022)
 bright=lum-cv.GaussianBlur(lum,(0,0),sig)
 skin=((hue<27)&(sat>65)&(val>55)).astype(np.float32)
 near=cv.blur(skin,(int(D*.115)|1,)*2)
 highlight=(bright>17)&(val>149)&(sat<111)
 silver=(sat<57)&(val>123)&(bright>1)
 seg=np.uint8((highlight|silver)&(near>(.43 if ank else .2)))
 seg=cv.morphologyEx(seg,cv.MORPH_CLOSE,cv.getStructuringElement(cv.MORPH_ELLIPSE,(max(3,int(D*.009)|1),)*2))
 count,labels,stats,centers=cv.connectedComponentsWithStats(seg)
 hits=[]
 for j in range(1,count):
  l,t,bw,bh,ar=stats[j];u,v=centers[j];X,Y=int(x+u/z),int(y+v/z)
  if not (.000065<ar/D**2<.016 and max(bw,bh)<.18*D and person[Y,X]>.76):continue
  if min(l,t,roi.shape[1]-l-bw,roi.shape[0]-t-bh)<1:continue
  region=labels==j
  peak=float(np.percentile(bright[region],95));soft=float(near[int(v),int(u)])
  if kind=='necklace' and (ar<.00055*D**2 or max(bw,bh)>3*min(bw,bh)):continue
  if ank and (soft<.74 or peak<31 or np.percentile(val[region],90)<183):continue
  if peak<18:continue
  if ank:
   d=max(3,round(.057*D))
   yy,xx=int(v),int(u)
   patch=skin[yy-d:yy+d,xx-d:xx+d]
   if patch.size<4*d*d or peak<72 and min(patch[:,0].mean(),patch[:,-1].mean(),patch[-1].mean())<.78:continue
   if min(lum[yy,xx-d],lum[yy,xx+d],lum[yy+d,xx])<lum[yy,xx]*.42:continue
  score=peak*.55+soft*32+min(30,ar**.5*450/D)-np.hypot(X-cx,Y-cy)/S*28
  # Only nearby connected metal details, never the entire skin patch.
  mask=np.zeros(im.shape[:2],np.uint8)
  close=seg & np.uint8(cv.circle(np.zeros_like(seg),(int(u),int(v)),round(.092*D),1,-1))
  mask[y:y2,x:x2]=cv.resize(close*255,(x2-x,y2-y),interpolation=cv.INTER_AREA)
  hits.append((round(score,1),X,Y,mask))
 return hits
def zones(b,S):
 yield 'necklace',0,b[[11,12],:2].mean(0)+[0,S*.055]
 for i in [27,28]:
  if b[i,2]>.5:yield 'anklet',i,b[i,:2]+[0,S*.27]
 for i in [7,8,15,16]:
  if b[i,2]>.55:yield ('ear' if i<9 else 'wrist'),i,b[i,:2]+[0,S*(.095 if i<9 else 0)]
def locate(im,b,s,kinds):
 hits={k:[] for k in kinds}
 if b is None:return hits
 S=np.linalg.norm(b[11,:2]-b[12,:2])
 if S<36:return hits
 for k,side,c in zones(b,S):
  if k not in kinds:continue
  for a in inspect(im,s,c,S,k):
   if k=='anklet' and np.linalg.norm(b[side+4,:2]-a[1:3])<.18*S:continue
   hits[k].append((*a,side))
 for k in hits:hits[k].sort(key=lambda a:-a[0])
 return hits
def process(src,folder,kinds,cache=None):
 out=Path(folder);video=src.endswith('.mp4')
 if video:cap=cv.VideoCapture(src)
 if not cache:detect=init()
 tracks={k:[] for k in kinds};prev=None;count=0
 while True:
  im=cap.read()[1] if video else cv.imread(src)
  if im is None:break
  if count>=240:raise ValueError('Limit')
  h,w=im.shape[:2]
  if max(h,w)>960 and video:
   scale=960/max(h,w);im=cv.resize(im,(round(w*scale)//2*2,round(h*scale)//2*2));h,w=im.shape[:2]
  gray=cv.cvtColor(im,cv.COLOR_BGR2GRAY)
  b,s=(cache[0][count],cache[1][count]) if cache else detect(im)
  found=locate(im,b,s,kinds)
  for k,tr in tracks.items():
   hits=found[k]
   hit=hits[0] if hits else None
   S=np.linalg.norm(b[11,:2]-b[12,:2]) if b is not None else 0
   if tr and tr[-1] and prev is not None and S>36:
    _,x,y,m,side,age,_,_=tr[-1]
    q=np.float32([[x,y]])
    pt,ok,err=cv.calcOpticalFlowPyrLK(prev,gray,q,None,winSize=(17,17),maxLevel=2)
    back,valid,_=cv.calcOpticalFlowPyrLK(gray,prev,pt,None,winSize=(17,17),maxLevel=2)
    u,v=np.rint(pt[0]).astype(int)
    if ok[0] and valid[0] and np.linalg.norm(back-q)<1.25 and err[0]<14 and 6<u<w-6 and 6<v<h-6 and s[v,u]>.8:
     hit=next((a for a in hits if a[4]==side and np.linalg.norm(pt[0]-a[1:3])<S*.12),None)
     crop=cv.cvtColor(im[v-4:v+5,u-5:u+6],cv.COLOR_BGR2HSV)
     if not hit and age<3 and (crop[:,:,1]>65).mean()>.65 and crop[:,:,2].max()>152:
      hit=(0,u,v,cv.warpAffine(m,np.float32([[1,0,u-x],[0,1,v-y]]),(w,h)),side,age+1)
   if hit:
    score,x,y,m,side=hit[:5];age=hit[5] if len(hit)>5 else 0
    size=max(15,int(S*.21));chip=cv.getRectSubPix(im,(size*2,size*2),(float(x),float(y)))
    tr.append((score,x,y,m,side,age,chip,S))
   else:tr.append(None)
  prev=gray;count+=1
  if not video:break
 results={}
 for k,tr in tracks.items():
  if video:
   # Require independent support on neighbouring frames for small limb reflections.
   direct=[i for i,a in enumerate(tr) if a and not a[5]]
   for i,a in enumerate(tr):
    if not a:continue
    j=i-a[5]
    if not any(t!=j and abs(t-j)<=2 and tr[t] and tr[t][4]==a[4] and np.linalg.norm(np.array(tr[t][1:3])-tr[j][1:3])<a[-1]*.19 for t in direct):
     tr[i]=None
  valid=[(i,a) for i,a in enumerate(tr) if a]
  if not valid:continue
  best,a=max(valid,key=lambda z:z[1][0])
  cv.imwrite(str(out/(k+'.png')),cv.resize(a[6],(336,336),interpolation=cv.INTER_CUBIC))
  masks=np.stack([(a[3]>45 if a else np.zeros((h,w),bool)) for a in tr])
  np.save(out/(k+'.npy'),np.packbits(masks,axis=-1))
  results[k]=dict(best=best,count=len(valid),direct=sum(int(a[5]==0) for i,a in valid),positions=[[i,int(a[1]),int(a[2]),int(a[5])] for i,a in valid])
 (out/'tiny.json').write_text(json.dumps(results))
 return results
if __name__=='__main__':process(sys.argv[1],sys.argv[2],sys.argv[3:])
