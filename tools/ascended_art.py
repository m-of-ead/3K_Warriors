"""Register the four floating poses and their casting hands against one ground line."""
from pathlib import Path
from PIL import Image
from officer_forms import pack, tile
from spear_scale import manifest
from village_cavalry_art import write_manifest

def build():
    path = Path('src/chronicle-poses.js')
    poses = manifest(path)
    source = Image.open('art/zhang-jiao-ascended-poses.webp').convert('RGBA')
    # Landmarks on the 960px master study. The last pose dives almost horizontally.
    marks = [
        (0,196,(104,72),(110,139),(103,305),(162,181)),
        (202,425,(321,83),(319,147),(306,310),(390,73)),
        (426,671,(560,83),(564,147),(540,305),(650,92)),
        (651,960,(844,146),(795,183),(741,296),(928,169))
    ]
    drawings = []
    for i,(left,right,face,belt,root,hand) in enumerate(marks):
        top = 58 if i==3 else 0
        # The third pose's electricity ends above the fourth one's cloak.
        box = (left,top,right,320)
        im,meta,local = tile(source,960,box,face,belt,root,.71,17.5)
        meta['grip'] = local(hand)
        drawings.append((im,meta))
    poses['ascended'] = pack('ascended',drawings,quality=79)
    write_manifest(path,'ChroniclePoses',poses)

if __name__=='__main__':
    build()
