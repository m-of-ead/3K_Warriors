"""Register full, unmirrored two-hand paintings on the combat and saddle baselines."""
from pathlib import Path
import math
from PIL import Image, ImageDraw
from spear_scale import extend, manifest
from village_cavalry_art import write_manifest

D=1.5
# Positions in a 1030-pixel-wide review of the master: face, belt, floor/seat,
# butt, forward tip and leading grip. Mounted origins are the actual saddle.
ROWS=[
 [('dao',(136,51),(129,104),(123,182),(133,180),(167,7),(156,62)),
  ('dao',(390,53),(356,105),(349,182),(301,115),(504,47),(435,70)),
  ('dao',(657,51),(649,107),(648,133),(669,106),(696,8),(683,60)),
  ('dao',(913,51),(869,106),(868,133),(824,116),(1022,49),(956,70))],
 [('li',(120,233),(111,281),(110,366),(140,365),(144,194),(139,281)),
  ('li',(389,234),(350,286),(347,366),(295,278),(504,333),(426,311)),
  ('li',(639,232),(622,282),(620,312),(660,283),(667,192),(660,283)),
  ('li',(893,233),(853,287),(851,312),(811,278),(1020,331),(933,309))],
 [('chun',(153,407),(110,458),(110,521),(44,460),(188,448),(95,455)),
  ('chun',(403,405),(351,454),(347,520),(293,447),(506,419),(403,433)),
  ('chun',(665,405),(622,458),(615,481),(564,461),(718,438),(614,452)),
  ('chun',(915,405),(862,452),(860,481),(800,453),(1021,439),(959,443))],
 [('jie',(120,563),(102,615),(100,688),(31,651),(200,542),(146,579)),
  ('jie',(367,559),(342,617),(345,688),(275,619),(496,533),(402,570)),
  ('jie',(644,568),(621,619),(616,649),(563,626),(735,565),(673,587)),
  ('jie',(864,566),(858,615),(855,649),(802,613),(1008,533),(915,570))],
 [('xun',(143,732),(117,783),(115,856),(76,694),(216,810),(173,775)),
  ('xun',(387,731),(359,789),(360,856),(300,729),(506,811),(436,787)),
  ('xun',(656,736),(635,789),(627,811),(588,697),(719,803),(683,769)),
  ('xun',(889,735),(872,787),(867,812),(817,741),(1020,810),(946,787))],
]
# The other wrist is recorded even when it holds reins or raises a palm.
OTHER_WRISTS=[
 [(143,114),(342,100),(670,106),(863,100)],
 [(174,253),(331,285),(700,251),(845,286)],
 [(158,437),(324,439),(679,436),(828,448)],
 [(63,629),(285,616),(604,618),(814,611)],
 [(93,704),(343,743),(614,713),(852,754)]
]
# Face, belt, origin, spear butt, tip, front and rear hands on the 1200px proof.
XUN=[
 ((156,63),(156,142),(151,278),(126,275),(233,18),(177,142),(196,175)),
 ((460,65),(451,145),(448,279),(400,272),(542,37),(465,157),(491,165)),
 ((752,64),(748,144),(746,279),(690,272),(839,43),(763,151),(766,171)),
 ((1054,88),(1044,164),(1043,278),(918,195),(1182,146),(1096,165),(993,180)),
 ((125,379),(142,454),(140,568),(104,565),(239,316),(167,439),(215,430)),
 ((514,511),(434,501),(433,547),(317,545),(599,542),(489,541),(518,531)),
 ((736,376),(733,453),(721,490),(758,565),(839,311),(794,433),(793,467)),
 ((1036,375),(1013,451),(1009,487),(918,480),(1174,420),(1080,448),(995,461))
]
F=Image.Resampling.LANCZOS

def pack(name,drawings,quality=79):
    cols=min(4,len(drawings));cw=max(p.width for p,_ in drawings)+4;ch=max(p.height for p,_ in drawings)+4
    atlas=Image.new('RGBA',(cw*cols,ch*math.ceil(len(drawings)/cols)))
    for i,(im,m) in enumerate(drawings):
        x=i%cols*cw;y=i//cols*ch;atlas.paste(im,(x,y));m['crop']=[x,y,*im.size]
    atlas.save('assets/'+name+'.webp',quality=quality,alpha_quality=82,method=6)
    return [m for _,m in drawings]

