"""Register Ma Chao's armory painting behind the fingers of each combat pose."""
import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter
from spear_scale import manifest
from village_cavalry_art import write_manifest

# Grip centres measured from the ferrule in atlas pixels along the weapon axis.
GRIPS = {
    'ma': [(), (69,126), (70,115), (76,112), (63,162), (201,),
           (35,120), (200,), (57,128), (65,134), (143,), (50,174)],
    'ma-sig': [(65,143),(72,180),(197,),(68,210),(72,193),(69,138)],
    'ma-seat': [(84,157),(98,172),(54,160),(183,),(64,150),(74,192)]
}

def register(image, pose, hands, prop):
    d = 1.5
    (rear, tip), origin = pose['spearEnds'], pose['origin']
    bx, by = [(p+o)*d for p,o in zip(rear,origin)]
    length = math.dist(tip,rear)
    ux, uy = [(q-p)/length for p,q in zip(rear,tip)]
    width = round(length*d)
    weapon = prop.resize((width, round(width*prop.height/prop.width)),Image.Resampling.LANCZOS)
    # The centreline passes through the ferrule and the steel tip.
    axis = np.average(np.arange(weapon.height),weights=np.asarray(weapon)[:,width-8:width-3,3].sum(axis=1))
    matrix = (ux,uy,-bx*ux-by*uy,-uy,ux,bx*uy-by*ux+axis)
    layer = weapon.transform(image.size,Image.Transform.AFFINE,matrix,Image.Resampling.BICUBIC)
    yy,xx = np.ogrid[:image.height,:image.width]
    u,v = (xx-bx)*ux+(yy-by)*uy, -(xx-bx)*uy+(yy-by)*ux
    pixels = np.asarray(image).copy()
    front = u>hands[-1]+8
    # Remove the previous tassel, shaft and blade, retaining surrounding cloth.
    # Perspective in the rearing and fallen paintings puts the old crest
    # up to 15 pixels off the registered axis. Remove its full silhouette.
    pixels[front & (u<width+19) & (v>-20) & (v<25),3]=0
    if len(hands)==1:
        # A thrust hides the rear shaft behind the body and forearm.
        hidden = (u<hands[0]) & (pixels[:,:,3]>90)
        mask=np.asarray(layer).copy()
        mask[hidden,3]=0
        layer=Image.fromarray(mask)
    body=Image.fromarray(pixels)
    body.alpha_composite(layer)
    grips=np.zeros((image.height,image.width),dtype=bool)
    for hand in hands:
        grips |= ((u-hand)/9)**2+(v/7)**2 <= 1
    mask=Image.fromarray(grips.astype('uint8')*255).filter(ImageFilter.GaussianBlur(.65))
    body.paste(image,(0,0),mask)
    return body

def build():
    path=Path('src/chronicle-poses.js')
    frames=manifest(path)
    spec=manifest(Path('src/unarmed-poses.js'))['armaments'][5]
    x,y,w,h=spec['crop']
    prop=Image.open('assets/armaments.webp').convert('RGBA').crop((x,y,x+w,y+h))
    for key,hands in GRIPS.items():
        atlas_path=Path('assets',key+'.webp')
        atlas=Image.open(atlas_path).convert('RGBA')
        changed=False
        for pose,grips in zip(frames[key],hands):
            if pose.get('weaponMaster')=='armaments/5':
                continue
            pose['weaponMaster']='armaments/5'
            if pose.get('guardAngle'):
                continue
            x,y,w,h=pose['crop']
            frame=atlas.crop((x,y,x+w,y+h))
            atlas.paste(register(frame,pose,grips,prop),(x,y))
            changed=True
        if changed:
            atlas.save(atlas_path,quality=89,method=6)
    write_manifest(path,'ChroniclePoses',frames)

if __name__=='__main__':
    build()
