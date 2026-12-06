"""Check the packaged sword at the painted guard and show four same-scale comparisons."""
from io import BytesIO
import json
import math
from pathlib import Path
from zipfile import ZipFile
import subprocess
from inspect_pose import poses
from weapon_pose import weapon_layers
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
BASE = '0e75409ff66af9a895674d4a703a49f073212b1b'
OUTPUT = ROOT / 'docs/qa'

def frames(archive):
    script=archive.read('src/poses.js').decode()
    return json.loads(script.split('=',1)[1].split(';',1)[0])['frames']

def pose(archive, data, key, index):
    frame=data[key][index]
    atlas=Image.open(BytesIO(archive.read('assets/'+key+'.webp'))).convert('RGBA')
    x,y,w,h=frame['crop']
    return atlas.crop((x,y,x+w,y+h)), frame

def label(size):
    for font in ['/System/Library/Fonts/Hiragino Sans GB.ttc','/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc']:
        if Path(font).is_file():return ImageFont.truetype(font,size)
    return ImageFont.load_default(size=size)

def check_contact(im, frame):
    """Sample the unpacked alpha along the hand/guard axis in the shipped atlas."""
    ax,ay=frame['handAxis']
    gx,gy=frame['grip']
    angle=math.atan2(gy-ay,gx-ax)
    cosine,sine=math.cos(angle),math.sin(angle)
    x0,y0=frame['origin']
    for distance in range(-8,50):
        x=round((x0+gx+cosine*distance)*1.5)
        y=round((y0+gy+sine*distance)*1.5)
        values=[im.getpixel((x,y+dy))[3] for dy in [-1,0,1] if 0<=y+dy<im.height]
        if max(values,default=0)<110:raise AssertionError(('gap',distance,x,y))
    return gx,gy

def lance_scale(archive,data):
    im,frame=pose(archive,data,'zhao',0)
    painted_head=frame['head']
    standing=-frame['face'][1]+painted_head/2
    game_length=frame['propLength']
    layers=weapon_layers(poses('zhao')[0],poses('elite')[5],game_length,1.5)
    lance=layers['lance'][0].transpose(Image.Transpose.ROTATE_90)
    board=Image.new('RGB',(620,410),'#d9c7a8')
    draw=ImageDraw.Draw(board)
    left=45
    baseline=351
    board.paste(im,(left,round(baseline-frame['origin'][1]*1.5)),im)
    board.paste(lance,(402,baseline-lance.height),lance)
    draw.line((24,baseline,592,baseline),fill='#85694f',width=1)
    top=baseline-standing*1.5
    for i,y in enumerate([top,top-painted_head*1.5,top-painted_head*3]):
        draw.line((392,round(y),475,round(y)),fill='#9e6348',width=1)
        draw.text((487,round(y)-12),['头顶','加一头','加两头'][i],font=label(18),fill='#4a3524')
    draw.text((38,18),'赵云 · 站姿与长枪同尺对照',font=label(24),fill='#38291e')
    draw.text((36,366),f'脚底至头顶约 {standing:.0f} 像素　｜　全枪 {game_length} 像素',font=label(19),fill='#493424')
    board.save(OUTPUT/'zhao-lance-scale.jpg',quality=94)

def main():
    old=BytesIO(subprocess.check_output(['git','show',BASE+':dist/3K-Warriors.zip'],cwd=ROOT))
    with ZipFile(old) as before, ZipFile(ROOT/'dist/3K-Warriors.zip') as after:
        b,a=frames(before),frames(after)
        lance_scale(after,a)
        for key in ('zhao-foot','zhao-sig'):
            for index in range(len(a[key])):
                im,frame=pose(after,a,key,index)
                try:check_contact(im,frame)
                except AssertionError as error:raise AssertionError((key,index,*error.args)) from error
        board=Image.new('RGB',(1140,680),'#d9c7a8')
        draw=ImageDraw.Draw(board)
        for j,(key,name) in enumerate([('zhao-foot','赵云 · 剑格局部'),('zhao','赵云 · 步战枪'),('elite','精兵 · 刀'),('warden','许褚 · 锤')]):
            row_y=60+j*155
            draw.text((16,row_y+48),name,font=label(20),fill='#392e21')
            for column,(archive,data) in enumerate([(before,b),(after,a)]):
                offset=160+column*488
                im,frame=pose(archive,data,key,0)
                if key=='zhao-foot':
                    # Register both images on the current guard, never on the old blade.
                    px,py=[(o+v)*1.5 for o,v in zip(frame['origin'],a[key][0]['grip'])]
                    im=im.crop((round(px)-35,round(py)-26,round(px)+99,round(py)+30))
                    im=im.resize((335,140),Image.Resampling.LANCZOS)
                    board.paste(im,(offset+50,row_y),im)
                else:
                    # Same scale and foot origin even when a weapon changes the crop.
                    factor=.55
                    im=im.resize(tuple(round(n*factor) for n in im.size),Image.Resampling.LANCZOS)
                    x=offset+170-round(frame['origin'][0]*1.5*factor)
                    y=row_y+140-round(frame['origin'][1]*1.5*factor)
                    board.paste(im,(x,y),im)
                    draw.line((offset,row_y+141,offset+459,row_y+141),fill='#a99170')
        for x,t in [(215,'前稿'),(705,'本次试玩包')]:draw.text((x,16),t,font=label(25),fill='#493424')
        meta=a['zhao'][0]
        head=meta['head']
        body=-meta['face'][1]+head/2
        x0=914; y0=233
        for i,(width,color) in enumerate([(body,'#493a2a'),(head,'#a25637'),(head,'#a25637')]):
            x1=x0+width
            draw.line((x0,y0,x1,y0),fill=color,width=2)
            draw.line((x0,y0-4,x0,y0+4),fill=color,width=2)
            x0=x1
        draw.line((x0,y0-4,x0,y0+4),fill='#a25637',width=2)
        draw.text((914,245),'长枪全长与身高对照',font=label(18),fill='#493424')
        draw.text((914,270),f"{meta['propLength']:.0f} px · 约高出 {(meta['propLength']-body)/head:.1f} 头",font=label(16),fill='#493424')
        board.save(OUTPUT/'weapon-details.jpg',quality=94)
        print('18 packaged sword poses passed hand-to-blade contact checks.')
if __name__=='__main__':main()
