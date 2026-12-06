"""Pack the original campaign plates and poses. All landmarks are measured on the indicated preview.
Run with Pillow from the repository root. The rider origin is the saddle; all other origins register to the floor.
"""
from pathlib import Path
import json, math
from PIL import Image
art, assets = Path('art'), Path('assets')
def source(name):
    return Image.open(art / (name+'-chronicle.webp'))
# Landmarks use (face x, y, belt x, y, ground/seat y), in reading order.
marks={
 'ma':[(94,37,83,94,175),(283,39,272,95,176),(470,39,466,94,176),(665,41,653,98,176),
       (79,232,72,284,348),(275,235,250,282,348),(452,235,436,285,349),(650,254,615,294,346),
       (100,410,84,460,504),(224,421,253,464,537),(390,514,445,526,546),(637,421,628,472,546)],
 'yuan':[(85,22,82,72,155),(246,23,240,73,154),(416,22,410,72,154),
         (92,190,84,239,314),(251,199,235,246,314),(401,199,385,246,313),
         (75,367,63,414,477),(286,371,255,410,478),(412,359,398,404,472),
         (51,520,75,560,638),(301,585,251,585,604),(408,515,401,564,639)],
 'ma-sig':[(114,62,103,117,207),(353,86,334,130,204),(629,98,605,145,201),
           (121,313,106,357,445),(360,307,352,355,441),(620,291,613,347,444)],
 'ma-seat':[(134,69,124,121,148),(404,78,382,125,150),(603,67,591,120,147),
            (140,322,112,367,391),(379,311,364,362,389),(588,308,597,355,384)]
}
# Explicit column boundaries for foreshortened or horizontal poses crossing the regular grid.
layouts={
 'ma':(750,563,[0,186,366,563],[[1,193,383,565,750],[1,184,387,552,750],[1,184,355,565,750]],1.055),
 'yuan':(488,650,[0,160,320,483,650],[[0,160,322,488]]*4,1.083),
 'ma-sig':(750,500,[0,245,500],[[0,235,472,750],[0,245,510,750]],.99),
 'ma-seat':(750,500,[0,248,500],[[0,258,498,750],[0,268,505,750]],1.01)
}
frames={}
for name, points in marks.items():
    im=source(name).convert('RGBA')
    width,height,rows,columns,neutral_scale=layouts[name]
    k=im.width/width
    pieces=[]; meta=[]
    for row,xs in enumerate(columns):
        for col in range(len(xs)-1):
            i=len(pieces);cell=(xs[col],rows[row],xs[col+1],rows[row+1])
            left,top,right,bottom=[round(v*k) for v in cell]
            patch=im.crop((left,top,right,bottom))
            box=patch.getchannel('A').point(lambda x: 255 if x>90 else 0).getbbox()
            patch=patch.crop(box)
            left=(left+box[0])/k;top=(top+box[1])/k
            fx,fy,bx,by,base=points[i]
            if name!='ma-seat':
                base=top+patch.height/k
            trunk=math.hypot(fx-bx,fy-by)
            scale=(54.8 if name.startswith('ma') else 54)/trunk
            if name in ('ma','yuan') and i<4:
                scale=(137 if name=='ma' else 144)/(base-fy)
            if name=='ma-seat':
                base=by+22/scale  # seated belt height above the common saddle
            patch=patch.resize(tuple(max(1,round(v/k*scale*1.5)) for v in patch.size), Image.Resampling.LANCZOS)
            ox=(bx-left)*scale; oy=(base-top)*scale
            face=[round((fx-bx)*scale,2),round((fy-base)*scale,2)]
            belt=[0,round((by-base)*scale,2)]
            meta.append(dict(origin=[round(ox,2),round(oy,2)],face=face,belt=belt,
                trunk=round(math.hypot((fx-bx)*scale,(fy-by)*scale),2),head=18.9 if name.startswith('ma') else 20,gear=round((156 if name.startswith('ma') else 79)*scale),
                front=round(patch.width/1.5-ox,2),source=list(patch.size),preview=list(patch.size)))
            pieces.append(patch)
    cols=len(columns[0])-1
    cw=max(p.width for p in pieces)+4;ch=max(p.height for p in pieces)+4
    sheet=Image.new('RGBA',(cw*cols,ch*len(columns)))
    for i,patch in enumerate(pieces):
        x,y=(i%cols)*cw,(i//cols)*ch;sheet.paste(patch,(x,y));meta[i]['crop']=[x,y,*patch.size]
    sheet.save(assets/(name+'.webp'),quality=87,method=6)
    if name=='ma':
        card=Image.new('RGBA',(462,275));x,y=meta[0]['origin'];card.paste(pieces[0],(round((116-x)*1.5),round((174-y)*1.5)));card.save(assets/'ma-stand.webp',quality=91,method=6)
    frames[name]=meta
js='const ChroniclePoses='+json.dumps(frames,separators=(',',':'))+';\nif(typeof module!=="undefined")module.exports=ChroniclePoses;\n'
Path('src/chronicle-poses.js').write_text(js)
portrait=source('ma-portrait');portrait.thumbnail((500,420));portrait.save(assets/'ma-portrait.webp',quality=87)
plates=Image.open(art/'chronicle-painted.webp')
for i in range(12):
    x=i%3;y=i//3
    frame=plates.crop((round(x*plates.width/3)+1,round(y*plates.height/4)+1,round((x+1)*plates.width/3)-1,round((y+1)*plates.height/4)-1))
    frame.save(assets/('chronicle-'+str(i+1)+'.webp'),quality=92,method=6)
