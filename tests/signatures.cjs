// Unmodified combat renderer, input-controlled simulation, 30fps capture of every second logic tick.
const {chromium}=require('playwright'),fs=require('fs'),os=require('os'),path=require('path'),cp=require('child_process'),assert=require('assert/strict');
(async()=>{const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'five-'));cp.execFileSync('python3',['-m','zipfile','-e','dist/3K-Warriors.zip',tmp]);
const browser=await chromium.launch({channel:'chrome'});try{
const p=await browser.newPage({viewport:{width:960,height:480}});await p.route('http://trial.test/**',route=>route.fulfill({path:path.join(tmp,new URL(route.request().url()).pathname)}));await p.goto('http://trial.test/index.html');let count=0;
for(let h=0;h<5;h++){
 await p.evaluate(async h=>{await Paint.load(h,5);window.trial=K.create(h,5);window.fired=0;},h);
 for(let j=0;j<90;j++){
 let b=await p.evaluate(()=>{let g=window.trial;
 for(let i=0;i<2;i++){let e=g.enemies.find(e=>e.hp);let dist=e?e.x-g.p.x:500;
 let ready=e&&!g.p.stun&&!g.p.attack&&dist>0&&dist<65;
 if(ready)window.fired++;K.tick(g,{x:dist>60?1:0,sigPress:!!ready})}
 Paint.draw(g);return document.querySelector('#screen canvas').toDataURL('image/jpeg',.92).split(',')[1]});fs.writeFileSync(path.join(tmp,(count++)+'.jpg'),Buffer.from(b,'base64'));
 }
 assert.ok(await p.evaluate(()=>window.fired>0));
}
cp.execFileSync(process.env.FFMPEG||'ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','pipe:0','-c:v','libvpx','-deadline','realtime','-cpu-used','8','-b:v','950k','-pix_fmt','yuv420p','docs/qa/signatures.webm'],{input:Buffer.concat(Array.from({length:count},(_,i)=>fs.readFileSync(path.join(tmp,i+'.jpg'))))});
}finally{await browser.close();fs.rmSync(tmp,{recursive:true,force:true})}})().catch(e=>{console.error(e);process.exit(1)});
