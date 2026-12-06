"""Register visible spear endpoints on the original atlas crops at a common world scale.
Coordinates are annotations on a 4-column board of 128px previews spaced every 150px.
Only the free end of the shaft telescopes; the painted hand, socket and head retain scale.
"""
import json, math
from pathlib import Path
from PIL import Image, ImageDraw
DENSITY=1.5
# 1.80 m design height for Zhao Yun corresponds to 155.7 game units sole-to-crown.
UNITS_PER_METRE=86.5
points={
'guan':[(1,86,127,62),(151,86,277,62),(301,86,427,62),(451,87,577,63),(1,181,127,178),(186,204,277,181),(323,221,427,235),(474,208,577,191),(2,366,127,336),(152,386,277,358),(319,412,427,386),(452,388,577,363)],
'rider':[(1,85,127,64),(152,80,277,60),(301,36,427,40),(475,55,577,35),(1,229,127,225),(153,234,277,198)],
'guan-detail':[(1,54,127,37),(181,52,277,21),(303,54,427,95),(451,71,577,63),(3,221,127,210),(193,216,277,207)],
'ma':[(1,86,126,82),(151,86,277,82),(301,86,426,81),(457,84,577,80),
      (1,240,126,172),(161,210,277,200),(311,227,427,205),(465,218,577,211),
      (18,383,126,359),(155,376,276,347),(326,360,405,325),(468,403,577,316)],
'ma-sig':[(1,84,126,82),(152,82,276,63),(319,65,427,55),(456,74,577,59),(8,228,126,216),(151,232,277,228)],
'ma-seat':[(1,82,126,81),(151,81,277,78),(312,83,426,34),(470,61,577,51),(9,226,126,209),(167,245,277,166)],
'levy':[(113,140,121,17),(254,139,254,17),(400,138,390,17),(542,140,541,17),
 (1,247,127,166),(180,200,276,190),(304,236,426,180),(464,199,577,231),
 (19,351,126,331),(155,391,276,318),(318,439,426,404),(453,441,468,317)],
'li':[(103,140,105,17),(262,140,263,18),(414,136,401,17),(560,140,547,18),
 (0,249,126,168),(178,201,277,190),(304,240,426,186),(476,196,577,261),
 (5,355,126,331),(151,350,245,434),(331,437,426,408),(558,439,560,318)],
'jie':[(120,141,116,17),(257,140,254,17),(415,141,413,17),(537,142,533,17),
 (2,238,127,191),(181,202,277,197),(302,241,427,201),(455,225,576,166),
 (1,370,126,326),(156,368,277,412),None,(513,441,483,316)],
'chun':[(28,142,38,16),(215,142,277,16),(350,142,426,17),(525,142,577,16),
 (3,235,126,186),(180,216,276,189),(302,260,426,171),(470,166,577,262),
 (18,335,126,371),(152,442,184,317),(321,418,427,414),(476,441,473,318)],
'chun-seat':[(65,142,112,16),(205,142,277,16),(309,86,427,26),(477,60,577,42),(11,240,126,175),(211,291,259,166)],
'dao':[(110,140,117,17),(159,61,277,115),(307,63,426,121),(458,58,577,122),
 (7,230,126,193),(172,215,277,197),(304,207,426,249),(475,166,577,248),
 (30,315,126,359),(161,348,277,442),(311,418,426,417),(567,439,567,317)],
'zhang':[(15,87,126,74),(165,86,276,73),(315,86,427,72),(465,86,577,73),
 (1,197,126,177),(176,217,277,200),(325,226,426,252),(471,216,577,210),
 (15,380,126,371),(170,384,277,362),(320,433,427,414),(465,386,577,372)],
'zhang-seat':[(15,86,126,78),(165,86,277,79),(309,45,427,25),(478,58,577,50),(17,221,126,216),(166,230,277,218)]
}
def manifest(p):
    raw=p.read_text()
    return json.loads(raw[raw.index('{'):raw.index('};')+1])
def segment(name,i,p,w,h):
    x0=i%4*150;y0=i//4*150+15
    bx,by,tx,ty=p
    return ((bx-x0)*w/128,(by-y0)*h/128,(tx-x0)*w/128,(ty-y0)*h/128)