def tile(master,refwidth,box,face,belt,anchor,scale,head):
    factor=master.width/refwidth
    raw=master.crop(tuple(round(v*factor) for v in box))
    alpha=raw.getchannel('A').point(lambda a:0 if a<18 else a)
    raw.putalpha(alpha);bounds=alpha.getbbox();raw=raw.crop(bounds)
    start=(box[0]+bounds[0]/factor,box[1]+bounds[1]/factor)
    size=tuple(max(1,round(v*scale*D/factor)) for v in raw.size)
    im=raw.resize(size,F)
    def local(pt):return [round((v-u)*scale,2) for v,u in zip(pt,anchor)]
    origin=[round((v-u)*scale,2) for v,u in zip(anchor,start)]
    m=dict(origin=origin,face=local(face),belt=local(belt),head=head,
           trunk=round(math.dist(face,belt)*scale,2),front=round(im.width/D-origin[0],2))
    return im,m,local

def build():
    path=Path('src/chronicle-poses.js');meta=manifest(path)
    base=manifest(Path('src/poses.js'))['frames']
    source=Image.open('art/officer-spear-poses.webp').convert('RGBA')
    liu=Image.open('art/liu-xun-poses.webp').convert('RGBA')
    arsenal=manifest(Path('src/unarmed-poses.js'))['armaments'][1]['crop']
    x,y,w,h=arsenal;prop=Image.open('assets/armaments.webp').convert('RGBA').crop((x,y,x+w,y+h))
    tiles=[]
    for j,(face,belt,anchor,butt,tip,grip,other) in enumerate(XUN):
        r,c=divmod(j,4)
        left,right=c*300,(c+1)*300
        if r and c==0:right=270
        if r and c==1:left,right=270,603
        if r and c==2:left=603
        scale=140/215 if j<3 else 51.5/math.dist(face,belt)
        if j>=6:scale=51.5/math.dist(XUN[6][0],XUN[6][1])
        im,m,local=tile(liu,1200,(left,r*300,right,(r+1)*300),face,belt,anchor,scale,17.4)
        B,T=local(butt),local(tip);ox,oy=m['origin']
        ends=((ox+B[0])*D,(oy+B[1])*D,(ox+T[0])*D,(oy+T[1])*D)
        im,px,py,ends=extend(im,ends,189)
        m['origin']=[ox+px/D,oy+py/D]
        m.update(gear=189,propLength=189,grip=local(grip),otherWrist=local(other),
                 spearEnds=[[ends[i]/D-ox,ends[i+1]/D-oy] for i in (0,2)],
                 front=im.width/D-m['origin'][0])
        tiles.append((im,m))
    standing=tiles[0][1]
    drawings=[]
    limits=(0,188,377,527,691,859)
    for row,poses in enumerate(ROWS):
        for col,(key,face,belt,anchor,butt,tip,grip) in enumerate(poses):
            if key=='xun':
                image,record=tiles[(0,3,6,7)[col]]
                drawings.append((image,dict(record,owner=key)))
                continue
            ref=standing if key=='xun' else base[key][0]
            calibration=poses[col//2*2]
            scale=ref['trunk']/math.dist(calibration[1],calibration[2]) if col>=2 else ref['trunk']/math.dist(face,belt)
            edges=[0,255,523,779,1030]
            im,m,local=tile(source,1030,(edges[col],limits[row],edges[col+1],limits[row+1]),
                            face,belt,anchor,scale,ref['head'])
            B,T,G=local(butt),local(tip),local(grip)
            if key=='chun' and col in (0,2):
                # His free hand gathers the reins. Restore the full couched lance
                # behind the one gripping palm where the source conceals its ends.
                length=192;theta=math.atan2(T[1]-B[1],T[0]-B[0])
                ux,uy=math.cos(theta),math.sin(theta);bx=G[0]-56*ux;by=G[1]-56*uy
                B=[bx,by];T=[bx+length*ux,by+length*uy]
                shaft=prop.resize((round(length*D),round(length*D*h/w)),F)
                pad=120;expanded=Image.new('RGBA',(im.width+2*pad,im.height+2*pad))
                ox=(m['origin'][0]+bx)*D+pad;oy=(m['origin'][1]+by)*D+pad
                painted=shaft.transform(expanded.size,Image.Transform.AFFINE,
                    (ux,uy,-ox*ux-oy*uy,-uy,ux,ox*uy-oy*ux+shaft.height*.44),Image.Resampling.BICUBIC)
                expanded.alpha_composite(im,(pad,pad))
                expanded.alpha_composite(painted)
                # The lance crosses the figure, with the gripping knuckles in front of the wood.
                gx,gy=[round((q+r)*D) for q,r in zip(m['origin'],G)]
                hand=im.crop((gx-9,gy-10,gx+10,gy+11))
                expanded.alpha_composite(hand,(pad+gx-9,pad+gy-10))
                bb=expanded.getchannel('A').getbbox()
                im=expanded.crop(bb);m['origin']=[v+(pad-b)/D for v,b in zip(m['origin'],bb[:2])]
            if key in ('dao','li') and col==2:
                # The seated master stops at the lower fist. Paint the missing
                # ferrule in front of the thigh, then retain the gripping fingers.
                lower=local(OTHER_WRISTS[row][col]) if key=='dao' else G
                axis=math.dist(lower,T);ux=(T[0]-lower[0])/axis;uy=(T[1]-lower[1])/axis
                B=[lower[0]-45*ux,lower[1]-45*uy]
                pad=75;out=Image.new('RGBA',(im.width+2*pad,im.height+2*pad))
                out.alpha_composite(im,(pad,pad));draw=ImageDraw.Draw(out)
                def pixel(pt):
                    return tuple(round((pt[j]+m['origin'][j])*D+pad) for j in (0,1))
                bottom=pixel(B);knuckles=pixel(lower)
                draw.line((bottom,knuckles),fill='#573b27',width=4)
                draw.line(((bottom[0]+1,bottom[1]),(knuckles[0]+1,knuckles[1])),fill='#ad8960',width=2)
                draw.line((bottom,pixel([B[0]+4*ux,B[1]+4*uy])),fill='#c6a368',width=4)
                gx,gy=knuckles;hand=im.crop((gx-pad-7,gy-pad-6,gx-pad+7,gy-pad+6))
                out.alpha_composite(hand,(gx-7,gy-6))
                bounds=out.getchannel('A').getbbox();im=out.crop(bounds)
                m['origin']=[u+(pad-b)/D for u,b in zip(m['origin'],bounds[:2])]
            target={'dao':190,'li':190,'chun':192,'jie':192,'xun':189}[key]
            if not (key=='chun' and col in (0,2)):
                # Keep wrists and sockets in place. Change only the exposed end.
                ox,oy=m['origin']
                ends=((ox+B[0])*D,(oy+B[1])*D,(ox+T[0])*D,(oy+T[1])*D)
                im,px,py,ends=extend(im,ends,target)
                B=[round(ends[0]/D-ox,2),round(ends[1]/D-oy,2)]
                T=[round(ends[2]/D-ox,2),round(ends[3]/D-oy,2)]
                m['origin']=[ox+px/D,oy+py/D]
            m.update(owner=key,otherWrist=local(OTHER_WRISTS[row][col]),propLength=target,grip=G,spearEnds=[B,T],gear=round(math.dist(B,T),2),front=im.width/D-m['origin'][0])
            drawings.append((im,m))
    meta['officer-forms']=pack('officer-forms',drawings)
    # The model viewer and secondary actions use the same actual strike drawings.
    def copy_frame(index):
        im,record=drawings[index]
        return im,dict(record)
    foot=pack('xun',[tiles[k] for k in (0,1,2,4,5)]+[copy_frame(16),copy_frame(17)])
    saddle=pack('xun-seat',[tiles[6],copy_frame(18),copy_frame(19)])
    meta['xun']=[foot[k] for k in (0,1,2,1,5,6,5,6,2,3,4,0)]
    meta['xun-seat']=[saddle[k] for k in (0,0,1,2,1,0)]
    write_manifest(path,'ChroniclePoses',meta)

if __name__=='__main__':build()
