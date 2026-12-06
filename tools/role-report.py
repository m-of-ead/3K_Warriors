from pathlib import Path
from PIL import Image,ImageDraw
import json
d=json.loads(Path('src/poses.js').read_text().split('const Poses=')[1].split(';')[0]);F=d['frames'];rho=d['density']
for filename in ['chronicle-poses','unarmed-poses']:
 raw=Path('src/'+filename+'.js').read_text();F.update(json.loads(raw[raw.index('{'):raw.index('};')+1]))
out=Path('docs/roles');out.mkdir(exist_ok=True)
names={'guan':'关羽','zhao':'赵云','zhang':'张飞','boss':'吕布','warden':'许褚','admiral':'曹操','elite':'精兵','guard':'刀兵','archer':'弓手','horse':'战马','rider':'关羽骑战','guan-detail':'关羽补充动作'}
labels='待机 迈步 过步 换步 蓄势 挥击 收势 追击 腾空 受击 倒地 胜势'.split()
extra={'horse':'驻立 左触地 收腿 右触地 蹬地 腾跃 半扬蹄 扬蹄'.split(),'rider':'驻马 行进 蓄势 骑击 收势 扬蹄'.split(),'guan-detail':'举刀 斜挥 归势 落地 擒拿 投摔'.split()}
import subprocess
rows=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('./src/staging').cast))"]))
for k,cn,*_ in rows:
 names[k]=cn
 if k.endswith('-sig'):extra[k]=['起手','发力','出击','随势','收势','归位']
 if k.endswith('-seat'):extra[k]=extra['rider']
images={k:Image.open('assets/'+k+'.webp').convert('RGBA') for k in names}
images['charger']=Image.open('assets/charger.webp').convert('RGBA')
size=.78
def paint(canvas,k,j,x,y):
 v=F[k][j];a,b,w,h=v['crop'];im=images[k].crop((a,b,a+w,b+h));im=im.resize((round(w/rho*size),round(h/rho*size)),Image.Resampling.LANCZOS)
 x-=v['origin'][0]*size;y-=v['origin'][1]*size;canvas.paste(im,(round(x),round(y)),im)
def paint_far(canvas,id,i,x,y):
 layer=F[id][i].get('farLeg')
 if not layer:return
 a,b,w,h=layer['crop'];left,top=layer['offset']
 im=images[id].crop((a,b,a+w,b+h)).resize((round(w/rho*size),round(h/rho*size)),Image.Resampling.LANCZOS)
 canvas.paste(im,(round(x+left*size),round(y+top*size)),im)
doc=['# 逐姿势尺寸表','', '所有尺寸为游戏像素。人工标点有误差，面腰距为面部中心至腰带中心的投影距离，装备跨度为整件装备在图中的估算长度。红线为落脚基准。姿势图按同一倍率顺序排布，腾空帧在表中省去运动高度。','']
for k,cn in names.items():
 m=F[k];n=len(m);W,H=346,(245 if (k=='rider' or k.endswith('-seat')) else 208)
 sheet=Image.new('RGB',(W*3,H*((n+2)//3)),'#64615a');draw=ImageDraw.Draw(sheet)
 doc.extend(['## '+cn,'','!['+cn+'动作图]('+k+'.jpg)',''])
 if k!='horse':doc.extend(['| 序号 | 姿势 | 面腰距 | 头高 | 装备跨度 | 图幅宽 × 高 |','|---:|---|---:|---:|---:|---:|'])
 else:doc.extend(['| 序号 | 姿势 | 臀至肩峰 | 鞍点离地 | 图幅宽 × 高 |','|---:|---|---:|---:|---:|'])
 for i,v in enumerate(m):
  xx=i%3*W;yy=i//3*H;x=xx+134;y=yy+H-20
  draw.line((xx+2,y,xx+W-2,y),fill='#e69378');draw.line((x,yy+10,x,y+5),fill='#716e66')
  draw.text((xx+8,yy+8),str(i+1).zfill(2),fill='#f1dfad')
  if (k=='rider' or k.endswith('-seat')):
   j=7 if i==5 else 1 if i==1 else 0;horse='charger' if k=='zhang-seat' else 'horse';paint_far(sheet,k,i,x,y+F[horse][j]['seat'][1]*size);paint(sheet,horse,j,x,y);y+=F[horse][j]['seat'][1]*size
  paint(sheet,k,i,x,y)
  vals=[i+1,extra.get(k,labels)[i]]
  if k=='horse':vals+=[v['barrel'],round(-v['seat'][1],1)]
  else:vals +=[round(v['trunk'],1),round(v['head'],1),round(v['gear'])]
  vals+=[' × '.join(str(round(s/rho)) for s in v['crop'][2:])]
  doc.append('| '+' | '.join(str(a) for a in vals)+' |')
 doc.append('');sheet.save(out/(k+'.jpg'),quality=84)
(out/'frames.md').write_text('\n'.join(doc))

ids=['guan','zhao','zhang','huang','wei']
size=.86
sheet=Image.new('RGB',(1050,5*226),'#b5a58e')
for j,k in enumerate(ids):
 y=j*226+204
 a=k+'-foot' if j<3 else k
 paint(sheet,a,0,74,y)
 for h,x in enumerate([248,429,601]):paint(sheet,k+'-sig',h*2,x,y)
 seat='rider' if j==0 else k+'-seat'
 horse='charger' if k=='zhang' else 'horse';paint_far(sheet,seat,0,820,y+F[horse][0]['seat'][1]*size);paint(sheet,horse,0,820,y);paint(sheet,seat,0,820,y+F[horse][0]['seat'][1]*size)
 ImageDraw.Draw(sheet).line((0,y,1050,y),fill='#9c5644')
sheet.save(out/'signatures.jpg',quality=91)
