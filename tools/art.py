from image_util import *
rects={}
for n in 'concept banner scene0 scene1 scene2 title icon props pixel'.split():
    if not any(A.glob(n+'.*')):continue
    im=master(n);print(n,im.size,flush=True)
    if n in ('concept','pixel'):continue
    if n=='icon':
        im.convert('RGB').resize((512,512),F).quantize(colors=3,dither=0).convert('RGB').save(D/'icon.png',optimize=True);continue
    if n in ('banner','scene0','scene1','scene2','title'):
        im.thumbnail((1800 if n!='title' else 820,820),F);im.save(D/(n+'.webp'),quality=86);continue
    if n=='zhang2':n='zhang'
    cols,rows=(3,2) if n in ('props','mounted','mountedmotion','guanmotion') else (4,3)
    poses=parts(im,cols,rows);atlas=Image.new('RGBA',(cols*256,rows*224));rects[n]=[]
    for i,p in enumerate(poses):
        p=p.crop(p.getchannel('A').point(lambda x:255 if x>64 else 0).getbbox());p.thumbnail((250,218),F)
        x=i%cols*256;y=i//cols*224;atlas.paste(p,(x,y));rects[n].append([x,y,*p.size])
        if i==0 and n in ('guan','zhang','zhao'):p.save(D/(n+'-stand.webp'),quality=89)
    atlas.save(D/(n+'.webp'),quality=86)
Path('src/rects.js').write_text('const rects='+json.dumps(rects)+';\n')

from pack_roles import build
build()
import chronicle_art
from spear_scale import build as fit_spears
fit_spears()
import unarmed_art

from village_cavalry_art import build as pack_village_and_cavalry
pack_village_and_cavalry()
from cavalry_art import build as pack_officers
pack_officers()

from scroll_art import build as pack_scrolls
pack_scrolls()

from guard_art import build as pack_guards
pack_guards()

from ma_weapon import build as pack_ma_weapon
pack_ma_weapon()

from ritualist_art import build as pack_ritualist
pack_ritualist()

from officer_forms import build as pack_officer_forms
pack_officer_forms()

from campaign_art import build as pack_campaign
pack_campaign()
