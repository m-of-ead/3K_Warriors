"""Reduce private screencasts from the recorded runs to non-image evidence.
Pass run 3 and run 4 directories. ROIs and times are specific to these samples.
Requires Pillow + numpy. Review the time windows before using on new captures.
"""
import numpy as np,json,hashlib,sys
from PIL import Image
from pathlib import Path
def openrun(path):
 d=Path(path);v=json.loads((d/'log.json').read_text());ts=[r for r in v['log'] if len(r)==2]
 def frame(t):
  n,ms=min(ts,key=lambda a:abs(a[1]-t))
  return np.array(Image.open(d/(str(n)+'.jpg')),dtype=np.int16)
 h=hashlib.sha256()
 for i,_ in ts:h.update((d/(str(i)+'.jpg')).read_bytes())
 return frame,ts,dict(capture_sha256=h.hexdigest(),samples=len(ts),inputs=[r for r in v['log'] if len(r)==3],viewport=v['box'])
f,t,a=openrun(sys.argv[1]);g,u,b=openrun(sys.argv[2])
def action(frame,times,t0,roi):
 x,y,w,h=roi
 def crop(t):return frame(t)[y:y+h,x:x+w]
 origin=crop(t0-35)
 values=[(t-t0,round(float(np.abs(crop(t)-origin).mean()),2)) for _,t in times if -40<t-t0<890]
 changed=[t for t,d in values if d>=12]
 return dict(roi=roi,threshold=12,changed_ms=[min(changed),max(changed)] if changed else None,series=values)
def displacement(start,end,roi,axis):
 x,y,w,h=roi
 template=g(start)[y:y+h,x:x+w];sample=g(end)
 def score(d):
  i=x+d*(axis=='x');j=y+d*(axis=='y')
  return float(np.abs(template-sample[j:j+h,i:i+w]).mean())
 scores=[score(k) for k in range(95)]
 delta=min(range(len(scores)),key=scores.__getitem__)
 return dict(start_ms=start,end_ms=end,roi=roi,delta=delta,mae=round(scores[delta],2),fraction=delta/(480 if axis=='x' else 360))
a['X']=action(f,t,8494,[246,147,74,102]);a['Z']=action(f,t,9715,[339,183,35,29])
b['X']=action(g,u,3934,[246,147,74,102]);b['Z']=action(g,u,2968,[339,183,35,29])
b['right']=displacement(1930,2790,[158,170,84,90],'x');b['down']=displacement(5180,5990,[234,171,84,88],'y')
print(json.dumps({'format':'rendered-time-ms, not native game ticks','run3':a,'run4':b},indent=1))
