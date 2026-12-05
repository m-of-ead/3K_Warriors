from PIL import Image
im=Image.new('RGB',(960,420))
for row,id in enumerate(['pixel','guan']):
 sheet=Image.open('art/'+id+'.webp').convert('RGBA')
 for j in range(3):
  if row==0:
   # individual bounding boxes differ
   x0,x1=[(0,.30),(.30,.60),(.60,1)][j]
   sprite=sheet.crop((int(x0*sheet.width),0,int(x1*sheet.width),sheet.height))
  else:
   import json
   rect=json.loads(open('src/poses.js').read().split('const Poses=')[1].split(';')[0])['frames']['guan'][[0,1,5][j]]['crop']
   x,y,w,h=rect;sprite=Image.open('assets/guan.webp').crop((x,y,x+w,y+h))
  sprite=sprite.crop(sprite.getbbox());sprite.thumbnail((215,143 if j!=2 else 116),Image.Resampling.LANCZOS)
  bg=Image.open('assets/scene0.webp').resize((504,210)).crop((60,0,380,210))
  bg.paste(sprite,((320-sprite.width)//2,190-sprite.height),sprite)
  im.paste(bg,(320*j,210*row))
im.save('docs/qa/art-study.jpg',quality=88)
