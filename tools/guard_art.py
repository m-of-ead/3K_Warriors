"""Register the painted guard poses on the existing combat skeleton and foot plane."""
import math
from pathlib import Path
from PIL import Image
from spear_scale import manifest
from village_cavalry_art import write_manifest

D = 1.5
F = Image.Resampling.LANCZOS
# Master cell, centre of face, belt, sole line, closed palm and weapon inclination.
marks = {
    'guan':  (0, (263,82), (279,224), 496, (415,143), 76),
    'zhao':  (1, (786,89), (778,225), 496, (911,143), 71),
    'zhang': (2, (1291,92), (1307,238), 496, (1434,144), 78),
    'wei':   (3, (268,592), (268,741), 1001, (407,648), 61),
    'ma':    (4, (780,600), (778,742), 1002, (912,650), 73),
}
hero_index = {'guan':0, 'zhao':1, 'zhang':2, 'wei':4, 'ma':5}

def shape(master, key, m):
    index, (fx,fy), (bx,by), floor, (gx,gy), angle = marks[key]
    left = (index%3)*512
    top = (index//3)*512
    width = -m['face'][1]/(floor-fy)
    if key=='ma': width *= .95
    def x(v): return (v-bx)*width
    belt_y=m['face'][1]+math.sqrt(m['trunk']**2-x(fx)**2)
    m['belt']=[0,belt_y]
    lower=-belt_y/(floor-by)
    torso=(belt_y-m['face'][1])/(by-fy)
    def y(v): return belt_y+(v-by)*(torso if v<by else lower)
    body = Image.new('RGBA',(620,496))
    # Compose around a shared root with padding above the tallest standing polearm.
    cx,cy=204,470
    for a,b,scale in [(top,by,torso),(by,floor+2,lower)]:
        strip=master.crop((left,a,left+512,b))
        w=round(512*width*D)
        start=round(cy+y(a)*D);end=round(cy+y(b)*D)
        strip=strip.resize((w,end-start),F)
        body.alpha_composite(strip,(round(cx+x(left)*D),start))
    return body,(cx,cy),(x(gx),y(gy)),[x(fx),y(fy)],angle

def build():
    master=Image.open('art/guard-bodies.webp').convert('RGBA')
    arms=Image.open('assets/armaments.webp').convert('RGBA')
    specs=manifest(Path('src/unarmed-poses.js'))['armaments']
    for file, variable, names in [('src/poses.js','Poses',['guan','zhao','zhang','wei']),
                                  ('src/chronicle-poses.js','ChroniclePoses',['ma'])]:
        path=Path(file);data=manifest(path);frames=data.get('frames',data)
        for name in names:
            m=frames[name][0]
            if m.get('guardAngle'):continue
            body,(cx,cy),(gx,gy),face,angle=shape(master,name,m)
            sx,sy,w,h=specs[hero_index[name]]['crop']
            weapon=arms.crop((sx,sy,sx+w,sy+h))
            length=78 if name=='wei' else m['propLength']
            weapon=weapon.resize((round(length*D),max(2,round(length*D*h/w))),F)
            rad=math.radians(angle);ux,uy=math.cos(rad),-math.sin(rad)
            rear=length*.17 if name=='wei' else min(length*.64,(-gy-3)/-uy)
            butt=(gx-rear*ux,gy-rear*uy)
            tip=(butt[0]+length*ux,butt[1]+length*uy)
            # The grip runs along the shaft rather than the centre of a broad blade.
            shaft_axis={'guan':.52,'zhao':.44,'zhang':.50,'ma':.47,'wei':.54}[name]*weapon.height
            mid=weapon.height/2-shaft_axis
            wx=cx+D*(butt[0]+length*ux/2)-uy*mid
            wy=cy+D*(butt[1]+length*uy/2)+ux*mid
            rotated=weapon.rotate(angle,Image.Resampling.BICUBIC,expand=True)
            out=Image.new('RGBA',body.size)
            out.alpha_composite(rotated,(round(wx-rotated.width/2),round(wy-rotated.height/2)))
            out.alpha_composite(body)
            box=out.getchannel('A').getbbox()
            p=out.crop(box);origin=[(cx-box[0])/D,(cy-box[1])/D]
            m.update(face=face,origin=origin,grip=[gx,gy],guardAngle=angle,
                     trunk=math.dist(face,m['belt']),gear=length,front=p.width/D-origin[0])
            if name!='wei':m['spearEnds']=[butt,tip]
            atlas_path=Path('assets')/(name+'.webp')
            atlas=Image.open(atlas_path).convert('RGBA')
            dest=Image.new('RGBA',(max(atlas.width,p.width),atlas.height+3+p.height))
            dest.paste(atlas,(0,0));dest.paste(p,(0,atlas.height+3));m['crop']=[0,atlas.height+3,*p.size]
            dest.save(atlas_path,quality=89,method=6)
        write_manifest(path,variable,data)
    # All six cards share the same canvas, origin and pixel density, including the archer.
    base=manifest(Path('src/poses.js'))['frames'];base.update(manifest(Path('src/chronicle-poses.js')))
    for name in [*marks,'huang']:
        m=base[name][0];x,y,w,h=m['crop']
        atlas=Image.open('assets/'+name+'.webp')
        card=Image.new('RGBA',(510,405));ox,oy=m['origin']
        card.paste(atlas.crop((x,y,x+w,y+h)),(round((126-ox)*D),round((263-oy)*D)))
        card.save('assets/'+name+'-stand.webp',quality=91,method=6)

if __name__=='__main__':build()
