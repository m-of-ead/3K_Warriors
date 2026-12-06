"""Equipment registration in each pose's annotation plane. Body and floor stay fixed."""
import math
from statistics import median
from PIL import Image, ImageChops, ImageDraw

# The two points follow the painted grip from the hand to the middle of its guard.
# A closed fist sometimes hides most of the grip. Register on the exposed brass.
SWORD = {
    'zhao-foot': [
        (48.5,42.35,52.5,42.1),(53,41.5,57,41.1),(49.6,42.4,53.8,41.6),
        (53.3,39.8,57.4,38.9),(15,10,25.2,10.8),(80.8,19.6,85.0,19.9),
        (58.5,39.2,65.6,36.5),(77.5,21.0,82.2,21.9),(65.4,33.3,70.4,31.3),
        (35,40.0,45.3,36.9),(85.1,19.8,89.3,18.9),(29.4,38.1,34.3,40.0),
    ],
    'zhao-sig': [
        (44.0,55.1,54.1,54.9),(39,42.6,48.4,38.5),(70.2,7.8,76.8,5.9),
        (69.7,32.5,80.5,35.2),(83.7,39.7,87.3,41.7),(32.2,36.0,40.0,37.5),
    ],
}

# Hammer head polygons start at the shaft socket. A scale around that socket
# grows the carved head in both dimensions while the shaft and hands stay put.
HEAD = [
    [(47,40),(47,33),(60,33),(60,47),(47,47)],
    [(48,39),(48,32),(61,32),(61,47),(48,47)],
    [(44,40),(44,33),(57,33),(57,48),(44,48)],
    [(51,39),(51,32),(64,32),(64,47),(51,47)],
    [(33,9),(31,5),(43,0.8),(47,11),(36,15)],
    [(82,16),(82,8),(95,8),(95,23),(82,23)],
    [(64,50),(68,43),(81,49),(75,65),(60,59)],
    [(80,23),(80,14),(95,14),(95,31),(80,31)],
    [(66,27),(66,18),(81,18),(81,35),(66,35)],
    [(59,31),(59,21),(74,21),(74,39),(59,39)],
    [(83,15),(83,8),(95,8),(95,22),(83,22)],
    [(53,40),(53,32),(66,32),(66,48),(53,48)],
]

# Coordinates of the painted gunmetal and wood on the preview grid.
# Spear entries give the rear tip, forward fist, original point and any bend.
LANCE = {
 'zhao':[
  (0,29,47,27.8,95,27.2),(0,28.8,45.4,27.7,95,27.1),
  (0,29.2,47,28.2,95,27.5),(0,30,46.8,28.4,95,27.2),
  (0,9.4,51.2,10.8,95,11.7),(0,27,56.6,13.3,95,12),
  (0,28.7,48.3,26.3,95,24.7),(0,13.8,53.5,13.1,95,12.4),
  (0,24.2,51.3,21.6,95,20.2),(0,26.1,31,23.9,95,21.3),
  (0,12.4,52,10.9,95,10.4),(0,29.3,28.6,28,95,26.5)],
 'zhao-seat':[
  (0,32.2,47.8,31.4,95,30.7),(0,30.2,42.1,29.7,95,28.6),
  (13,19.5,54.3,18.9,95,18.2),(0,16.4,52,16,95,16),
  (0,18.6,52,18.3,95,18.1),(0,27.3,43.8,26.5,95,25.7)]
}
# Last coordinates are the photographed guard, followed by the old blade tip.
DAO=[
 (12.9,42.6,62,39.5),(18.0,42.0,67,39),(15,42.5,61,40.2),
 (22.5,40.9,70,39.1),(21.5,12.6,76,9.5),(62.6,14.7,95,10.8),
 (37.7,42.2,90,57.9),(64.1,16,95,14.4),(34.0,28.7,95,24),
 (32.0,34,90,24.8),(56.8,15.6,95,14.2),(17.7,42.7,74,37.5)
]

