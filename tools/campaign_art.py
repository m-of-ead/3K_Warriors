"""Build campaign artwork and registered facial details from the approved paintings."""
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps

F = Image.Resampling.LANCZOS
# Brow, outer cheek and chin bounds on a 215-unit portrait study.
FACE_BOUNDS = [
    (96, 44, 180, 141), (95, 49, 160, 131), (85, 48, 155, 130),
    (98, 51, 181, 148), (95, 42, 168, 130), (90, 48, 166, 145),
    (94, 48, 175, 147), (103, 45, 180, 144), (92, 44, 171, 145),
    (80, 48, 173, 142), (86, 46, 162, 147),
]


def pack_face(sheet, portrait, index):
    col, row = index % 4, index // 4
    x, y = col * 128, row * 192
    left, top, right, bottom = FACE_BOUNDS[index]
    scale = portrait.width / 215
    cheek = portrait.crop(tuple(round(v * scale) for v in (left, top, right, bottom)))
    cheek = cheek.resize((64, 64), F)
    mask = Image.new('L', (64, 64))
    ImageDraw.Draw(mask).polygon([(6, 10), (18, 2), (42, 2), (60, 11),
                                  (63, 29), (58, 48), (48, 61), (28, 62),
                                  (10, 51), (2, 29)], fill=255)
    cheek.putalpha(ImageChops.multiply(cheek.getchannel('A'), mask.filter(ImageFilter.GaussianBlur(3))))
    sheet.paste(cheek, (x, y + 128))
    center = (left + right) / 2
    span = (bottom - top) * 1.68
    cut = (center - span * .55, bottom - span * .86, center + span * .45, bottom + span * .14)
    head = portrait.crop(tuple(round(v * scale) for v in cut)).resize((128, 128), F)
    panel = Image.new('RGBA', (128, 128), '#382c23')
    panel.alpha_composite(head)
    sheet.paste(panel, (x, y))


def build():
    banner = Image.open('art/campaign-ensemble.webp').convert('RGB')
    banner.thumbnail((1440, 865), F)
    banner.save('assets/banner.webp', quality=81, method=6)
    masters = [Image.open('art/chapter-scenes-%d.webp' % i).convert('RGB') for i in (1, 2)]
    revised = Image.open('art/chapter-arms.webp').convert('RGB')
    panels = {chapter:i for i,chapter in enumerate((1,2,4,5,9,10))}
    officers = Image.open('art/chapter-commanders.webp').convert('RGBA')
    cell = officers.width // 3
    width, height = 480, 274
    result = Image.new('RGB', (3 * width, 4 * height), '#261e18')
    faces = Image.new('RGBA', (4 * 128, 4 * 192))
    for i in range(11):
        row, col = divmod(i, 3)
        bust = officers.crop((col * cell, row * cell, (col + 1) * cell, (row + 1) * cell))
        pack_face(faces, bust, i)
    # Each painting includes its own opponent, hands and weapon in one composition.
    for i in range(12):
        master = masters[i // 6]
        y, x = divmod(i % 6, 2)
        edges = (0, .346, .665, 1) if i < 6 else (0, 1/3, 2/3, 1)
        panel = master.crop((round(x * master.width / 2), round(edges[y] * master.height),
                             round((x+1) * master.width / 2), round(edges[y+1] * master.height)))
        if i in (0, 1, 3, 5, 6, 8):
            panel = ImageOps.mirror(panel)
        if i in panels:
            r,c = divmod(panels[i],2)
            panel = revised.crop((c*960,r*548,(c+1)*960,(r+1)*548))
        if i == 11:
            panel = Image.open('art/zhang-jiao-storm.webp').convert('RGB')
        panel = ImageOps.fit(panel, (width, height), method=F)
        col, row = i % 3, i // 3
        result.paste(panel, (col * width, row * height))
        if i in (5, 11):
            # Use the actual two additional painted enemies for their HUD and face patches.
            index = 11 if i == 5 else 12
            cx, cy = (.453, .171) if i == 5 else (.656, .187)
            cx, cy = round(width*cx), round(height*cy)
            head = panel.crop((cx-57,cy-53,cx+57,cy+61))
            dx, dy = index % 4 * 128, index // 4 * 192
            faces.paste(head.resize((128,128), F), (dx,dy))
            face = ImageOps.mirror(panel.crop((cx-20,cy-17,cx+18,cy+20))).resize((64,64),F)
            mask = Image.new('L',(64,64))
            ImageDraw.Draw(mask).ellipse((4,2,60,62),fill=255)
            face.putalpha(mask.filter(ImageFilter.GaussianBlur(3)))
            faces.paste(face,(dx,dy+128))
    ascended = Image.open('art/zhang-jiao-ascended.webp')
    face = ascended.crop((862, 5, 1108, 251)).resize((128, 128), F)
    faces.paste(face, (128, 576))
    result.save('assets/chapter-battles.webp', quality=71, method=6)
    faces.save('assets/officer-faces.webp', quality=85, method=6)


if __name__ == '__main__':
    build()
