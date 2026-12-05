"""Pack separate painted poses, preserving aspect and alpha. Requires Pillow."""
from PIL import Image,ImageFilter,ImageChops
from pathlib import Path
import json
A=Path('art');D=Path('assets')
F=Image.Resampling.LANCZOS
def master(n):
    if (A/(n+'.png')).exists():
        im=Image.open(A/(n+'.png'));im.save(A/(n+'.webp'),quality=93)
    return Image.open(A/(n+'.webp'))
def parts(im,cols,rows):
    im=im.convert('RGBA');w=500;h=round(im.height*w/im.width)
    mask=bytearray(im.getchannel('A').resize((w,h)).tobytes());groups=[]
    for idx,v in enumerate(mask):
        if v<80:continue
        q=[idx];mask[idx]=0
        for j in q:
            for k in (j-1,j+1,j-w,j+w):
                if 0<=k<len(mask) and abs(k%w-j%w)<=1 and mask[k]>=80:q.append(k);mask[k]=0
        if len(q)>100:groups.append(q)
    groups=sorted(groups,key=len,reverse=True)[:cols*rows]
    if len(groups)!=cols*rows:
        print('grid fallback',len(groups));return [im.crop((round(x*im.width/cols),round(y*im.height/rows),round((x+1)*im.width/cols),round((y+1)*im.height/rows))) for y in range(rows) for x in range(cols)]
    groups.sort(key=lambda g:sum(i//w for i in g)/len(g))
    ret=[]
    for y in range(rows):
        for group in sorted(groups[y*cols:y*cols+cols],key=lambda g:sum(i%w for i in g)/len(g)):
            a=bytearray(w*h)
            for j in group:a[j]=255
            a=Image.frombytes('L',(w,h),bytes(a)).filter(ImageFilter.MaxFilter(5)).resize(im.size)
            box=a.getbbox();o=im.crop(box);o.putalpha(ImageChops.multiply(o.getchannel('A'),a.crop(box)));ret.append(o)
    return ret