def extend(im,ends,target,hidden=False):
    bx,by,tx,ty=ends;length=math.hypot(tx-bx,ty-by);ux,uy=(tx-bx)/length,(ty-by)/length
    if hidden:
        # Part of the rear shaft is occluded by the torso in this thrust.
        x=tx-target*DENSITY*ux;y=ty-target*DENSITY*uy;pad=math.ceil(target*DENSITY)
        out=Image.new('RGBA',(im.width+2*pad,im.height+2*pad));d=ImageDraw.Draw(out)
        for off,col,width in [(0,'#513c2c',4),(-.6,'#a38965',2)]:
            d.line((pad+x-off*uy,pad+y+off*ux,pad+tx-21*ux-off*uy,pad+ty-21*uy+off*ux),fill=col,width=width)
        out.alpha_composite(im,(pad,pad));box=out.getchannel('A').getbbox()
        return out.crop(box),pad-box[0],pad-box[1],(x,y,tx,ty)
    delta=target*DENSITY-length
    if delta>0 and ty+delta*uy>im.height+2 and uy>0:
        out,px,py,new=extend(im,(tx,ty,bx,by),target)
        return out,px,py,(*new[2:],*new[:2])
    # Only exposed shaft in front of the grip changes. The existing spearhead translates rigidly.
    cap=min(25,length*.12)
    cx,cy=tx-cap*ux,ty-cap*uy
    pad=math.ceil(abs(delta))+8
    out=Image.new('RGBA',(im.width+pad*2,im.height+pad*2))
    out.paste(im,(pad,pad))
    dx,dy=round(delta*ux),round(delta*uy)
    if dx or dy:
        mask=Image.new('L',im.size)
        def quad(d0,d1,r):
            return [(bx+u*ux-v*uy,by+u*uy+v*ux) for u,v in ((d0,-r),(d1,-r),(d1,r),(d0,r))]
        ImageDraw.Draw(mask).polygon(quad(length-cap,length+6,10),fill=255)
        tip=Image.new('RGBA',im.size);tip.paste(im,mask=mask);out.paste((0,0,0,0),(pad,pad,pad+im.width,pad+im.height),mask)
        if delta>0:
            draw=ImageDraw.Draw(out)
            for off,color,width in [(0,'#513c2c',4),(-.6,'#a38965',2)]:
                x=pad+cx-off*uy;y=pad+cy+off*ux
                draw.line((x-ux*3,y-uy*3,x+dx+ux*2,y+dy+uy*2),fill=color,width=width)
        else:
            clear=Image.new('L',im.size);ImageDraw.Draw(clear).polygon(quad(length-cap+delta+1,length-cap+1,4),fill=255)
            out.paste((0,0,0,0),(pad,pad,pad+im.width,pad+im.height),clear)
        out.alpha_composite(tip,(pad+dx,pad+dy))
    box=out.getchannel('A').getbbox()
    return out.crop(box),pad-box[0],pad-box[1],(bx,by,tx+dx,ty+dy)
def pack(path,ids,variable):
    data=manifest(path);frames=data.get('frames',data);changed=False
    for name in ids:
        meta=frames[name]
        if meta[0].get('spearMetres'):continue
        atlas_path=Path('assets')/(name+'.webp');atlas=Image.open(atlas_path).convert('RGBA')
        parts=[]
        for i,(v,annotation) in enumerate(zip(meta,points[name])):
            x,y,w,h=v['crop'];im=atlas.crop((x,y,x+w,y+h))
            if annotation is not None:
                ends=segment(name,i,annotation,w,h)
                model=name.split('-')[0]
                length={'ma':195,'levy':180,'li':190,'dao':190,'jie':192,'chun':192,'zhang':260,'guan':244,'rider':244}[model]
                hidden=i in {'ma':(5,7),'ma-sig':(2,),'ma-seat':(3,)}.get(name,())
                if model in ('guan','rider'):
                    # Keep the entire curved blade fixed. Adjust the butt along the straight shaft.
                    hidden=i in {'guan':(5,7),'rider':(3,),'guan-detail':(1,)}.get(name,())
                    bx,by,tx,ty=ends
                    slope={'guan':[-.09,-.09,-.09,-.09,.10,-.10,.26,0,-.17,-.10,0,-.08],
                           'rider':[-.09,-.06,.16,-.04,.04,-.17],
                           'guan-detail':[0,-.19,.44,0,.01,0]}[name][i]
                    ux=1/math.hypot(1,slope);uy=ux*slope
                    along=(tx-bx)*ux+(ty-by)*uy;cross=(tx-bx)*uy-(ty-by)*ux
                    wanted=math.sqrt((length*DENSITY)**2-cross**2)
                    virtual=(bx+along*ux,by+along*uy,bx,by)
                    if hidden:
                        im,px,py,new=extend(im,(bx,by,*virtual[:2]),wanted/DENSITY,True);nx,ny=new[:2]
                    else:
                        im,px,py,new=extend(im,virtual,wanted/DENSITY);nx,ny=new[2:]
                    ends=(nx,ny,tx,ty)
                else:
                    im,px,py,ends=extend(im,ends,length,hidden)
                ox,oy=v['origin'];v['origin']=[round(ox+px/DENSITY,2),round(oy+py/DENSITY,2)]
                v['spearEnds']=[[round(ends[j]/DENSITY-ox,2),round(ends[j+1]/DENSITY-oy,2)] for j in (0,2)]
                v.update(gear=length,propLength=length,spearMetres=round(length/UNITS_PER_METRE,3),front=round(im.width/DENSITY-v['origin'][0],2))
            parts.append(im)
        cw=max(p.width for p in parts)+3;ch=max(p.height for p in parts)+3;cols=3
        sheet=Image.new('RGBA',(cols*cw,math.ceil(len(parts)/cols)*ch))
        for i,p in enumerate(parts):
            x=i%cols*cw;y=i//cols*ch;sheet.paste(p,(x,y));meta[i]['crop']=[x,y,*p.size]
        sheet.save(atlas_path,quality=89,method=4)
        if name in ('ma','zhang','guan'):
            x,y=meta[0]['origin'];card=Image.new('RGBA',(462,275));card.paste(parts[0],(round((116-x)*1.5),round((174-y)*1.5)));card.save('assets/'+name+'-stand.webp',quality=90)
        changed=True
    if changed:path.write_text('const '+variable+'='+json.dumps(data,separators=(',',':'))+';\nif(typeof module!=="undefined")module.exports='+variable+';\n')
def build():
    pack(Path('src/poses.js'),[n for n in points if not n.startswith('ma')],'Poses')
    pack(Path('src/chronicle-poses.js'),[n for n in points if n.startswith('ma')],'ChroniclePoses')
if __name__=='__main__':build()
