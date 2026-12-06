// Compare the actual story opponents and render both grips from the release package.
const assert=require('node:assert/strict'), cp=require('node:child_process');
const fs=require('node:fs'), os=require('node:os'), path=require('node:path');
const {chromium}=require('playwright');
(async()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'officer-duels-'));
 cp.execFileSync('python3',['-m','zipfile','-e','dist/3K-Warriors.zip',root]);
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const page=await browser.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('http://duels.test/**',r=>r.fulfill({path:path.join(root,new URL(r.request().url()).pathname)}));
  await page.goto('http://duels.test/index.html');
  const result=await page.evaluate(async()=>{
   const art={};
   async function load(key){
    if(art[key])return;
    const im=new Image();im.src='assets/'+key+'.webp';await im.decode();art[key]=im;
   }
   await Promise.all(['officer-forms','chapter-battles','horse','officer-faces'].map(load));
   function panel(w,h){const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const c=canvas.getContext('2d');c.fillStyle='#272725';c.fillRect(0,0,w,h);return c;}
   function label(c,s,x,y,size=20,ink='#ffe5ab'){c.fillStyle=ink;c.font='bold '+size+'px "Songti SC",serif';c.fillText(s,x,y);}
   const gallery=panel(1290,4*310+61),hands=panel(1580,5*260+76);
   label(gallery,'先主传　十一回章末交锋',20,43,31);
   label(hands,'持枪五将　步战与马上动作',18,42,30);
   const cols=['步战起手','步战出招','马上起手','马上出招'];
   for(let j=0;j<4;j++)label(hands,cols[j],167+j*350,68,17);
   const modes=[];
   let row=0;
   for(const [i,s] of Chronicle.chapters.entries()){
    const stage=Chronicle.first+i,g=K.create(0,stage);await Paint.load(0,stage);
    g.zone=g.last-1;g.enemies=[];g.locked=false;g.p.x=g.endX+290;K.tick(g);g.cam=g.endX;
    let e=g.enemies.find(o=>o.big);g.enemies=[e];g.p.inv=1000;
    if(s.opener){
     g.shots.push({x:e.x-12,y:e.y,dir:1,ttl:2,friendly:true,damage:2000});
     for(let n=0;n<65;n++)K.tick(g);
     e=g.enemies.find(o=>o.big&&!o.retreat);
    }
    await Promise.all([e.look,StageArt.sheet(StageArt.seat(e.look))].map(load));
    if(s.chief!==e.title)throw Error(s.name+' chief');
    g.enemies=[e];Object.assign(e,{x:g.p.x+88,y:g.p.y,cd:0,stun:0,attack:null,turn:0,phase:1});
    K.tick(g);
    const a=e.attack;if(!a)throw Error('缺少章末动作 '+e.title);
    modes.push(a.mode);
    const x=i%3*430,y=61+Math.floor(i/3)*310;
    gallery.drawImage(art['chapter-battles'],i%3*480,Math.floor(i/3)*274,480,274,x+3,y,424,242);
    label(gallery,s.name+'　·　'+e.title,x+10,y+271,22);
    label(gallery,a.label,x+10,y+296,16,'#d8bf9e');
    const spear=StageArt.hasOfficerForm(e.portrait);
    if(spear){const top=76+row*260;label(hands,e.title,16,top+98,24);label(hands,a.label,16,top+132,16);}
    for(const mounted of [false,true]){
     e.mount=mounted?650:0;
     if(e.mount)a.aim=StageArt.mountedAim(e,a,g.p);else delete a.aim;
     for(const active of [false,true]){
      a.t=active?a.startup+2:a.startup-5;const parts=StageArt.plan(e),p=parts.at(-1);
      if(spear){
       if(p.id!=='officer-forms')throw Error(e.title+'动作资源');
       const col=Number(mounted)*2+Number(active),left=155+col*352,top=76+row*260;
       // Same local scale in all four columns. Show the entire arm from shoulder to fingertips.
       const m=Poses.frames[p.id][p.i];
       // Verify both wrists keep their painted pixels when the whole actor turns.
       for(const facing of [-1,1]){
        const probe=document.createElement('canvas');probe.width=430;probe.height=370;
        const ctx=probe.getContext('2d'),baseline=340,mid=215;
        const body=[p];
        StageArt.paint(ctx,art,body,mid,baseline,facing,e.portrait);
        for(const wrist of [m.otherWrist,m.grip]){
         const c=Math.cos(p.pitch||0),s=Math.sin(p.pitch||0);
         const wx=mid+facing*(p.x+m.origin[0]+wrist[0]*c-wrist[1]*s),wy=baseline+p.y+m.origin[1]+wrist[0]*s+wrist[1]*c;
         const pixels=ctx.getImageData(Math.round(wx)-4,Math.round(wy)-4,9,9).data;
         if(!pixels.some((v,k)=>k%4===3&&v>210))throw Error(e.title+'手腕脱离 '+facing);
        }
       }
       // Follow the visible shaft at packaged resolution. Keep the axis clear of the face.
       const [butt,tip]=m.spearEnds,dx=tip[0]-butt[0],dy=tip[1]-butt[1];
       const clearance=Math.abs(dx*(butt[1]-m.face[1])-dy*(butt[0]-m.face[0]))/Math.hypot(dx,dy);
       if(clearance<m.head*.65)throw Error(e.title+'枪杆经过面部');
       const shaft=document.createElement('canvas');shaft.width=m.crop[2];shaft.height=m.crop[3];
       const sc=shaft.getContext('2d',{willReadFrequently:true});
       sc.drawImage(art[p.id],...m.crop,0,0,shaft.width,shaft.height);
       let gap=0;
       for(let n=3;n<=97;n++){
        const wx=(m.origin[0]+butt[0]+dx*n/100)*Poses.density,wy=(m.origin[1]+butt[1]+dy*n/100)*Poses.density;
        const pixels=sc.getImageData(Math.round(wx)-2,Math.round(wy)-2,5,5).data;
        gap=pixels.some((v,j)=>j%4===3&&v>85)?0:gap+1;
        if(gap>2)throw Error(e.title+'枪杆断开于 '+n+'%');
       }
       hands.save();hands.beginPath();hands.rect(left,top,347,250);hands.clip();
       const centerX=(m.otherWrist[0]+m.grip[0])/2,centerY=(Math.min(m.face[1],m.otherWrist[1],m.grip[1])+Math.max(m.belt[1],m.otherWrist[1],m.grip[1]))/2;
       hands.translate(left+174,top+124);hands.scale(2.05,2.05);
       StageArt.paint(hands,art,parts,-(p.x+m.origin[0]+centerX),-(p.y+m.origin[1]+centerY),1,e.portrait);
       hands.restore();
      }
      Paint.draw(g);
     }
    }
    if(spear)row++;
   }
   return {modes,row,jpg:[gallery,hands].map(c=>c.canvas.toDataURL('image/jpeg',.92).split(',')[1])};
  });
  assert.equal(new Set(result.modes).size,11);assert.equal(result.row,5);assert.deepEqual(errors,[]);
  for(const [i,name] of ['chapter-duels','spear-hands'].entries())fs.writeFileSync('docs/qa/'+name+'.jpg',Buffer.from(result.jpg[i],'base64'));
  console.log('11 different opening moves, 5 spear officers, 20 mounted/foot hand poses checked in the release.');
 }finally{await browser.close();fs.rmSync(root,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exit(1)});