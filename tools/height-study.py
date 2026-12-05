"""Same density, ground line, and measurement for four neutral poses."""
import json,io,subprocess
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
def read(p,old):
 return subprocess.check_output(['git','show','583315c:'+p]) if old else Path(p).read_bytes()
def data(old):
 return json.loads(read('src/poses.js',old).decode().split('const Poses=')[1].split(';')[0])
def font(n):
 for p in ['/System/Library/Fonts/Supplemental/Arial.ttf','/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf']:
  if Path(p).exists():return ImageFont.truetype(p,n)
 return ImageFont.load_default()
w=320;canvas=Image.new('RGB',(w*4,300),'#312f29');draw=ImageDraw.Draw(canvas)
for j,(id,title,old) in enumerate([('guan','GUAN YU  /  BEFORE',True),('guan','GUAN YU  /  NOW',False),('zhao','ZHAO YUN',False),('zhang','ZHANG FEI',False)]):
 d=data(old);m=d['frames'][id][0];a,b,W,H=m['crop'];ox,oy=m['origin']
 x=j*w+120;y=238
 draw.line((j*w,0,j*w,300),fill='#746550')
 for line,color in [(y-152,'#937d59'),(y-133,'#6b6557'),(y,'#d16850')]:
  for start in range(j*w,j*w+w,9):draw.line((start,line,start+5,line),fill=color)
 im=Image.open(io.BytesIO(read('assets/'+id+'.webp',old))).crop((a,b,a+W,b+H))
 im=im.resize((round(W/d['density']),round(H/d['density'])),Image.Resampling.LANCZOS)
 canvas.paste(im,(round(x-ox),round(y-oy)),im)
 draw.text((j*w+20,20),title,font=font(17),fill='#ffdab0');draw.text((j*w+20,254),str(round(-m['face'][1]))+' px',font=font(21),fill='#ffdab0')
canvas.save('docs/roles/heights.jpg',quality=92)