def strip_old_prop(image, start, end, unit, below, above):
    """Restore the narrow background strip crossed by the painted prop.
    Adjacent opaque pixels belong to cloth. Open silhouette edges retain alpha.
    """
    x0,y0=start
    x1,y1=end
    if x1<=x0:return
    pix=image.load()
    for x in range(max(0,int(x0*unit)),min(image.width,math.ceil(x1*unit))):
        along=(x/unit-x0)/(x1-x0)
        cy=(y0+(y1-y0)*along)*unit
        lo=max(0,math.floor(cy-above*unit));hi=min(image.height,math.ceil(cy+below*unit))
        if lo>=hi:continue
        top=pix[x,lo-1] if lo else (0,0,0,0)
        bottom=pix[x,hi] if hi<image.height else (0,0,0,0)
        for y in range(lo,hi):
            t=(y-lo+1)/(hi-lo+1)
            if top[3]<80 or bottom[3]<80:
                pix[x,y]=(0,0,0,0)
            else:
                pix[x,y]=tuple(round(a+(b-a)*t) for a,b in zip(top,bottom))

def weapon_layers(lance_pose,dao_pose,lance_length,density):
    def plane(pose,w,h):
        return pose.resize((w*5,h*5),Image.Resampling.LANCZOS)
    # Undistorted painted tip with its tassel, a clean grain sample and butt cap.
    base=plane(lance_pose,95,51)
    level=base.transform((475,65),Image.Transform.AFFINE,(1,0,0,-.019,1,119),Image.Resampling.BICUBIC)
    atlas_width=round(lance_length*density)
    lance=Image.new('RGBA',(atlas_width,34))
    def wood(box,size,x):
        lance.alpha_composite(level.crop(box).resize(size,Image.Resampling.LANCZOS),(x,0))
    wood((258,0,307,65),(atlas_width-85,34),12)
    wood((0,0,31,65),(16,34),0)
    wood((318,0,475,65),(85,34),atlas_width-85)
    base=plane(dao_pose,95,56)
    # Extract the single-edged blade from the fully extended, unoccluded pose.
    dao=base.crop((313,47,475,85))
    return {'lance':(lance,13.2),'lanceLength':lance_length,'dao':(dao,27)}

def shaft_axis(image, unit, gx, gy, tx, ty, start):
    """Fit the original handle axis using exposed, narrow runs of solid alpha."""
    alpha=image.getchannel('A')
    samples=[]
    for x in range(start,67):
        expected=gy+(ty-gy)*(x-gx)/(tx-gx)
        cx=min(image.width-1,round(x*unit))
        pixels=[y for y in range(max(0,round((expected-3.5)*unit)),
                                 min(image.height,round((expected+3.5)*unit)))
                if alpha.getpixel((cx,y))>96]
        if pixels and pixels[-1]-pixels[0]<2.2*unit:
            samples.append((x,(pixels[0]+pixels[-1])/(2*unit)))
    slopes=[(b[1]-a[1])/(b[0]-a[0]) for a in samples for b in samples if b[0]-a[0]>=8]
    if not slopes:
        return gy,ty
    slope=median(slopes)
    center=median(y-(x-gx)*slope for x,y in samples)
    return center,center+(tx-gx)*slope

