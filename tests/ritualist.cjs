// Check the hidden duel in the built game and capture its actual casting poses.
const {chromium}=require('playwright');
const fs=require('node:fs'), os=require('node:os'), path=require('node:path');
const cp=require('node:child_process'), assert=require('node:assert/strict');
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'ritual-duel-'));
 cp.execFileSync('python3',['-m','zipfile','-e','dist/3K-Warriors.zip',dir]);
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const page=await browser.newPage({viewport:{width:1200,height:760}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('http://duel.test/**',r=>r.fulfill({path:path.join(dir,new URL(r.request().url()).pathname)}));
  await page.goto('http://duel.test/index.html');
  const proof=await page.evaluate(async()=>{
   const stage=Chronicle.first,g=K.create(0,stage);await Paint.load(0,stage);
   g.zone=g.last-1;g.enemies=[];g.locked=false;g.p.x=g.endX+290;K.tick(g);g.cam=g.endX;
   const captain=g.enemies.find(e=>e.big);g.enemies=[captain];captain.stun=600;g.p.inv=600;
   g.shots.push({friendly:true,x:captain.x-12,y:captain.y,dir:1,damage:1000,ttl:2});
   for(let j=0;j<60;j++)K.tick(g);
   const leader=g.enemies.find(e=>e.thunder);if(!leader||leader.look!=='ritualist')throw Error('隐藏阵未出现');
   const images={};
   await Promise.all(['ritualist','ritualist-seat','horse','chapter-battles'].map(async id=>{
    const im=new Image();im.src='assets/'+id+'.webp';await im.decode();images[id]=im;
   }));
   const result=document.createElement('canvas');result.width=1194;result.height=780;
   const c=result.getContext('2d');c.fillStyle='#24211e';c.fillRect(0,0,result.width,result.height);
   function label(s,x,y,n=18){c.fillStyle='#f4dbab';c.font='bold '+n+'px "Songti SC",serif';c.fillText(s,x,y);}
   c.drawImage(images['chapter-battles'],960,822,480,274,0,0,552,315);
   label('天公将军　张角',592,94,36);label('涿郡破黄巾 · 隐藏决战',594,143,21);
   label('后手持杖，前手聚雷、引雷、收式。',594,211);
   for(const [i,t] of [1,44,62].entries()){
    leader.attack={...Duel.next({...leader,phase:1,turn:0}),t};
    for(const mounted of [false,true]){
     leader.mount=mounted?650:0;const art=StageArt.plan(leader);
     if(art.at(-1).id!==(mounted?'ritualist-seat':'ritualist'))throw Error('错误动作图集');
     const x=i*398,y=mounted?755:510;
     c.save();c.translate(x+190,y);if(mounted)c.scale(.79,.79);StageArt.paint(c,images,art,0,0,-1,12);c.restore();
     label((mounted?'骑战':'步战')+' · '+['聚雷','引雷','收式'][i],x+12,y+18,15);
    }
   }
   g.moment=null;g.notice=0;leader.x=g.cam+600;leader.y=g.p.y;leader.mount=650;
   leader.attack=null;leader.cd=0;leader.turn=0;leader.stun=0;K.tick(g);
   Paint.draw(g);if(!g.bolts.length)throw Error('雷阵未标记');
   return result.toDataURL('image/jpeg',.94).split(',')[1];
  });
  fs.writeFileSync('docs/qa/zhang-jiao.jpg',Buffer.from(proof,'base64'));
  assert.deepEqual(errors,[]);console.log('Hidden duel, independent mounted/foot casting, ground warning and recovery rendered from the ZIP.');
 }finally{await browser.close();fs.rmSync(dir,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exit(1)});
