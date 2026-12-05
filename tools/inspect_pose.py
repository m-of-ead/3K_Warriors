"""Create landmark annotation previews. Frame coordinates are pixels of 180x110 previews."""
from pathlib import Path
from PIL import Image, ImageDraw
import sys
from image_util import parts
from cast_marks import sources
def source_id(id):
 if id in sources:return sources[id]
 return {'guan':'guan-tall','zhao':'zhao-clean','zhang':'zhang-body','boss':'boss-body','elite':'elite-body','horse':'horse-body','rider':'guan-seated','guan-detail':'guan-tall-supp'}.get(id,id+'-body' if id.endswith('-foot') or id in ('guard','archer','warden','admiral','huang','wei','li','dun','ren','dao','jie','yan','liao','huangxu') else id)
def poses(id):
 src=source_id(id)
 source=Path('art/'+src+'.webp')
 if not source.exists():source=source.with_suffix('.png')
 im=Image.open(source)
 dims=(3,3) if src=="waymarks" else (2,1) if src=="huang-flinch" else (2,3) if src.endswith("-six") else (4,3) if src=="huang-final-body" else (3,1) if id.endswith(("-sig","-between")) else (2,3) if id.endswith(("-seat","-six")) else (2,4) if id=='horse' else (2,3) if id in ('rider','scenery-mid','scenery-near','guan-detail','rider-long','guan-supp','rider-fit','rider-final','guan-tall-supp','guan-tall-rider','guan-saddle','guan-seated') else (3,4) if (src.endswith('-body') or id in ('zhao','guan-tall','guan')) else (4,3)
 ps=parts(im,*dims)
 return [p.crop(p.getchannel('A').point(lambda a:255 if a>64 else 0).getbbox()) for p in ps]
if __name__=='__main__':
 for id in sys.argv[1:]:
  try:ps=poses(id)
  except Exception as e:print(id,e);continue
  im=Image.new('RGB',(800,140*((len(ps)+3)//4)),(125,120,111));d=ImageDraw.Draw(im)
  for j,p in enumerate(ps):
   # Aspect maintained. Annotate in preview pixels, 180x110 maximum.
   p.thumbnail((180,110),Image.Resampling.LANCZOS);x=j%4*200;y=j//4*140
   im.paste(p,(x,y),p);d.text((x+3,y+114),str(j)+' '+str(p.size))
   for a in range(0,180,10):d.line((x+a,y+111,x+a,y+107 if a%50==0 else y+109),fill='#cdccc2')
   d.line((x,y,x,y+110),fill='#bbb')
  im.save('/tmp/pose-'+id+'.jpg',quality=95)
