"""Prepare painted chapter scrolls that serve the road, briefing and battle."""
from pathlib import Path
from PIL import Image
F=Image.Resampling.LANCZOS
# Edges of each hand-painted strip on its 1536 × 1024 master.
SHEETS=[
 ('ridge-city-valley',[(11,0,355),(10,358,685),(9,689,1024)]),
 ('ferry-street-bridge',[(2,0,354),(4,359,678),(5,683,1024)])]
def build():
    for name,strips in SHEETS:
        im=Image.open('art/'+name+'.webp')
        for chapter,top,bottom in strips:
            strip=im.crop((0,top,im.width,bottom))
            strip.thumbnail((1420,380),F)
            strip.save('assets/chronicle-'+str(chapter)+'.webp',quality=80,method=6)
    # Match the maximum displayed plate size, keeping the original paintings as masters.
    for i in range(3):
        im=Image.open('art/scene'+str(i)+'.webp');im.thumbnail((1450,720),F)
        im.save('assets/scene'+str(i)+'.webp',quality=80,method=6)
if __name__=='__main__':build()
