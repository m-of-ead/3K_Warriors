"""Register Zhang Jiao's original standing and seated paintings on one body scale."""
from pathlib import Path
from PIL import Image
from spear_scale import manifest
from village_cavalry_art import write_manifest
import math

# Measured in a 1000 × 750 view of the master, recorded as face, belt, floor/seat.
MARKS = [
    ((133,36),(133,107),(133,246)), ((382,37),(380,108),(379,244)),
    ((635,38),(628,108),(627,245)), ((879,36),(868,107),(868,245)),
    ((131,287),(127,359),(127,494)), ((383,286),(377,359),(377,494)),
    ((610,300),(623,372),(630,493)), ((953,451),(879,430),(877,485)),
    ((128,545),(126,617),(119,662)), ((377,542),(372,615),(368,661)),
    ((628,544),(624,616),(620,662)), ((878,545),(872,617),(866,662)),
]
HEAD_HEIGHT = [25.5,25.2,25.4,25.7,25.5,25.3,25.2,26.1,25.6,25.3,25.5,25.4]
GAME_SCALE = .66
DENSITY = 1.5

def build():
    master = Image.open('art/zhang-jiao-poses.webp').convert('RGBA')
    source_scale = master.width / 1000
    path = Path('src/chronicle-poses.js')
    meta = manifest(path)
    # Several gameplay frames intentionally hold the same painting.
    for name, first, order in [('ritualist',0,[0,1,2,1,3,4,5,4,2,6,7,0]),
                               ('ritualist-seat',8,[0,0,1,2,3,1])]:
        cells=[]
        for i in sorted(set(order)):
            index = first+i
            (fx,fy),(bx,by),(ox,oy)=MARKS[index]
            row,col=divmod(index,4)
            left,right=col*250,(col+1)*250
            if row==1 and col==2:right=731
            if row==1 and col==3:left=731
            box=tuple(round(v*source_scale) for v in (left,row*250,right,(row+1)*250))
            raw=master.crop(box)
            alpha=raw.getchannel('A').point(lambda v: 0 if v<18 else v)
            raw.putalpha(alpha)
            bounds=alpha.getbbox()
            sprite=raw.crop(bounds)
            # Preserve aspect ratio. A small correction to the painted casting
            # torso keeps the transition into recovery within two percent.
            span=math.dist((fx,fy),(bx,by))
            scale=GAME_SCALE
            if index in (3,4,5):
                scale*=min(1,math.dist(MARKS[0][0],MARKS[0][1])*1.02/span)
            w,h=[round(v*DENSITY*scale/source_scale) for v in sprite.size]
            sprite=sprite.resize((w,h),Image.Resampling.LANCZOS)
            local=lambda x,y:[round((x-ox)*scale,2),round((y-oy)*scale,2)]
            origin=[(ox-(box[0]+bounds[0])/source_scale)*scale,(oy-(box[1]+bounds[1])/source_scale)*scale]
            record=dict(face=local(fx,fy),belt=local(bx,by),origin=origin,
                        head=round(HEAD_HEIGHT[index]*scale,2),trunk=round(span*scale,2),
                        gear=round((177 if first else 231)*scale),front=round(w/DENSITY-origin[0],2))
            cells.append((sprite,record))
        cols=4;cw=max(im.width for im,_ in cells)+4;ch=max(im.height for im,_ in cells)+4
        sheet=Image.new('RGBA',(cw*cols,ch*math.ceil(len(cells)/cols)))
        for i,(im,r) in enumerate(cells):
            x=i%cols*cw;y=i//cols*ch;sheet.paste(im,(x,y));r['crop']=[x,y,*im.size]
        sheet.save('assets/'+name+'.webp',quality=83,method=6)
        meta[name]=[cells[i][1] for i in order]
    write_manifest(path,'ChroniclePoses',meta)

if __name__=='__main__':
    build()
