"""Normalize artwork once at authoring time. Runtime has a single 1.5x density."""
from image_util import *
from inspect_pose import poses,source_id
from landmarks import marks,targets,horses
import math
DENSITY=1.5
def length(m):return math.hypot(m[0]-m[2],m[1]-m[3])
def preview(p):
 im=p.copy();im.thumbnail((180,110),F);return im.size
def rounded(x):
 if isinstance(x,list):return [rounded(k) for k in x]
 if isinstance(x,float):return round(x,2)
 return x
def pack(id,parts,meta,density,cols=3):
 gap=3;w=max(p.width for p in parts)+gap;h=max(p.height for p in parts)+gap
 im=Image.new('RGBA',(w*cols,h*math.ceil(len(parts)/cols)))
 for i,p in enumerate(parts):
  x=i%cols*w;y=i//cols*h
  im.paste(p,(x,y));meta[i]['crop']=[x,y,p.width,p.height]
 im.save(D/(id+'.webp'),quality=86)
 return meta
def build():
 frames={};ref={}
 for id in ['guan','zhao','zhang','boss','guard','elite','warden','admiral','archer','guan-detail','rider','horse']:
  master(source_id(id));ps=poses(id);items=[];data=[]
  assert len(ps)==(len(horses) if id=='horse' else len(marks[id]))
  for i,p in enumerate(ps):
   w,h=preview(p)
   if id=='horse':
    m=horses[i];s=82/length(m);sx,sy,floor=m[4:]
    root=sx
    # Trotting body is registered by saddle, with controlled gait lift from the support plane.
    if i in (2,4,5):floor=sy+([0,0,105,0,102,107][i])/s
    meta={'croup':[(m[0]-root)*s,(m[1]-floor)*s],'withers':[(m[2]-root)*s,(m[3]-floor)*s],'seat':[0,(sy-floor)*s],'barrel':length(m)*s}
   else:
    m=marks[id][i];hx,hy,bx,by,head,gear=m[:6];floor=m[6] if len(m)>6 else h;root=bx
    parent='guan' if id in ('rider','guan-detail') else id
    if i==0 and parent==id:
     s=targets[id]/(floor-hy);ref[id]=(length(m)*s,head*s)
    trunk0,head0=ref[parent]
    s=math.sqrt(trunk0/length(m)*head0/head)
    if parent==id and i<4:s=(targets[id]-[0,2,0,2][i])/(floor-hy)
    if parent==id and i==10:root=(bx+hx)/2-7
    meta={'face':[(hx-root)*s,(hy-floor)*s],'belt':[(bx-root)*s,(by-floor)*s],'trunk':length(m)*s,'head':head*s,'gear':gear*s,'front':(w-root)*s}
   src=p.size
   size=(round(w*s*DENSITY),round(p.height/p.width*w*s*DENSITY))
   q=p.resize(size,F);items.append(q)
   meta.update(origin=[root*s,floor*s],preview=[w,h],source=list(src))
   data.append({k:rounded(v) for k,v in meta.items()})
   if i==0 and id in ('guan','zhao','zhang'):
    # Same portrait artboard and sole baseline in both codex and pick screen.
    card=Image.new('RGBA',(462,275))
    card.paste(q,(round(116*DENSITY-root*s*DENSITY),round(174*DENSITY-floor*s*DENSITY)))
    card.save(D/(id+'-stand.webp'),quality=89)
  frames[id]=pack(id,items,data,DENSITY,2 if id in ['rider','horse','guan-detail'] else 3)
 for id in ['scenery-mid','scenery-near']:
  master(id);ps=poses(id)
  for p in ps:p.thumbnail((440,240),F)
  frames[id]=pack(id,ps,[{} for p in ps],1,2)
 for j in range(3):
  id='ground'+str(j);im=master(id);im.resize((2180,330),F).save(D/(id+'.webp'),quality=80)
 v=dict(density=DENSITY,frames=frames)
 Path('src/poses.js').write_text('const Poses='+json.dumps(v,separators=(',',':'))+';\nif(typeof module!=="undefined")module.exports=Poses;\n')
if __name__=='__main__':build()
