"""Register the charger, armoured infantry and saddle variants in game pixels."""
import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageChops
from pack_roles import pack
from spear_scale import manifest, extend
from village_cavalry_art import write_manifest

D = 1.5
F = Image.Resampling.LANCZOS
CHARGER = [(86,78,224,70,185,86,252),(463,78,601,70,561,86,252),
           (87,350,225,340,187,362,525),(462,350,600,339,561,362,525),
           (88,618,226,604,188,623,778),(462,618,600,603,561,624,775),
           (86,918,208,872,182,899,1100),(464,948,554,855,524,905,1106)]
# Pose cells, face / belt / sole and butt / tip on the full 800px-high master.
LI = [
 (0,0,195,198,51,55,47,102,194,74,192,74,4),(211,0,427,198,286,56,286,103,194,313,192,313,4),(454,0,708,198,538,60,532,106,194,559,192,559,4),
 (0,199,202,394,65,260,60,307,392,84,389,84,202),(214,199,444,381,299,237,286,282,348,223,308,390,206),(456,199,707,381,553,230,538,273,340,474,258,697,227),
 (0,395,201,563,71,422,63,467,535,7,486,174,404),(214,384,445,562,316,421,301,460,529,276,435,438,510),(451,382,708,563,570,415,552,458,546,475,446,666,413),
 (0,575,194,787,92,607,117,650,734,140,725,6,597),(212,582,466,658,372,612,315,608,635,348,628,463,622),(464,582,707,799,533,653,530,700,793,557,790,556,592)]
JIE = [
 (0,0,190,199,49,59,44,104,197,70,195,70,4),(226,0,428,199,298,59,290,105,196,316,195,316,4),(456,0,727,199,522,60,515,107,198,537,195,536,3),
 (0,201,196,395,47,259,42,305,391,61,386,61,203),(219,200,444,385,322,228,300,271,352,239,291,423,225),(459,198,727,386,578,229,556,273,342,525,250,722,239),
 (0,397,208,582,50,421,48,470,554,4,494,182,422),(222,395,445,582,301,452,308,502,581,245,489,417,399),(470,390,727,582,560,421,547,467,563,482,471,671,415),
 (0,589,202,790,42,610,65,655,750,16,663,180,726),(225,589,445,681,394,621,338,624,646,0,0,0,0),(459,589,727,800,533,653,534,703,796,502,793,501,594)]

def crop_region(im,box,k):
    box=tuple(round(v*k) for v in box)
    p=im.crop(box)
    bounds=p.getchannel('A').point(lambda a:255 if a>90 else 0).getbbox()
    return p.crop(bounds), (box[0]+bounds[0])/k,(box[1]+bounds[1])/k

def charger():
    im=Image.open('art/zhang-charger.webp').convert('RGBA')
    im.putalpha(im.getchannel('A').point(lambda a:min(255,max(0,(a-142)*6))))
    k=im.width/750
    records=[];parts=[]
    for i,(cx,cy,wx,wy,sx,sy,floor) in enumerate(CHARGER):
        x=[0,366,750];y=[0,270,540,785,1125]; col=i%2;row=i//2
        p,left,top=crop_region(im,(x[col],y[row],x[col+1],y[row+1]),k)
        s=129/math.hypot(wx-cx,wy-cy)
        # Airborne silhouettes keep their lift relative to the neutral hoof plane.
        if i in (2,4,5):floor=sy+155/s
        def point(x,y):return [round((x-sx)*s,2),round((y-floor)*s,2)]
        parts.append(p.resize(tuple(max(1,round(n/k*s*D)) for n in p.size),F))
        records.append(dict(origin=[(sx-left)*s,(floor-top)*s],croup=point(cx,cy),withers=point(wx,wy),seat=point(sx,sy),barrel=129,source=list(p.size)))
    pack('charger',parts,records,D,2)
    with Image.open('assets/charger.webp') as atlas:
        atlas.save('assets/charger.webp',quality=77,alpha_quality=85,method=6)
    return records

