"""Build the weaponless pose sheets and the six ground weapons from original paintings."""
from pathlib import Path
from PIL import Image,ImageChops,ImageFilter
import json,math
def read(p):
    s=Path(p).read_text();return json.loads(s[s.index('{'):s.index('};')+1])
models=read('src/poses.js')['frames']
models.update(read('src/chronicle-poses.js'))
# Face and belt centres on a 750px wide contact print, in reading order.
marks={
'ma':[(107,37,88,94),(300,38,275,94),(494,39,476,93),(687,44,665,98),
      (117,224,96,277),(309,225,278,274),(488,223,465,277),(693,241,662,285),
      (94,405,70,449),(249,412,279,455),(414,501,469,514),(652,400,651,455)],
'zhao':[(104,37,92,84),(302,39,285,85),(493,39,476,85),(687,37,668,83),
        (110,225,92,271),(302,224,271,270),(482,225,464,271),(681,240,660,282),
        (88,404,69,449),(255,414,283,455),(401,516,457,523),(654,410,659,459)],
'huang':[(110,26,91,84),(296,29,271,84),(483,25,459,82),(677,29,652,84),
         (109,217,90,275),(297,215,266,265),(487,218,463,270),(682,225,652,276),
         (96,405,73,450),(256,406,286,452),(391,524,448,531),(658,403,657,456)],
'wei':[(99,28,82,89),(301,29,279,85),(488,29,464,85),(674,29,653,87),
       (107,219,85,268),(304,220,273,266),(486,219,460,270),(681,229,650,273),
       (86,406,62,449),(248,405,280,449),(524,521,467,504),(650,411,659,454)]}
frames={}
def pack(name,pieces,meta,cols):
    w=max(p.width for p in pieces)+3;h=max(p.height for p in pieces)+3
    out=Image.new('RGBA',(w*cols,h*math.ceil(len(pieces)/cols)))
    for i,p in enumerate(pieces):
        x=i%cols*w;y=i//cols*h;out.paste(p,(x,y));meta[i]['crop']=[x,y,*p.size]
    out.save('assets/'+name+'.webp',quality=88,method=4);frames[name]=meta
for model,points in marks.items():
    im=Image.open('art/'+model+'-equipment.webp').convert('RGBA')
    if model=='wei':
        r,g,b,a=im.split();minimum=ImageChops.darker(ImageChops.darker(r,g),b)
        im.putalpha(ImageChops.multiply(a,minimum.point(lambda v:max(0,min(255,(239-v)*13)))))
    ref=models[model][0];factor=im.width/750;pieces=[];meta=[]
    for i,(fx,fy,bx,by) in enumerate(points):
        row=i//4;col=i%4
        xs=[0,186,360,567,750] if row==2 else [0,188,375,562,750]
        box=(round(xs[col]*factor),round(im.height*row/3),round(xs[col+1]*factor),round(im.height*(row+1)/3))
        crop=im.crop(box);alpha=crop.getchannel('A')
        mask=alpha.point(lambda a:255 if a>115 else 0).filter(ImageFilter.MedianFilter(3))
        edges=mask.getbbox();crop=crop.crop(edges);left=(box[0]+edges[0])/factor;top=(box[1]+edges[1])/factor
        floor=(box[1]+edges[3])/factor;trunk=math.hypot(fx-bx,fy-by)
        scale=ref['trunk']/trunk if i>=4 else -ref['face'][1]/(floor-fy)
        p=crop.resize((max(1,round(crop.width/factor*scale*1.5)),max(1,round(crop.height/factor*scale*1.5))),Image.Resampling.LANCZOS)
        ox=(bx-left)*scale;oy=p.height/1.5
        meta.append(dict(origin=[round(ox,2),round(oy,2)],face=[round((fx-bx)*scale,2),round((fy-floor)*scale,2)],
             belt=[0,round((by-floor)*scale,2)],trunk=round(trunk*scale,2),head=ref['head'],gear=0,front=round(p.width/1.5-ox,2),source=list(crop.size),preview=list(p.size)))
        pieces.append(p)
    pack(model+'-bare',pieces,meta,4)
im=Image.open('art/armaments-equipment.webp').convert('RGBA');factor=im.width/750
pieces=[]
from village_cavalry_art import make_weapon
for j,(a,b) in enumerate([(0,58),(58,94),(94,132),(132,177),(177,212),(212,250)]):
    p=im.crop((0,round(a*factor),im.width,round(b*factor)))
    p=p.crop(p.getchannel('A').point(lambda v:255 if v>110 else 0).getbbox())
    if j==2:p=make_weapon()
    p.thumbnail((420,100),Image.Resampling.LANCZOS);pieces.append(p)
pack('armaments',pieces,[{} for p in pieces],1)
Path('src/unarmed-poses.js').write_text('const UnarmedPoses='+json.dumps(frames,separators=(',',':'))+';\nif(typeof module!=="undefined")module.exports=UnarmedPoses;\n')
