"""Pack the four painted comic plates and registered, whole-body actors."""
import json
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter, ImageOps
from image_util import parts

ART=Path('art')
OUT=Path('assets')
DENSITY=1.75

def source(name):
    return Image.open(ART/('ch01-'+name+'.webp'))

def build():
    panels=Image.new('RGB',(2080,1040))
    for i in range(4):
        im=ImageOps.fit(source('scroll'+str(i+1)),(1040,520),Image.Resampling.LANCZOS)
        panels.paste(im,(i%2*1040,i//2*520))
    panels.save(OUT/'overture.webp',quality=77,method=6)
    ImageOps.fit(source('camp'),(1024,512),Image.Resampling.LANCZOS).save(OUT/'camp-ground.webp',quality=76,method=6)
    pack=Image.new('RGBA',(1536,2048));rows={};x=y=height=0
    def add(name,img,scale,anchor):
        nonlocal x,y,height
        img=img.crop(img.getchannel('A').getbbox())
        width=img.width*scale; h=img.height*scale
        resized=img.resize((round(width*DENSITY),round(h*DENSITY)),Image.Resampling.LANCZOS)
        if x+resized.width+2>pack.width: x=0;y+=height+4;height=0
        assert y+resized.height<=pack.height
        pack.paste(resized,(x,y))
        rows[name]=dict(crop=[x,y,*resized.size],width=round(width,2),height=round(h,2),anchor=[round(width*anchor[0],2),round(h*anchor[1],2)])
        x+=resized.width+4;height=max(height,resized.height)
    camp=parts(source('campsprites'),2,2)
    for name,im in zip(['master-rest','master-awake','votary-low','votary-high'],camp):
        add(name,im,.39,(.5,1))
    riders=parts(source('riders'),2,2)
    for i in range(2):
        add(['liu-rest','liu-point'][i],riders[i],.295,[(.47,.68),(.40,.68)][i])
    mounted=parts(source('deng-rider'),2,1)
    for i,im in enumerate(mounted):
        add(['deng-ride','deng-ride-hit'][i],im,.210,[(.37,.65),(.24,.66)][i])
    base=parts(source('heroesprites'),3,2)[3:]
    for name,im in zip(['guard','raise','strike'],base):add('deng-'+name,im,.37,(.46,1))
    steps=source('axeman').convert('RGBA')
    # The original wash behind this particular sheet has partial opacity.
    # Remove the neutral paper wash before finding individual actor silhouettes.
    rgb=np.asarray(steps.convert('RGB'),dtype=np.int16);brightness=rgb.min(axis=2);chroma=rgb.max(axis=2)-brightness
    coverage=np.clip(np.maximum((217-brightness)/22,(chroma-11)/13),0,1)
    alpha=np.minimum(np.asarray(steps.getchannel('A')),np.uint8(coverage*255))
    steps.putalpha(Image.fromarray(alpha))
    for name,im in zip(['step0','step1','step2','hurt','fallen','recover'],parts(steps,3,2)):
        add('deng-'+name,im,.365,(.47,1))
    commander = parts(source('cheng-foot'),3,2)
    reference_height = commander[0].getchannel('A').getbbox()
    standing_scale = 159 / (reference_height[3] - reference_height[1])
    for name,im in zip(['guard','step0','step1','wind','cut','fallen'],commander):
        add('cheng-'+name,im,standing_scale,(.43,1))
    pack.crop((0,0,pack.width,y+height)).save(OUT/'chapter-cast.webp',quality=80,alpha_quality=70,method=6)
    Path('src/chapter-cast.js').write_text('const ChapterCast='+json.dumps(rows,separators=(',',':'))+';\n')
if __name__=='__main__':build()