def registered_prop(image,key,index,unit,scale,meta,props):
    is_lance=key in LANCE
    original=image.copy()
    if is_lance:
        bx,by,gx,gy,tx,ty=LANCE[key][index]
        # Some drawn thrusts hide the rear shaft, or show a disconnected diagonal.
        hidden=(key=='zhao' and index in (5,7)) or (key=='zhao-seat' and index in (3,4))
        gy,ty=shaft_axis(original,unit,gx,gy,tx,ty,int(gx+2) if hidden else int(bx+4))
        if key=='zhao' and index==5:
            strip_old_prop(image,(0,27.0),(25,20.8),unit,2.3,2.2)
        elif not hidden:
            strip_old_prop(image,(bx,by),(gx-1,gy),unit,2.0,2.0)
        strip_old_prop(image,(gx+1,gy),(64,gy+(ty-gy)*(64-gx)/(tx-gx)),unit,2.0,2.0)
        strip_old_prop(image,(64,gy+(ty-gy)*(64-gx)/(tx-gx)),(tx+1,ty),unit,7,3)
        if not hidden:
            # Limit repairs on the body to the thin old shaft. Reconstruct
            # each side from immediately adjacent cloth, keeping its contour.
            l=round(bx*unit);r=round((gx+2)*unit)
            image.paste(original.crop((l,0,r,image.height)),(l,0))
            slope=(ty-gy)/(tx-gx)
            fitted_by=gy+(bx-gx)*slope
            strip_old_prop(image,(bx,fitted_by),(gx+2,gy+2*slope),unit,1.18,1.18)
            # The ornate butt cap is thicker than the shaft. Remove its
            # full silhouette where the old weapon extended into open air.
            strip_old_prop(image,(bx,fitted_by),(bx+6,fitted_by+6*slope),unit,2.0,2.0)
        texture,axis=props['lance']
        fraction=.41 if hidden else .53 if index not in (9,10,11) else (.34 if index in (9,11) else .49)
        angle=math.atan2(ty-gy,tx-gx)
        length=props['lanceLength']
        attach=fraction*texture.width
    else:
        gx,gy,tx,ty=DAO[index]
        strip_old_prop(image,(gx,gy),(tx+1,ty),unit,4.0,2.2)
        # Protect the visible outline of the torso and the off hand where they
        # occlude the old blade. Calibrated in the same annotation plane.
        edge=[31,36,30,40,41,63,50,65,56,54,74,39][index]
        stop=round(edge*unit)
        patch=original.crop((0,0,stop,image.height))
        repaired=image.crop((0,0,stop,image.height))
        keep=Image.new('L',patch.size)
        for x in range(round(gx*unit),stop):
            cy=round((gy+(ty-gy)*(x/unit-gx)/(tx-gx))*unit)
            for y in range(max(0,cy-round(1.3*unit)),min(image.height,cy+round(2.6*unit))):
                r,g,b,a=patch.getpixel((x,y))
                if a>128 and max(r,g,b)-min(r,g,b)<38 and repaired.getpixel((x,y))[3]>230:
                    keep.putpixel((x,y),255)
        patch.paste(repaired,mask=keep)
        image.paste(patch,(0,0))
        texture,axis=props['dao']
        # Fixed blade length. Keep its subtle upturned point on the painted blade.
        angle=math.atan2(ty-gy,tx-gx)+.07
        texture=texture.resize((81,16),Image.Resampling.LANCZOS)
        axis=11.5
        length=54
        attach=0
    dx,dy=math.cos(angle),math.sin(angle)
    # All frames use the same bitmap, atlas density and hilt-to-tip distance.
    cx=gx*unit+(texture.width/2-attach)*dx-(texture.height/2-axis)*dy
    cy=gy*unit+(texture.width/2-attach)*dy+(texture.height/2-axis)*dx
    rotated=texture.rotate(-math.degrees(angle),Image.Resampling.BICUBIC,expand=True)
    left=round(cx-rotated.width/2);top=round(cy-rotated.height/2)
    pad=max(0,-left)
    board=Image.new('RGBA',(max(image.width,left+rotated.width)+pad,image.height))
    board.alpha_composite(image,(pad,0))
    board.alpha_composite(rotated,(left+pad,top))
    # Rear of a thrust passes behind the body. On other lance poses preserve
    # the original portion between hands. That includes both gripping fingers.
    if is_lance:
        rear_hand={
          'zhao':[31,30,31,31,20,0,27,0,31,31,52,29],
          'zhao-seat':[31,26,26,0,0,25]}[key][index]
        if hidden:
            stop=round((gx+1)*unit)
            body=image.crop((0,0,stop,image.height))
            board.alpha_composite(body,(pad,0))
        else:
            for hand_x in set((rear_hand,gx)):
                hand_y=gy+(hand_x-gx)*math.tan(angle)
                cx_hand,cy_hand=round(hand_x*unit),round(hand_y*unit)
                rx,ry=round(1.75*unit),round(1.75*unit)
                box=(cx_hand-rx,cy_hand-ry,cx_hand+rx+1,cy_hand+ry+1)
                fist=original.crop(box)
                mask=Image.new('L',fist.size)
                ImageDraw.Draw(mask).ellipse((0,0,fist.width-1,fist.height-1),fill=255)
                board.paste(fist,(pad+box[0],box[1]),ImageChops.multiply(mask,fist.getchannel('A')))
    elif index in (6,8,9,10):
        hand=[(47,47),(54,27),(51,30),(71,14)][(6,8,9,10).index(index)]
        a,b=(round(v*unit) for v in hand)
        box=(a-round(1.6*unit),b-round(1.5*unit),a+round(1.6*unit),b+round(1.5*unit))
        board.alpha_composite(original.crop(box),(pad+box[0],box[1]))
    meta['gear']=length if is_lance else 67
    meta['propLength']=length
    right=board.getchannel('A').getbbox()[2]
    return board.crop((0,0,right,board.height)),pad,0


