"""Reproducible static package, Python 3.8+ stdlib. Run from repository root."""
from pathlib import Path
import json,hashlib,zipfile
sha=lambda b:hashlib.sha256(b).hexdigest()
names=['index.html','manifest.webmanifest','ASSETS.txt']+['src/'+n for n in ('poses.js','chronicle-poses.js','unarmed-poses.js','chronicle.js','staging.js','route.js','march.js','duel.js','engine.js','rects.js','render.js','app.js','campaign-map.js','review.js','audio.js','style.css')]+['assets/'+n+'.webp' for n in 'admiral archer banner boss guan guan-stand guard elite horse rider guan-detail ground0 ground1 ground2 scenery-mid scenery-near props scene0 scene1 scene2 warden zhang zhang-stand zhao zhao-stand'.split()]+['assets/grain.png','assets/icon.png']
from route_marks import marks
import cast_marks
marks.update(cast_marks.marks)
names+=['assets/'+n+'.webp' for n in list(set(marks)-set("zhang zhao guard archer elite warden boss".split()))+['scene'+str(i) for i in range(3,12)]+[i+'-stand' for i in ['huang','wei']]]
names=sorted(set(names+['assets/'+n+'.webp' for n in ['flight-arrow','waymarks','select-expressions']]))
names+=['assets/'+n+'.webp' for n in ['ma','ma-sig','ma-seat','ma-stand','yuan','armaments','zhao-bare','huang-bare','wei-bare','ma-bare']+['chronicle-'+str(i) for i in range(1,12)]]
names += ['assets/'+n+'.webp' for n in ['scene-zhuo','ground-zhuo','village-props','command-seats','ritualist','ritualist-seat','chapter-battles','officer-faces','officer-forms','xun','xun-seat','ascended','hero-cuts','strokes']]
names+=['assets/gate-officers.webp','assets/annal-battles.webp','assets/kin.webp']
names += ['assets/overture.webp','assets/chapter-cast.webp','assets/camp-ground.webp','assets/ch01-voice.m4a']
files={n:Path(n).read_bytes() for n in sorted(names)}
joined=['annal-sources','annals','staging','route','march']
for name in joined:
    path='src/'+name+'.js'
    files['src/chronicle.js']+=b'\n'+Path(path).read_bytes()
    files['index.html']=files['index.html'].replace(('<script src="'+path+'"></script>').encode(),b'')
    if path in files: del files[path];names.remove(path)
modules=['localization','director','village','culture']
tags=''.join('<script src="src/'+m+'.js"></script>' for m in modules)
assert tags.encode() in files['index.html']
files['index.html']=files['index.html'].replace(tags.encode(),b'<script src="src/edition.js"></script>')
files['src/edition.js']=b'\n'.join(Path('src/'+m+'.js').read_bytes() for m in modules)
names.append('src/edition.js')
# Combine neighbouring classic scripts without changing evaluation order.
bundles={'render':['chapter-cast','first-chapter','render'],'poses':['poses','chronicle-poses','unarmed-poses'],'app':['campaign-map','app','review']}
extra_source=[]
for dest,group in bundles.items():
    target='src/'+dest+'.js'
    scripts=['src/'+item+'.js' for item in group]
    files[target]=b'\n'.join(Path(path).read_bytes() for path in scripts)
    for path in scripts:
        if path==target: continue
        files['index.html']=files['index.html'].replace(('<script src="'+path+'"></script>').encode(),b'')
        if path in files: del files[path];names.remove(path)
        extra_source.append(path)
files['LICENSE.txt']=Path('LICENSE').read_bytes()
version=sha(b''.join(files.values()))[:16]
sw="""const prefix='3kw:'+self.registration.scope+':',cache=prefix+'VERSION',paths=FILES;
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(paths.map(p=>new Request(p,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith(prefix)&&k!==cache).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{let u=new URL(e.request.url);if(e.request.method!=='GET'||!u.href.startsWith(self.registration.scope))return;
let path=u.href.slice(self.registration.scope.length).split('?')[0]||'index.html';if(!paths.includes(path))return;
e.respondWith(caches.open(cache).then(async c=>await c.match(path)||fetch(e.request)));});
""".replace('VERSION',version).replace('FILES',json.dumps(names))
source_paths=[p for p in names if p!='src/edition.js']+['src/'+m+'.js' for m in modules+joined]+extra_source
Path('sw.js').write_text(sw.replace(json.dumps(names),json.dumps(source_paths)).replace(version,version+'-source'))
files['sw.js']=sw.encode()
p=Path('dist/3K-Warriors.zip');p.parent.mkdir(exist_ok=True)
with zipfile.ZipFile(p,'w') as z:
 for n,b in files.items():z.writestr(zipfile.ZipInfo(n,(2026,1,1,0,0,0)),b,zipfile.ZIP_DEFLATED)
with zipfile.ZipFile(p) as z:
 assert not z.testzip() and len(files)<=128 and sum(map(len,files.values()))<=20971520 and p.stat().st_size<=20971520
report=dict(sha256=sha(p.read_bytes()),compressed=p.stat().st_size,expanded=sum(map(len,files.values())),files={n:dict(size=len(b),sha256=sha(b)) for n,b in files.items()})
Path('dist/inventory.json').write_text(json.dumps(report,indent=2)+'\n')
print(len(files),report['compressed'],report['expanded'],report['sha256'])
