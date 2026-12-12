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
    atlas=Image.new('RGBA',(2880,1920))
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
    # Each silhouette has a stationary or occluded edge. Paint the few pixels
    # behind it that the camera can reveal. Fingers, reins and wrists never split.
    def extract(index, points, box, dest, bleed):
        mask=Image.new('L',SIZE)
        ImageDraw.Draw(mask).polygon(points, fill=255)
        mask=mask.filter(ImageFilter.GaussianBlur(.85))
        plate=plates[index]
        layer=plate.convert('RGBA')
        layer.putalpha(mask)
        atlas.paste(layer.crop(box),dest)
        plate.paste(extend_paint(plate,mask,bleed),mask=mask)

    # The raised banner stays pinned along its pole. The first 9px include the hem.
    extract(2,[(179,5),(211,10),(241,21),(274,16),(291,26),(321,25),(343,35),
        (336,39),(295,38),(273,34),(298,48),(352,52),(387,66),(409,63),(437,88),
        (414,79),(393,83),(366,79),(391,104),(365,100),(339,89),(293,85),
        (272,78),(244,84),(222,76),(196,85),(184,61)],(178,0,444,110),(1920,960),16)
    # The head and handle of the beater pivot just inside the fingers; the hand stays put.
    extract(2,[(64,268),(75,263),(86,268),(89,280),(84,288),(109,321),(102,327),
        (78,291),(68,289),(61,279)],(58,260,116,331),(2190,960),16)
    # Exterior landscape is seen through the timber doorway. Keep all people whole.
    extract(3,[(0,0),(960,0),(960,100),(944,99),(938,79),(863,84),(784,92),
        (677,102),(621,111),(607,125),(578,129),(575,155),(550,157),(548,204),
        (528,201),(515,208),(510,230),(493,240),(488,262),(517,281),(534,321),
        (541,362),(527,412),(536,480),(0,480)],(0,0,960,480),(960,960),14)
    # The upper rein sags between Liu Bei's fist and the bit; both ends are pinned.
    extract(4,[(764,313),(785,317),(810,322),(841,325),(870,325),(902,322),
        (930,316),(948,307),(951,312),(934,320),(904,328),(872,333),
        (842,333),(808,329),(781,324),(764,319)],(762,303,954,337),(2250,960),9)
    # Near mounted Liu Bei and his horse travel as one painted cel.
    extract(4,[(274,480),(279,442),(300,419),(283,417),(274,408),(289,387),
        (317,374),(332,355),(376,342),(413,327),(447,311),(478,283),(522,256),
        (550,237),(573,213),(597,193),(614,167),(636,143),(661,128),(685,126),
        (692,114),(706,102),(711,84),(725,72),(748,67),(755,54),(768,54),
        (778,61),(775,77),(760,84),(774,92),(791,103),(815,104),(833,118),
        (835,131),(822,120),(798,115),(780,116),(759,107),(749,124),(745,145),
        (758,158),(768,176),(784,185),(801,167),(825,157),(855,169),(882,154),
        (913,142),(916,160),(928,156),(941,152),(937,174),(946,181),(960,190),
        (960,480)],(260,47,960,480),(0,960),22)
    for i,p in enumerate(plates):atlas.paste(p,((i%3)*960,(i//3)*480))
    atlas.paste(fx,(1920,480))
    # One intact wide title plate. Keep the ochre strokes at native stage density.
    atlas.paste(ImageOps.fit(Image.open('art/prologue/title.webp').convert('RGB'),
                             SIZE,method=Image.Resampling.LANCZOS),(0,1440))
    atlas.save('assets/overture.webp',quality=60,method=6,alpha_quality=82)


if __name__=='__main__': build()