def armour(id,rows,length,height):
    im=Image.open('art/'+id+'-armoured.webp').convert('RGBA');k=im.height/800
    im.putalpha(im.getchannel('A').point(lambda a:0 if a<32 else a))
    parts=[];frames=[]
    for i,(*box,fx,fy,bx,by,floor,x1,y1,x2,y2) in enumerate(rows):
        p,left,top=crop_region(im,box,k)
        trunk=math.hypot(fx-bx,fy-by)
        if i==0:reference=height/(floor-fy)*trunk
        s=height/(floor-fy) if i<4 else reference/trunk
        p=p.resize(tuple(max(1,round(n/k*s*D)) for n in p.size),F)
        # Ground at the actual sole. A raised pole or fluttering cloth may extend below it.
        ox=(bx-left)*s;oy=(floor-top)*s
        m=dict(face=[(fx-bx)*s,(fy-floor)*s],belt=[0,(by-floor)*s],trunk=trunk*s,head=reference*.365,gear=length,source=list(p.size),preview=list(p.size))
        if x1!=x2 or y1!=y2:
            ends=((x1-left)*s*D,(y1-top)*s*D,(x2-left)*s*D,(y2-top)*s*D)
            p,px,py,new=extend(p,ends,length)
            m['spearEnds']=[[(new[j]/D)-ox,(new[j+1]/D)-oy] for j in [0,2]]
            m.update(propLength=length,spearMetres=round(length/86.5,3))
            ox+=px/D;oy+=py/D
        if i not in (8,10):
            # Keep stray antialiased pixels below the boot from moving the ground plane.
            p=p.crop((0,0,p.width,min(p.height,max(1,round(oy*D)+1))))
        m.update(origin=[ox,oy],front=p.width/D-ox)
        parts.append(p);frames.append(m)
    return pack(id,parts,frames,D,3)

def frame(id,poses,i):
    m=poses[id][i];x,y,w,h=m['crop']
    with Image.open('assets/'+id+'.webp') as atlas:
        return atlas.crop((x,y,x+w,y+h)).convert('RGBA'),m

# Coordinates on 150 × 172 registration thumbnails. Saddle at (65,94), scale .85.
# Trace the inside seam of Ma Chao's far thigh on every pose. The far greave is
# painted behind the horse; his other thigh and boot remain in the front atlas.
MA_SEAMS=[
 [(49,87),(65,94),(69,103),(68,111),(62,128),(60,153)],
 [(44,85),(60,91),(66,101),(64,112),(58,132),(55,154)],
 [(49,86),(64,93),(74,100),(71,113),(65,130),(64,155)],
 [(48,80),(63,86),(72,98),(66,111),(61,130),(60,152)],
 [(45,81),(62,89),(71,99),(69,110),(62,126),(63,150)],
 [(48,81),(65,85),(80,96),(78,111),(74,128),(78,156)]]

def split_ma(poses):
    key='ma-seat';records=poses[key]
    if 'farLeg' in records[0]:return
    near=[];far=[];meta=[]
    for i,m in enumerate(records):
        im,_=frame(key,poses,i);ox,oy=m['origin']
        def xy(x,y):return (((x-65)/.85+ox)*D,((y-94)/.85+oy)*D)
        seam=MA_SEAMS[i];mask=Image.new('L',im.size)
        # Include all the far boot, leave spear, reins and mantle above its thigh.
        polygon=[xy(-100,seam[0][1]),*[xy(x,y) for x,y in seam],xy(-100,seam[-1][1])]
        ImageDraw.Draw(mask).polygon(polygon,fill=255)
        alpha=im.getchannel('A');leg=im.copy();leg.putalpha(ImageChops.multiply(alpha,mask))
        box=leg.getchannel('A').getbbox();im.putalpha(ImageChops.multiply(alpha,ImageChops.invert(mask)))
        near.append(im);far.append(leg.crop(box));meta.append({'offset':[box[0]/D-ox,box[1]/D-oy]})
    pack(key,near+far,records+meta,D,3)
    for m,leg in zip(records,meta):m['farLeg']=leg

