// Visual fixture. Place real actors in a controlled arena and capture before, on and after release.
const {chromium}=require('playwright'),fs=require('fs'),os=require('os'),cp=require('child_process'),path=require('path');
(async()=>{const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'shot-'));cp.execFileSync('python3',['-m','zipfile','-e','dist/3K-Warriors.zip',tmp]);
const b=await chromium.launch({channel:'chrome'});try{
const p=await b.newPage({viewport:{width:960,height:480}});await p.route('http://trial.test/**',r=>r.fulfill({path:path.join(tmp,new URL(r.request().url()).pathname)}));await p.goto('http://trial.test/index.html');
const data=await p.evaluate(async()=>{
 let board=document.createElement('canvas');board.width=960;board.height=760;let c=board.getContext('2d');c.fillStyle='#241e18';c.fillRect(0,0,960,760);c.fillStyle='#fceac0';c.font='18px serif';
 ['持箭','离弦首帧','飞行第 8 步'].forEach((x,i)=>c.fillText(x,125+i*320,28));
 for(let row=0;row<3;row++){
  await Paint.load(3,6);let g=K.create(3,6),e=g.enemies[0],o=row===0?e:g.p,src=document.querySelector('#screen canvas');
  g.items=[];g.t=130;g.notice=0;g.enemies=[e];g.p.y=e.y=387;
  o.x=480;
  if(!row){e.id='archer';e.cd=0;g.p.x=142;}else{g.p.mount=row===2?650:0;e.x=860;e.stun=400;}
  K.tick(g,{a:!!row});
  while(o.attack.t<o.attack.startup)K.tick(g);
  let focus=S=>S.x-(row===0?220:97);
  for(let j=0;j<3;j++){
    if(j)for(let n=0;n<(j===1?1:8);n++)K.tick(g);
    Paint.draw(g);c.drawImage(src,focus(o)-g.cam,161,318,238,j*320,41+row*240,318,238);
  }
 }
 return board.toDataURL('image/jpeg',.95);
});fs.writeFileSync('docs/qa/flight.jpg',Buffer.from(data.split(',')[1],'base64'));
}finally{await b.close();fs.rmSync(tmp,{recursive:true,force:true})}})().catch(e=>{console.error(e);process.exit(1)});
