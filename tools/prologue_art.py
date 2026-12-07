"""Pack registered painted layers for the opening into one game texture."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps

SIZE=(960,480)
KEYS=['grain','knot','crowd','muster','riders']


def extend_paint(picture, matte, radius):
    # Only the edge revealed by a moving cel needs underlying sky/timber.
    # Carry the nearest outside colour inward without smearing the moving cel itself.
    px=np.asarray(picture).copy()
    known=np.asarray(matte)<8
    for _ in range(radius):
        total=np.zeros_like(px,dtype=np.float32)
        count=np.zeros(known.shape,dtype=np.float32)
        for axis,step in [(0,1),(0,-1),(1,1),(1,-1)]:
            k=np.roll(known,step,axis)
            edge=[slice(None)]*2;edge[axis]=0 if step>0 else -1
            k[tuple(edge)]=False
            total+=np.roll(px,step,axis)*k[...,None]
            count+=k
        fill=(~known)&(count>0)
        px[fill]=total[fill]/count[fill,None]
        known|=fill
    return Image.fromarray(px)


def build():
    plates=[ImageOps.fit(Image.open(Path('art/prologue')/(name+'.webp')).convert('RGB'),SIZE,
                         method=Image.Resampling.LANCZOS) for name in KEYS]
    atlas=Image.new('RGBA',(2880,960))
    fx=Image.new('RGBA',SIZE)
    # Three real painted kernels, individually registered to the final positions.
    for n,(x,y) in enumerate([(483,373),(519,353),(551,372)]):
        box=(x-14,y-9,x+14,y+9)
        grain=plates[0].crop(box).convert('RGBA')
        mask=Image.new('L',(28,18));ImageDraw.Draw(mask).ellipse((0,1,27,16),fill=255)
        mask=mask.filter(ImageFilter.GaussianBlur(1));grain.putalpha(mask)
        fx.paste(grain,(350+n*30,185))
        plates[0].paste(plates[0].crop((x-14,y-31,x+14,y-13)),box[:2],mask)
    # A single cloth end: the tied knot, head, and gripping hand stay registered.
    fabric=Image.new('L',SIZE)
    ImageDraw.Draw(fabric).polygon([(0,32),(34,31),(67,40),(94,73),(140,82),(191,85),
        (228,106),(238,131),(217,135),(183,111),(145,106),(111,115),(77,106),
        (52,82),(16,86),(0,99)],fill=255)
    fabric=fabric.filter(ImageFilter.GaussianBlur(1.2))
    scarf=plates[1].convert('RGBA');scarf.putalpha(fabric)
    fx.paste(scarf.crop((0,18,246,146)),(0,180))
    base=extend_paint(plates[1],fabric,12)
    plates[1].paste(base,mask=fabric)
    # A foreground bough framed against sunset travels independently of the three riders.
    tree=Image.new('L',SIZE)
    ImageDraw.Draw(tree).polygon([(0,0),(727,0),(694,30),(595,72),(456,77),(377,92),
                                 (266,62),(170,62),(178,110),(96,93),(0,185)],fill=255)
    a=np.asarray(plates[4],dtype=float)
    dark=np.clip((113-a[:,:,0]) / 32,0,1)
    tree=Image.fromarray((np.asarray(tree)*dark).astype('uint8')).filter(ImageFilter.GaussianBlur(.6))
    bough=plates[4].convert('RGBA');bough.putalpha(tree)
    fx.paste(bough.crop((0,0,730,178)),(0,0))
    plates[4].paste(extend_paint(plates[4],tree,12),mask=tree)
    for i,p in enumerate(plates):atlas.paste(p,((i%3)*960,(i//3)*480))
    atlas.paste(fx,(1920,480))
    atlas.save('assets/overture.webp',quality=60,method=6,alpha_quality=82)


if __name__=='__main__': build()