# Mounts use the same head, helmet, armour, hands and weapon as each officer on foot.
# The standing legs are replaced below the cuirass by an articulated seated leg.
COMMANDERS=['boss','warden','admiral','li','ren','dao','jie','yan','liao','pin','yuan']
def officers(poses):
    images=[];metadata=[];groups={}
    for id in COMMANDERS:
        groups[id+'-seat']=[]
        for i,j in enumerate([0,1,4,5,6,9]):
            src,m=frame(id,poses,j);low,d=frame('ma-seat',poses,i)
            dx,dy=d['origin'];qx,qy=d['belt'];ox,oy=m['origin'];bx,by=m['belt']
            # Paste in saddle coordinates before trimming. Preserve the weapon on
            # either side of the standing legs, including long shafts held upright.
            size=(916,630);cx,cy=400,355
            out=Image.new('RGBA',size)
            def place(p,x,y):out.alpha_composite(p,(round(cx+x*D),round(cy+y*D)))
            lx,ly=(dx+qx)*D,(dy+qy)*D
            near=Image.new('L',low.size)
            # Take the seated near-side thigh and greave only, below the spear.
            ImageDraw.Draw(near).polygon([(lx-12*D,ly+20*D),(lx+22*D,ly+14*D),(lx+73*D,ly+26*D),(lx+87*D,ly+139*D),(lx-7*D,ly+139*D)],fill=255)
            low.putalpha(ImageChops.multiply(low.getchannel('A'),near));place(low,-dx-qx,-dy-qy-24)
            cut=(by+oy+16)*D
            mask=Image.new('L',src.size);draw=ImageDraw.Draw(mask);draw.rectangle((0,0,src.width,cut),fill=255)
            if m.get('spearEnds'):
                line=[((x+ox)*D,(y+oy)*D) for x,y in m['spearEnds']]
                draw.line(line,fill=255,width=7)
            src.putalpha(ImageChops.multiply(src.getchannel('A'),mask));place(src,-ox-bx,-oy-by-24)
            box=out.getchannel('A').getbbox();p=out.crop(box)
            root=[(cx-box[0])/D,(cy-box[1])/D]
            v=dict(origin=root,face=[m['face'][0]-bx,m['face'][1]-by-24],belt=[0,-24],head=m['head'],trunk=m['trunk'],gear=m['gear'],front=p.width/D-root[0])
            for key in ['spearMetres','propLength']:
                if key in m:v[key]=m[key]
            if m.get('spearEnds'):v['spearEnds']=[[x-bx,y-by-24] for x,y in m['spearEnds']]
            groups[id+'-seat'].append(v);images.append(p);metadata.append(v)
    # Rows have very different shaft and plume widths. Use a shelf atlas.
    x=y=rowh=0;positions=[]
    for p,v in zip(images,metadata):
        if x+p.width>2048:x=0;y+=rowh+3;rowh=0
        positions.append((x,y));v['crop']=[x,y,p.width,p.height]
        x+=p.width+3;rowh=max(rowh,p.height)
    sheet=Image.new('RGBA',(2048,y+rowh))
    for p,xy in zip(images,positions):sheet.paste(p,xy)
    sheet.save('assets/command-seats.webp',quality=65,alpha_quality=80,method=6)
    return groups

def build():
    path=Path('src/poses.js');data=manifest(path);p=data['frames']
    p['li']=armour('li',LI,190,136);p['jie']=armour('jie',JIE,192,139);p['charger']=charger()
    chron=Path('src/chronicle-poses.js');extra=manifest(chron);split_ma(extra)
    write_manifest(chron,'ChroniclePoses',extra)
    p.update(officers({**p,**extra}))
    write_manifest(path,'Poses',data)

if __name__=='__main__':build()
