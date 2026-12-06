"""Register painted rider silhouettes at the seat, and the shield guard at his soles."""
import math
from PIL import Image

D = 1.5
# Landmarks on the 900px-wide saber studies: face, belt, seat X, hand and blade tip.
SABERS = {
    'yan': ('cheng-yuanzhi-riding', [
        ((133,51),(120,147),110,(158,150),(283,135)),
        ((444,54),(424,145),410,(405,16),(526,48)),
        ((728,64),(700,146),685,(766,170),(876,245)),
        ((135,338),(111,437),107,(166,467),(272,526)),
        ((419,339),(400,435),395,(464,410),(530,328)),
        ((698,338),(676,436),671,(767,388),(882,369))]),
    'yuan': ('xiahou-yuan-riding', [
        ((145,67),(132,150),113,(116,186),(246,225)),
        ((457,75),(433,153),411,(410,33),(508,8)),
        ((762,90),(723,160),700,(796,176),(884,242)),
        ((159,361),(125,442),108,(186,468),(257,534)),
        ((436,355),(423,434),407,(389,448),(481,489)),
        ((718,358),(694,440),670,(785,395),(886,385))])
}
# The shield rim is the contact point of the press. The rear sword stays on its own arm.
SHIELD = [
 ((211,55),(207,178),(186,430),(278,151),(331,150)),
 ((680,108),(618,219),(568,424),(752,167),(838,170)),
 ((208,504),(197,627),None,(266,599),(326,600)),
 ((651,529),(586,647),None,(759,581),(845,578))
]

def region(source, width, box, face, belt, root, scale, ref, hand, tip):
    factor = source.width / width
    left, top, right, bottom = [round(v*factor) for v in box]
    crop = source.crop((left,top,right,bottom))
    alpha = crop.getchannel('A').point(lambda a: 0 if a<18 else a)
    crop.putalpha(alpha)
    bounds = alpha.getbbox()
    crop = crop.crop(bounds)
    start = ((left+bounds[0])/factor,(top+bounds[1])/factor)
    image = crop.resize(tuple(round(v*scale*D/factor) for v in crop.size),Image.Resampling.LANCZOS)
    def local(pt):
        return [round((a-b)*scale,2) for a,b in zip(pt,root)]
    origin = [round((b-a)*scale,2) for a,b in zip(start,root)]
    record = dict(origin=origin, face=local(face), belt=local(belt), head=ref['head'],
                  trunk=round(math.dist(face,belt)*scale,2), gear=ref['gear'], grip=local(hand),
                  contact=local(tip), front=round(image.width/D-origin[0],2))
    return image, record

def paintings(poses):
    drawings = []
    for key,(name,points) in SABERS.items():
        source = Image.open('art/'+name+'.webp').convert('RGBA')
        ref = poses[key][0]
        for i,(face,belt,seat_x,hand,tip) in enumerate(points):
            r,c = divmod(i,3)
            scale = ref['trunk']/math.dist(points[0][0],points[0][1])
            root = (seat_x,belt[1]+24/scale)
            drawings.append(region(source,900,(c*300,r*300,c*300+300,r*300+300),
                                   face,belt,root,scale,ref,hand,tip))
    source = Image.open('art/wen-pin-shield.webp').convert('RGBA')
    ref = poses['pin'][0]
    for i,(face,belt,root,hand,tip) in enumerate(SHIELD):
        r,c = divmod(i,2)
        scale = ref['trunk']/math.dist(SHIELD[r*2][0],SHIELD[r*2][1])
        if root is None:
            root = (belt[0]-15,belt[1]+24/scale)
        # Left and right figures have separate feet and can approach the half-way gutter.
        split = 380
        box = (0 if c==0 else split,r*440,split if c==0 else 868,(r+1)*440)
        drawings.append(region(source,868,box,face,belt,root,scale,ref,hand,tip))
    for i,(_,m) in enumerate(drawings):
        m['owner']='yan' if i<6 else 'yuan' if i<12 else 'pin'
    return drawings
