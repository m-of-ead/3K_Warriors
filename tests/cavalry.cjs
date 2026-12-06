// Compare the packaged actors and scenery at the same world scale as the game.
const {chromium}=require('playwright'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),cp=require('node:child_process');
(async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'cavalry-'));
 cp.execFileSync('python3',['-m','zipfile','-e','dist/3K-Warriors.zip',tmp]);
 const b=await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({viewport:{width:1100,height:780}});await p.route('http://study.test/**',r=>r.fulfill({path:path.join(tmp,new URL(r.request().url()).pathname)}));
  await p.goto('http://study.test/index.html');
  const files=await p.evaluate(async()=>{
   const F=Poses.frames,A=StageArt,out={};
   const all=A.cast.filter(r=>['武将','敌兵','主将','前锋'].includes(r[2])),riders=all.filter(([id])=>F[A.seat(id)]);
   const images={};const keys=new Set(['horse','charger',...all.map(r=>r[0]),...riders.map(([id])=>A.sheet(A.seat(id)))]);
   await Promise.all([...keys].map(async key=>{const im=new Image;im.src='assets/'+key+'.webp';await im.decode();images[key]=im;}));
   function board(w,h){const el=document.createElement('canvas');el.width=w;el.height=h;const c=el.getContext('2d');c.fillStyle='#393732';c.fillRect(0,0,w,h);return c}
   function label(c,s,x,y,size=20){c.fillStyle='#f7e2bb';c.font='600 '+size+'px Georgia, "Songti SC", serif';c.fillText(s,x,y)}
   function line(c,x,y,w){c.fillStyle='#9d8064';c.fillRect(x,y,w,1)}
   function save(c,key){out[key]=c.canvas.toDataURL('image/jpeg',.89).split(',')[1];}
   const row=board(1960,Math.ceil(K.lineup().length/5)*235+72);
   label(row,'全员步战同尺　／　以足底对齐，头高不计发髻与盔缨',25,39,25);
   for(const [i,[id,name,role]] of K.lineup().entries()){
    const x=i%5*392,y=Math.floor(i/5)*235+68,foot=y+173;line(row,x,foot,390);
    A.paint(row,images,[A.part(id,0)],x+155,foot);
    label(row,name+'　'+role,x+14,foot+24);const f=F[id][0];
    label(row,'脚底至面中 '+(-f.face[1]).toFixed(0)+'　头高 '+f.head.toFixed(1)+' px',x+14,foot+48,15);
   }
   save(row,'cast-at-scale');
   for(const [group,entries] of [['heroes',riders.filter(r=>r[2]==='武将')],['commanders',riders.filter(r=>r[2]!=='武将')]]){
    const c=board(6*330,entries.length*211+52);
    for(let i=0;i<6;i++)label(c,A.name('rider',i),i*330+14,33);
    for(const [j,[id,name]] of entries.entries())for(let pose=0;pose<6;pose++){
     const x=pose*330,y=52+j*211;
     c.save();c.beginPath();c.rect(x,y,330,211);c.clip();line(c,x,y+177,328);
     c.translate(x+134,y+177);c.scale(.60,.60);A.paint(c,images,A.mounted(pose===5?7:pose===1?1:0,pose,0,0,A.seat(id)),0,0);c.restore();if(!pose)label(c,name,x+7,y+201,18);
    }
    save(c,'saddles-'+group);
   }
   const swing=board(1440,570);
   for(let r=0;r<2;r++){
    const g=K.create(1,12),p=g.p,e=g.enemies[0];p.x=530;p.face=1;e.x=400;e.y=p.y;Object.assign(e,{id:r?'dun':'guard',mount:r?650:0,stun:300,hp:100});g.enemies=[e];g.items=[];
    for(let i=0;i<4;i++)K.tick(g,{x:1});K.tick(g,{x:-1,a:true});const a=p.attack;
    for(let step=0;step<3;step++){
     const goal=[0,a.startup,a.startup+a.active+a.recovery-2][step];while(p.attack&&a.t<goal)K.tick(g,{});
     const x=step*480,y=r*285;swing.save();swing.beginPath();swing.rect(x,y,480,285);swing.clip();line(swing,x,y+239,480);
     swing.translate(x+288,y+239);swing.scale(.83,.83);A.paint(swing,images,A.plan(e),e.x-p.x,0,e.face);A.paint(swing,images,A.plan(p),0,0,p.face);swing.restore();
     label(swing,(r?'骑将':'步兵')+'　'+['转肩','回击','归鞍'][step],x+12,y+270);
    }
   }
   save(swing,'return-strike');
   const scenes=board(1280,Math.ceil(K.stages.length/2)*148+48);
   label(scenes,'战场横卷　／　每关左、中、右三处取景',12,30);
   const src=document.querySelector('#screen canvas');
   for(const [n,s] of K.stages.entries()){
    await Paint.load(0,n);const g=K.create(0,n);g.items=[];g.enemies=[];g.p.x=-1500;g.t=180;
    const x=n%2*640,y=48+Math.floor(n/2)*148;label(scenes,s.name,x+6,y+19,16);
    for(const [j,k] of [0,.5,1].entries()){
     g.cam=g.endX*k;Paint.draw(g);scenes.drawImage(src,0,src.height*.13,src.width,src.height*.70,x+j*212,y+30,211,94);
    }
   }
   save(scenes,'battlefield-scrolls');return out;
  });
  for(const [key,value] of Object.entries(files))fs.writeFileSync('docs/qa/'+key+'.jpg',Buffer.from(value,'base64'));
 }finally{await b.close();fs.rmSync(tmp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exit(1)});