def equipment(image, key, index, unit, game_scale, meta, props):
    px=lambda v:round(v*unit)
    if key in LANCE or key=='elite':
        return registered_prop(image,key,index,unit,game_scale,meta,props)
    if key=='warden':
        points=[(px(x),px(y)) for x,y in HEAD[index]]
        mask=Image.new('L',image.size)
        ImageDraw.Draw(mask).polygon(points,fill=255)
        box=mask.getbbox()
        head=Image.new('RGBA',image.size)
        head.paste(image,mask=mask)
        head=head.crop(box)
        zoom=1.48
        enlarged=head.resize(tuple(round(v*zoom) for v in head.size),Image.Resampling.LANCZOS)
        anchor_x,anchor_y=points[0]
        x=round(anchor_x-(anchor_x-box[0])*zoom)
        y=round(anchor_y-(anchor_y-box[1])*zoom)
        y=min(y,image.height-enlarged.height) if index==6 else y
        pad=max(0,-y)
        board=Image.new('RGBA',(max(image.width,x+enlarged.width),max(image.height,y+enlarged.height)+pad))
        image.paste((0,0,0,0),(0,0,image.width,image.height),mask)
        board.alpha_composite(image,(0,pad))
        board.alpha_composite(enlarged,(x,y+pad))
        meta['gear']+=(enlarged.width-head.width)/unit*game_scale
        meta['headScale']=zoom
        return board,0,pad
    else:
        return image,0,0

def seat_blade(image, sword, grip, unit, meta, density):
    """Place one continuous pommel-to-tip painting under the gripping fingers."""
    hx,hy,gx,gy=grip
    angle=math.atan2(gy-hy,gx-hx)
    dx,dy=math.cos(angle),math.sin(angle)
    x,y=gx*unit,gy*unit
    original=image.copy()
    # Remove the small gilded guard/stub present on the body plate. Sampling
    # immediately beyond its outline preserves surrounding cloth on low poses.
    radius_x,radius_y=unit*2.8,unit*4.2
    pix=image.load()
    for j in range(max(0,int(y-radius_y)-2),min(image.height,math.ceil(y+radius_y)+2)):
        for i in range(max(0,int(x-radius_x)-2),min(image.width,math.ceil(x+radius_x)+2)):
            along=(i-x)*dx+(j-y)*dy
            across=-(i-x)*dy+(j-y)*dx
            if (along/radius_x)**2+(across/radius_y)**2>1:continue
            old=original.getpixel((i,j))
            # Work on gilded fitting pixels only. Preserve open air and fabric
            # next to the guard even when the sword crosses the breastplate.
            if old[3]<24 or along < -1.0*unit or old[0]-old[2]<20 or old[1]-old[2]<8:continue
            v=1 if across>=0 else -1
            sx=round(x+along*dx-v*(radius_y+1)*dy)
            sy=round(y+along*dy+v*(radius_y+1)*dx)
            pix[i,j]=original.getpixel((sx,sy)) if 0<=sx<image.width and 0<=sy<image.height else (0,0,0,0)
    # In the authored 96px texture the painted guard is at x=18. Grip,
    # shoulder and center ridge therefore share the exact same transform.
    anchor=18
    rotated=sword.rotate(-math.degrees(angle),Image.Resampling.BICUBIC,expand=True)
    left=round(x+(sword.width/2-anchor)*dx-rotated.width/2)
    top=round(y+(sword.width/2-anchor)*dy-rotated.height/2)
    pad=max(0,-top)
    board=Image.new('RGBA',(max(image.width,left+rotated.width),max(image.height,top+rotated.height)+pad))
    board.alpha_composite(image,(0,pad))
    board.alpha_composite(rotated,(left,top+pad))
    # Restore the gripping fist, allowing the handle to show on either side.
    fingers=Image.new('L',original.size)
    polygon=[]
    for along,across in [(-10,-3.4),(-3,-3.4),(-3,3.4),(-10,3.4)]:
        polygon.append((round(x+density*(along*dx-across*dy)),round(y+density*(along*dy+across*dx))))
    ImageDraw.Draw(fingers).polygon(polygon,fill=255)
    board.paste(original,(0,pad),ImageChops.multiply(fingers,original.getchannel('A')))
    meta.update(gear=64,blade=52,angle=math.degrees(angle))
    return board,0,pad
