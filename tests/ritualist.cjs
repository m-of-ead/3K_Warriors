// Check the hidden duel in the built game and capture its actual casting poses.
const {chromium}=require('playwright');
const fs=require('node:fs'), os=require('node:os'), path=require('node:path');
const cp=require('node:child_process'), assert=require('node:assert/strict');
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'ritual-duel-'));
 cp.execFileSync('python3',['-m','zipfile','-e','dist/3K-Warriors.zip',dir]);
 const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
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
   // Start a fresh cast at the phase threshold and follow live simulation ticks.
   g.bolts=[];g.items=[];leader.hp=Math.floor(leader.max*.55);leader.attack=null;leader.turn=leader.cd=0;
   g.p.x=g.cam+410;g.p.face=1;g.p.inv=600;leader.x=g.p.x+175;leader.y=g.p.y;
   K.tick(g);
   if(leader.phase!==2||leader.attack?.label!=='连环落雷'||g.bolts.length!==2)throw Error('二阶段雷阵');
   const [first,second]=g.bolts;
   if(second.t-first.t!==14||second.x-first.x!==80)throw Error('两道雷的落点或间隔');
   const board=document.createElement('canvas');board.width=1320;board.height=355;
   const ink=board.getContext('2d'),view=document.querySelector('#screen canvas');
   ink.fillStyle='#24211e';ink.fillRect(0,0,1320,355);ink.fillStyle='#f4dbab';
   ink.font='bold 23px "Songti SC",serif';ink.fillText('张角二阶段　／　连环落雷',16,30);
   const positions=[['双圈预警',0],['第一道落在脚下',first.t],['第二道落在身前',second.t]];
   let elapsed=0;
   for(const [i,[caption,t]] of positions.entries()){
    while(elapsed<t){K.tick(g);elapsed++;}
    Paint.draw(g);const scale=view.width/960;
    const cx=(first.x+second.x)/2-g.cam;
    ink.drawImage(view,(cx-298)*scale,(first.y-335)*scale,620*scale,385*scale,i*440+4,46,432,268);
    ink.font='bold 18px "Songti SC",serif';ink.fillText(caption,14+440*i,341);
   }
   const jpg=canvas=>canvas.toDataURL('image/jpeg',.94).split(',')[1];
   const storm=document.createElement('canvas');storm.width=1280;storm.height=710;
   const art=storm.getContext('2d');art.fillStyle='#20201c';art.fillRect(0,0,1280,710);
   function capture(index,title){
    Paint.draw(g);const x=(index%2)*640,y=Math.floor(index/2)*355;
    art.drawImage(view,x,y,640,320);art.fillStyle='#ecdcb5';art.font='bold 19px "Songti SC",serif';art.fillText(title,x+13,y+345);
   }
   Object.assign(leader,{hp:100,attack:null,stun:0,cd:0,mount:0,y:g.p.y,x:g.p.x+80});
   g.p.mount=0;g.p.hp=g.p.max;leader.x=g.p.x+136;leader.y=g.p.y+7;g.bolts=[];K.tick(g);if(leader.phase!==3||leader.hp!==leader.max)throw Error('显圣失败');
   g.moment=null;leader.cd=0;g.p.inv=0;K.tick(g);
   while(leader.attack.t<leader.attack.startup)K.tick(g);
   if(g.p.paralyzedUntil!==g.t+60)throw Error('掌心雷未命中');capture(0,'掌心雷　命中后一秒麻痹');
   leader.x=g.p.x+245;while(leader.attack?.mode!=='thunder')K.tick(g);
   if(g.bolts.length!==3)throw Error('天外三雷数量');g.p.inv=999;
   while(g.bolts[0].t>0)K.tick(g);capture(1,'天外三雷　同时落下');
   leader.hp=49;K.tick(g);const start=leader.storm.start;g.p.x-=119;g.p.y+=17;
   while(g.t<start+131)K.tick(g);g.moment=null;capture(2,'万雷归地　腾空布雷');
   while(g.t<start+299)K.tick(g);capture(3,'第五秒末　俯冲至雷印');
   return {poses:jpg(result),thunder:jpg(board),ascended:jpg(storm)};
  });
  fs.writeFileSync('docs/qa/zhang-jiao.jpg',Buffer.from(proof.poses,'base64'));
  fs.writeFileSync('docs/qa/zhang-jiao-thunder.jpg',Buffer.from(proof.thunder,'base64'));
  fs.writeFileSync('docs/qa/zhang-jiao-ascension.jpg',Buffer.from(proof.ascended,'base64'));
  assert.deepEqual(errors,[]);console.log('Hidden duel, independent mounted/foot casting, ground warning and recovery rendered from the ZIP.');
 }finally{await browser.close();fs.rmSync(dir,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exit(1)});
