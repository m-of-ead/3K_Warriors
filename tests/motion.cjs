// Reproduce matching camera paths and animation states against the prior source revision.
// Browser renders both versions. This is a fixed visual fixture and not a gameplay replay.
const {chromium}=require('playwright'),cp=require('child_process'),path=require('path'),fs=require('fs'),os=require('os'),http=require('http'),assert=require('node:assert/strict');
const old='c2972b1222ee5f08064e8aa365e3feeb59f4fbed',tmp=fs.mkdtempSync(path.join(os.tmpdir(),'pose-motion-'));
for(let k of ['old','new'])fs.mkdirSync(tmp+'/'+k);
let archive=cp.execFileSync('git',['archive',old,'index.html','src','assets'],{maxBuffer:18*1024*1024});cp.execFileSync('tar',['-x','-C',tmp+'/old'],{input:archive});
cp.execFileSync('python3',['-m','zipfile','-e','dist/3K-Warriors.zip',tmp+'/new']);
const server=http.createServer((r,s)=>{if(r.url==='/'){s.setHeader('Content-Type','text/html');s.end('<iframe src="/old/index.html"></iframe><iframe src="/new/index.html"></iframe>');return}
 let f=r.url;if(!/^\/(old|new)\/[a-z0-9_.\/-]+$/i.test(f)||f.includes('..')){s.writeHead(404);return s.end()}
 fs.readFile(tmp+f,(e,data)=>{if(e){s.writeHead(404);return s.end()}s.setHeader('Content-Type',f.endsWith('.html')?'text/html':f.endsWith('.js')?'text/javascript':f.endsWith('.css')?'text/css':'image/webp');s.end(data)})});
let browser;
(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
browser=await chromium.launch({channel:'chrome'});let p=await browser.newPage({reducedMotion:'reduce',serviceWorkers:'block'});
await p.goto('http://127.0.0.1:'+server.address().port+'/');for(let f of p.frames().slice(1))await f.evaluate(async()=>{
 await Paint.load(0,0);window.scene=K.create();Object.assign(scene,{t:200,notice:0,enemies:[],items:[{id:'crate',x:670,y:380},{id:'drum',x:1100,y:348}]});
 scene.p.x=-900;window.renderFrame=()=>{Paint.draw(scene);return document.querySelector('#screen canvas')};
});
let report={from:old,zip:JSON.parse(fs.readFileSync('dist/inventory.json')).sha256,camera:100,method:'minimum per-channel mean absolute error over horizontal pixel shifts on 960 x 480 Chromium render',passes:{}};
for(let [i,f] of p.frames().slice(1).entries()){
 let v=await f.evaluate(()=>{
 const sample=cam=>{scene.cam=cam;return renderFrame().getContext('2d').getImageData(0,0,960,480).data};
 let a=sample(0),b=sample(100);let rois={far:[440,133,102,39],mid:[890,244,48,11],road:[400,355,77,41],crate:[655,346,30,23],near:[917,422,15,10]},out={};
 for(let [key,[x,y,w,h]] of Object.entries(rois)){
  let best=Infinity,dx=0;
  for(let j=0;j<=145;j++){let sum=0;
   for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++){let z=(yy*960+xx)*4;for(let k=0;k<3;k++)sum+=Math.abs(a[z+k]-b[z-j*4+k]);}
   if(sum<best){best=sum;dx=j;}
  }out[key]={roi:[x,y,w,h],shift:dx,mae:Math.round(best/(3*w*h)*100)/100};
 }return out;
 });report.passes[i?'after':'before']=v;
}
console.log(JSON.stringify(report.passes));fs.writeFileSync('docs/roles/motion.json',JSON.stringify(report,null,2)+'\n');
const ff=cp.spawn(process.env.FFMPEG||'ffmpeg',['-y','-f','image2pipe','-framerate','24','-c:v','mjpeg','-i','pipe:0','-an','-c:v','libvpx','-deadline','realtime','-cpu-used','8','-b:v','1600k','docs/roles/motion.webm'],{stdio:['pipe','ignore','pipe']});let stderr='';ff.stderr.on('data',d=>stderr+=d);let end=new Promise(ok=>ff.on('close',ok));ff.stdin.on('error',()=>{});
await p.evaluate(()=>{window.cv=document.createElement('canvas');cv.width=768;cv.height=768});
for(let j=0;j<288;j++){
 let raw=await p.evaluate(j=>{
  let c=cv.getContext('2d');
  for(let k=0;k<2;k++){
   let win=frames[k],s=win.scene,o=s.p;
   Object.assign(o,{mount:0,walk:0,attack:null,z:0,face:1});
   s.items=[{id:'crate',x:670,y:380},{id:'drum',x:1100,y:348}];s.cam=0;o.x=284;o.y=390;
   let tag='原地 · 迈步';
   if(j<44){if(j>=12){o.walk=3;o.stride=(j-12)*8;o.x+=2*(j-12)}}
   else if(j<96){o.x=346;tag='步战 · 出招';let t=(j-44)%26;if(t<21)o.attack={type:'normal',t,startup:7,active:6,reach:110};}
   else if(j<152){tag='空鞍 · 骑乘';if(j<111||j>=138){s.items.push({id:'horse',x:400,y:390});o.x=172}else{o.mount=650;o.x=400;if(j>119)o.attack={type:'normal',t:j-119,startup:6,active:6,reach:140};}}
   else{tag='骑行 · 卷轴';s.cam=(j-152)*7.8;o.x=s.cam+350;o.mount=650;o.walk=4.9;o.stride=(j-152)*10;}
   c.drawImage(win.renderFrame(),0,k*384,768,384);
   c.fillStyle='#1a1613';c.fillRect(12,k*384+75,167,25);c.fillStyle='#ffedc7';c.font='bold 14px sans-serif';c.fillText((k?'调整后':'调整前')+'  /  '+tag,22,k*384+92);
  }
  return cv.toDataURL('image/jpeg',.87).split(',')[1];
 },j);
 if(j===53||j===111||j===187)fs.writeFileSync('docs/roles/'+({53:'strike',111:'mounted',187:'scrolling'}[j])+'.jpg',Buffer.from(raw,'base64'));
 if(ff.exitCode!=null)throw Error(stderr.slice(-500));ff.stdin.write(Buffer.from(raw,'base64'));
}
ff.stdin.end();assert.equal(await end,0,stderr.slice(-400));
for(let [name,shift] of Object.entries({far:15,mid:49,road:100,crate:100,near:132}))assert.equal(report.passes.after[name].shift,shift,name);
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{if(browser)await browser.close();server.close();fs.rmSync(tmp,{recursive:true,force:true})});
