const Paint=(()=>{
const art={},cream='#fff1ce',gold='#f1c479',canvas=document.querySelector('#screen canvas'),c=canvas.getContext('2d',{alpha:false});
async function load(hero,stage,equipment=!!K.stages[stage].scene,partner=null){
 const id=K.heroes[hero].id,s=K.stages[stage];
 let names=[StageArt.foot(id,stage>=3&&!equipment),id+'-sig',StageArt.seat(id),'horse',s.battleScene||'scene'+stage,s.battleScene==='scene-zhuo'?'ground-zhuo':'ground'+s.biome,'scenery-mid','scenery-near','elite','guard','archer','levy','retainer','flight-arrow','waymarks',...s.extras,...s.chiefs,'props'];
 if(Number.isInteger(partner)&&K.heroes[partner]){
  const who=K.heroes[partner].id;names.push(StageArt.foot(who,stage>=3&&!equipment),who+'-sig',StageArt.seat(who));
  if(equipment)names.push(StageArt.bare(who));
  if(partner===0&&(stage<3||equipment))names.push('guan-detail');
 }
 if(s.officer)names.push(s.officer,StageArt.sheet(StageArt.seat(s.officer)),'officer-faces');
 if(StageArt.hasOfficerForm(s.portrait))names.push('officer-forms');
 if(s.opener)names.push('admiral',StageArt.sheet(StageArt.seat('admiral')));
 if(stage===Chronicle.first)names.push('ritualist','ritualist-seat','ascended');
 names.push('hero-cuts');
 if(s.battleScene==='scene-zhuo')names.push('village-props');
 if(equipment)names.push('armaments',StageArt.bare(id));
 if(!hero&&(stage<3||equipment))names.push('guan-detail');
 for(const key of [...s.chiefs,...s.extras,...(s.event==='convoy'?['elite']:[])]){
  if(key==='en')continue;
  let look=StageArt.officerLook(key);names.push(look,StageArt.sheet(StageArt.seat(look)));
 }
 names=[...new Set(names)];
 await Promise.all(names.map(id=>art[id]?Promise.resolve():new Promise((ok,no)=>{let im=new Image();im.onload=()=>{art[id]=id.startsWith("ground")?feather(im):im;ok()};im.onerror=()=>no(Error(id));im.src='assets/'+id.replace('scene-scroll-','chronicle-')+'.webp'})));
 for(let id in art)if(!names.includes(id))delete art[id];
 StageArt.warmRider(art,id);
 if(Number.isInteger(partner)&&K.heroes[partner])StageArt.warmRider(art,K.heroes[partner].id);
}
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function text(str,x,y,size=14,color=cream,align='left'){c.font='bold '+size+'px "Songti SC",Georgia,serif';c.fillStyle=color;c.textAlign=align;c.shadowColor='#160e08';c.shadowBlur=3;c.fillText(str,x,y);c.shadowBlur=0}
function sprite(id,f,x,y,h,face=1,offset=0){let r=rects[id][f],w=h*r[2]/r[3];c.save();c.translate(x,y);c.scale(face,1);c.drawImage(art[id],...r,-w*(.5-offset),-h,w,h);c.restore()}
function shadow(x,y,rx,ry){
 c.save();c.translate(x,y-1);c.scale(rx,ry);
 let grad=c.createRadialGradient(0,0,0,0,0,1);
 grad.addColorStop(0,'#160c05a8');grad.addColorStop(.57,'#1b10096a');grad.addColorStop(1,'#24160a00');
 c.fillStyle=grad;c.beginPath();c.arc(0,0,1,0,Math.PI*2);c.fill();c.restore();
}
function actor(g,o){
 let p=g.p===o||g.p2===o,x=StageArt.project(o.x,g.cam),y=o.y-o.z-(o.arc||0),a=o.attack;
 let parts=StageArt.plan(o,p&&g.state==='won');
 let top=parts.at(-1),meta=Poses.frames[top.id][top.i];
 let faceY=top.y+meta.origin[1]+(meta.face?.[1]||0)-21;
 c.save();
 if(!p&&!o.hp)c.globalAlpha=o.dead/32;
 shadow(x,o.y,o.mount?94:55,o.mount?10:8);
 if(!p&&a&&a.t<=a.startup){c.strokeStyle='#f34824';c.lineWidth=3;c.beginPath();c.ellipse(x,o.y,34,6,0,0,Math.PI*2);c.stroke();text(a.label||'!',x,y+faceY,17,'#ffdf7c','center');}
 if(o.command&&a&&a.mode!=='thunder'&&a.t<=a.startup){
  let w=a.reach+a.active*a.step,back=a.all?a.reach:0;
  c.save();c.translate(x,o.y);c.scale(o.face,1);c.fillStyle='#ff3e191f';
  c.beginPath();c.moveTo(-back,-a.lane);c.lineTo(w,a.track*a.active-a.lane);c.lineTo(w,a.track*a.active+a.lane);c.lineTo(-back,a.lane);c.closePath();c.fill();
  rect(0,-1,w*(a.t/a.startup),2,'#ffb558cc');c.restore();
 }
 if(p){c.strokeStyle=o.slot===2?'#86dcf8bd':'#ffe5a17d';c.lineWidth=1.5;c.beginPath();c.ellipse(x,o.y,33,6,0,0,Math.PI*2);c.stroke();}
 if(p&&o.inv&&Math.floor(g.t/5)%2)c.globalAlpha=.94;
 StageArt.paint(c,art,parts,x,y,o.face,o.portrait);
 if(o.phase===3&&a?.mode==='palm'){
  const [hx,hy]=meta.grip;
  const handX=x+o.face*hx,handY=y+hy;
  if(a.t>=a.startup&&a.t<a.startup+a.active){
   const end=x+o.face*a.reach,ey=o.y-103;
   electricLine(handX,handY,end,ey,g.t);
  }else if(a.t<a.startup){
   c.strokeStyle='#d3f9ff';c.beginPath();c.arc(handX,handY,3+5*a.t/a.startup,0,Math.PI*2);c.stroke();
  }
 }
 if(p&&g.t<o.paralyzedUntil){
  electricLine(x-14,y-96,x+12,y-49,g.t);text('麻痹',x,y+faceY-12,14,'#bcecff','center');
 }
 if(StageArt.aiming(o)&&top.id!=='hero-cuts'&&a.t<=a.startup){let v=StageArt.nock(o);drawArrow(v.x-g.cam,v.y,v.dir,v.length,v.slope);}
 if(o.command&&Duel.exposed(o))text('隙',x,y+faceY,14,gold,'center');
 c.restore();
 if(p&&(g.t<120||g.p2))text((o.slot||1)+'P ▾',x,y+faceY,13,o.slot===2?'#96e6ff':gold,'center');
 if(!p&&o.hp&&o.hp<o.max){rect(x-21,y+faceY-9,42,4,'#251b19');rect(x-20,y+faceY-8,40*o.hp/o.max,2,'#ff7844');}
}
function prop(g,o){let x=StageArt.project(o.x,g.cam);if(x< -140||x>1100)return;
 if(o.id==='horse'){shadow(x,o.y,94,10);StageArt.paint(c,art,StageArt.mounted(0),x,o.y,o.face||1);
 if(Math.abs(g.p.x-o.x)<75&&!g.p.mount)text(g.p.equipment&&(!g.p.armed||g.p.hp<=g.p.max*K.equipmentRules.unseat)?'伤重难骑':'A · 上马',x,o.y-165,12,gold,'center');return;}
 if(o.id==='torch'){shadow(x,o.y,18,4);rect(x-4,o.y-45,8,45,'#542916');flame(x,o.y-38,34,g.t);if(g.zone===g.last)text('伏火',x,o.y-85,14,gold,'center');return;}
 if(o.hidden){text('✧',x,o.y-4,14,gold);return;}
 if(o.id==='weapon'){
  let index=K.heroes.findIndex(h=>h.id===o.owner),weapon=K.gear[index],r=Poses.frames.armaments[index].crop;
  const w=weapon.length,h=w*r[3]/r[2],remaining=Math.ceil((o.expires-g.t)/60);
  shadow(x,o.y,w*.45,5);c.save();c.translate(x,o.y);c.scale(o.face||1,1);
  c.drawImage(art.armaments,...r,-w/2,-h,w,h);c.restore();
  text(weapon.name+'　'+remaining+' 秒',x,o.y-h-5,13,remaining<=5?'#ff9a66':gold,'center');return;
 }
 let [f,h,r]=StageArt.props[o.id];shadow(x,o.y,r*1.55,Math.max(3,r*.28));sprite('props',f,x,o.y,h);}
function flame(x,y,h,t){
 for(let j=0;j<2;j++){let H=h*(j?.64:1)*(1+.13*Math.sin((t+x)/9)),w=H*.28;c.fillStyle=j?'#ffe99c':'#f26929d5';c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x-w*1.5,y-6,x-w*.3,y-H*.68,x+w,y-H);c.bezierCurveTo(x+w*.2,y-H*.5,x+w*1.4,y-4,x,y);c.fill();}
}
function feather(im){
 const el=document.createElement('canvas');el.width=im.width;el.height=im.height;
 const ctx=el.getContext('2d');ctx.drawImage(im,0,0);
 let fade=ctx.createLinearGradient(0,0,0,50);fade.addColorStop(0,'transparent');fade.addColorStop(1,'black');
 ctx.fillStyle=fade;ctx.globalCompositeOperation='destination-in';ctx.fillRect(0,0,el.width,el.height);return el;
}
function scenery(g,plane,layout){
 let id='scenery-'+plane;
 for(let [side,x,y,w] of layout){let left=StageArt.project(x,g.cam,plane);
 if(left+w< -8||left>968)continue;
 let r=Poses.frames[id][2*K.stages[g.stage].biome+side].crop,h=r[3]/r[2]*w;
 c.drawImage(art[id],...r,left,y-h,w,h);}
}
const middle=[[0,-88,292,315],[1,788,291,375],[0,1540,289,280]];
// Near silhouettes only cross the bottom margin of the playfield.
const near=[[0,-94,496,306],[1,688,499,298],[0,1295,500,328],[1,1990,500,300],[0,2480,493,285]];
function tile(g,id,plane,y,w,h){
 const off=StageArt.project(-12,g.cam,plane);
 for(let i=Math.max(0,Math.floor((-8-off)/w));off+i*w<969;i++){
  let left=Math.round(off+i*w);c.save();c.translate(left+(i%2?w:0),y);c.scale(i%2?-1:1,1);c.drawImage(art[id],0,0,w+1,h);c.restore();
 }
}
// The middle layer follows the village route. The close bank passes below the fighters.
function village(g,plane){
 const middle=[[0,100,284,150],[1,690,286,120],[2,1150,285,195],[1,1670,284,123],[0,2110,281,142]];
 const edge=[[3,135,499,132],[4,824,505,178],[5,1360,511,215],[3,2020,502,150]];
 const layout=plane==='near'?edge:middle, stride=2500;
 const cycle=Math.floor(g.cam*StageArt.rate[plane]/stride);
 for(let j=cycle-1;j<=cycle+1;j++)for(const [i,world,y,w] of layout){
  const x=StageArt.project(world+j*stride,g.cam,plane);
  if(x+w<0||x>960)continue;
  const r=Poses.frames['village-props'][i].crop,h=w*r[3]/r[2];
  c.drawImage(art['village-props'],...r,x,y-h,w,h);
 }
}
// A handscroll is one continuous painted landscape. Travel reveals its local
// viewpoints in order. Only the unmarked earth texture repeats beneath the actors.
function landscape(g,id){
 const im=art[id],strip=id.startsWith('scene-scroll-'),aspect=im.width/im.height;
 const height=strip?Math.max(314,1390/aspect):Math.max(486,1260/aspect),width=height*aspect;
 const progress=Math.max(0,Math.min(1,g.cam/Math.max(1,g.endX)));
 const x=-5-Math.max(0,width-970)*progress;
 c.drawImage(im,x,strip?-3:-6,width,height);
}
function field(g){
 if(K.stages[g.stage].battleScene==='scene-zhuo'){
  landscape(g,'scene-zhuo');
  tile(g,'ground-zhuo','ground',252,1160,236);
  village(g,'mid');return;
 }
 const stage=K.stages[g.stage],scene=stage.battleScene||'scene'+g.stage;
 landscape(g,scene);
 rect(-8,-6,980,492,['rgba(194,161,123,.10)','rgba(145,164,180,.11)','rgba(157,111,88,.10)'][stage.biome]);
 // Architecture is painted into the scroll at its own depth. Overlay only
 // scenery that belongs to this terrain and has a separate ground contact.
 const river=['scene1','scene6','scene7','scene8','scene-scroll-2','scene-scroll-5'].includes(scene);
 const mountain=['scene3','scene11','scene-scroll-9','scene-scroll-11'].includes(scene);
 const decor=river?[4,3]:mountain?[8,0]:['scene2','scene9','scene10'].includes(scene)?[6,7]:[];
 for(let i=0;i<decor.length;i++){
  const x=StageArt.project(620+i*1180,g.cam,'mid'),r=Poses.frames.waymarks[decor[i]].crop;
  const w=[210,260][i],h=w*r[3]/r[2],foot=[280,288][i];
  if(x<970&&x+w>0)c.drawImage(art.waymarks,...r,x,foot-h,w,h);
 }
 tile(g,'ground'+K.stages[g.stage].biome,'ground',254,2220,236);
 rect(-8,-6,980,492,'rgba(32,27,19,.14)');
}
function drawArrow(x,y,dir,len,slope){c.save();c.translate(x,y);c.transform(dir,slope,0,1,0,0);c.drawImage(art['flight-arrow'],0,-4,len,8);c.restore()}
function electricLine(x,y,ex,ey,t){
 c.save();c.lineJoin='bevel';c.beginPath();c.moveTo(x,y);
 for(let i=1;i<8;i++)c.lineTo(x+(ex-x)*i/8,y+(ey-y)*i/8+(reduced?3:8)*Math.sin(i*9+Math.floor(t/3)));
 c.lineTo(ex,ey);c.strokeStyle='#51adff';c.lineWidth=5;c.stroke();c.strokeStyle='#e1faff';c.lineWidth=2;c.stroke();c.restore();
}
function lightning(g,bolt){
 const x=bolt.x-g.cam,y=bolt.y;
 c.save();c.lineWidth=2;
 c.strokeStyle=bolt.blue?'#b1edff':bolt.t>0?'#ffe48c':'#fff4cf';c.fillStyle=bolt.blue?'#73caff40':'#f6c34a42';
 c.beginPath();c.ellipse(x,y,38,19,0,0,Math.PI*2);c.fill();c.stroke();
 if(bolt.t>0){
  const r=38*Math.min(1,bolt.t/(bolt.charge||43));c.beginPath();c.ellipse(x,y,Math.max(2,r),Math.max(1,r*.50),0,0,Math.PI*2);c.stroke();
 }else{
  c.globalAlpha=(13+bolt.t)/13;c.lineJoin='bevel';c.shadowColor=bolt.blue?'#459fff':'#ffb332';c.shadowBlur=8;
  c.beginPath();c.moveTo(x-18,0);c.lineTo(x+7,y*.27);c.lineTo(x-12,y*.44);c.lineTo(x+9,y*.60);c.lineTo(x-6,y*.76);c.lineTo(x,y);
  c.lineWidth=reduced?2:4;c.stroke();
 }c.restore();
}
function banner(title,line,y){
 const w=Math.min(898,Math.max(330,line.length*14+38,title.length*19+22));
 rect(480-w/2,y,w,58,'#211a13eb');rect(480-w/2,y,3,58,gold);
 text(title,480,y+22,18,gold,'center');text(line,480,y+46,14,cream,'center');
}
function draw(g){
 let w=Math.min(1920,Math.max(960,Math.round(canvas.clientWidth*(devicePixelRatio||1)/2)*2));if(canvas.width!==w){canvas.width=w;canvas.height=w/2;}
 c.setTransform(w/960,0,0,w/960,0,0);
 let s=K.stages[g.stage],p=g.p,h=K.heroes[g.hero];c.save();
 if(g.shake>.5&&!reduced)c.translate(Math.sin(g.t*2.2)*g.shake,Math.cos(g.t)*g.shake*.5);
 field(g);
 if(g.fire?.t)for(let j=0;j<28;j++)flame(g.fire.x-g.cam-211+j*16,385+14*Math.sin(j*4),60+29*Math.cos(j*7),g.t);
 for(const e of g.enemies)if(e.storm){
  const x=e.storm.x-g.cam,y=e.storm.y;
  c.save();c.strokeStyle='#c2f1ff';c.fillStyle='#3672bb55';c.lineWidth=3;
  c.beginPath();c.ellipse(x,y,100,49,0,0,Math.PI*2);c.fill();c.stroke();
  text('落雷处',x,y+5,15,'#ebfaff','center');c.restore();
 }
 for(const bolt of g.bolts)lightning(g,bolt);
 for(let r of g.hazards){let x=r.x-g.cam;shadow(x,r.y,34,7);text('!',x,r.y,20);text('◆',x,r.y-Math.max(r.t,0)*8,39,'#625043');}

 for(let o of [...g.items,...g.enemies,...K.party(g)].sort((a,b)=>a.y-b.y))if(o.hp===undefined)prop(g,o);else if(o.hp||o===p||o.dead)actor(g,o);
 for(let q of g.shots){
  let x=q.x-g.cam,y=q.y-q.height;
  if(q.kind==='arrow'){drawArrow(x,y,q.dir,q.length,q.slope);continue;}
  c.save();c.translate(x,y);c.scale(q.dir,1);c.fillStyle='#fff4ce';
  c.beginPath();if(q.kind==='blade'){c.moveTo(-24,1);c.lineTo(2,-2);c.lineTo(-17,4);}
  else {c.moveTo(-14,-22);c.quadraticCurveTo(32,0,-14,22);c.quadraticCurveTo(14,1,-14,-22);}
  c.fill();c.restore();
 }
 for(let f of g.fx){let x=f.x-g.cam,y=f.y;c.globalAlpha=1-f.t/30;
 if(f.kind==='hit'&&f.t<10){for(let i=0;i<10;i++){c.save();c.translate(x,y);c.rotate(i*2.5);rect(f.t*2,0,9+i%4*4,2,i%2?'#ffbd41':'#fff7cc');c.restore();}}
 text(f.label,x,y-21-f.t,18,f.kind==='hurt'?'#ff9374':cream,'center');c.globalAlpha=1;}
 if(s.battleScene==='scene-zhuo')village(g,'near');
 else {let offset=Math.floor(g.cam*1.32/3200);for(let j=offset;j<=offset+1;j++)scenery(g,'near',near.map(([i,x,y,w])=>[i,x+j*3200,y,w]));}
 c.restore();let grad=c.createLinearGradient(0,0,0,115);grad.addColorStop(0,'#100f0eeb');grad.addColorStop(1,'#120e0b00');rect(0,0,960,115,grad);
 text(h.name,24,34,23);text('1P   /   '+h.en,85,31,12,gold);text(p.hp+' / '+p.max,248,33,11,cream,'right');
 rect(24,44,226,11,'#b59d71');rect(25,45,224,9,'#332822');rect(26,46,222*p.hp/p.max,7,'#d54d33');
 rect(24,61,140,5,'#3c3430');rect(24,61,140*(p.classic?1:p.qi/100),5,gold);text(p.classic?h.signature:p.qi>=50?'绝技就绪':'蓄气',175,67,10,gold);
 text('CHAPTER   '+String(s.number).padStart(2,'0')+'    /    '+s.name,480,29,14,gold,'center');text(s.zones[g.zone]+'   ·   '+(g.zone+1)+' / '+s.zones.length,480,54,18,cream,'center');
 if(g.p2){
  const two=g.p2,who=K.heroes[two.hero],blue='#8fdcf6';
  text('2P　'+who.name,652,32,20,blue);text(two.hp+' / '+two.max,870,32,12,cream,'right');
  rect(652,44,218,11,'#879ca4');rect(653,45,216,9,'#213038');rect(654,46,214*two.hp/two.max,7,'#3fadd2');
  rect(652,61,139,5,'#283339');rect(652,61,139*two.qi/100,5,blue);
  text(two.hp?(two.armed?K.gear[two.hero].name:'徒手'):'阵亡',870,70,12,blue,'right');
  text('合计 '+String(g.score).padStart(7,'0'),480,74,12,gold,'center');
 }else{text('S C O R E',855,27,10,gold,'right');text(String(g.score).padStart(7,'0'),855,53,24,cream,'right');}
 if(p.story){let extra=p.id==='ma'?'　马势 '+Math.round(p.drive||0):p.id==='huang'&&p.drawTicks>=26?'　满弓':'';text((p.armed?K.gear[g.hero].name:'徒手')+'　余命 '+g.reserves+'　气 '+Math.floor(p.qi)+extra,24,83,12,gold);}
 let bosses=g.enemies.filter(e=>e.command&&e.hp);
 bosses.forEach((boss,i)=>{let y=(g.p2?80:67)+25*i;
  if(Number.isInteger(boss.portrait)&&art['officer-faces']){
   const j=boss.thunder&&boss.phase===3?13:boss.portrait;
   rect(331,y-2,33,33,'#d4a330');
   c.drawImage(art['officer-faces'],j%4*128,Math.floor(j/4)*192,128,128,332,y-1,31,31);
  }
  rect(365,y,230,22,'#181512da');text((boss.title||Route.names[boss.id])+' · '+(boss.phase===3?'叁':boss.phase===2?'贰':'壹'),373,y+15,12);rect(436,y+8,149*boss.hp/boss.max,6,'#e35b38');});
 if(g.combo>=2){text(g.combo,26,127,38);text('连 击',29,148,13,gold);}
 if(!g.locked&&g.state==='fight'){rect(800,122,135,36,'#181712db');text('继续行军  →',816,146,18,gold);}
 if(g.moment&&g.moment.until>g.t){banner(g.moment.title,g.moment.line,107);}
 else if(s.scene&&g.zone===0&&g.t<180){
  c.globalAlpha=Math.min(1,(180-g.t)/24);banner(s.date+'　·　'+s.name,s.intro,107);c.globalAlpha=1;
 }else if(s.scene&&g.notice>30){const msg=bosses.length?(bosses[0].convoy?'魏延 · 粮队就在关后！':(bosses[0].title||s.chief)+'　「'+(bosses[0].escape?'解缆！诸军向乌林。':s.line)+'」'):g.relief?'敌方增援从两侧接近':g.zone===0?s.place+'　·　'+s.zones[0]:g.zone===2?s.events[0]:g.zone===g.last-1?s.events[1]:s.zones[g.zone]+'　·　前队接敌';
  c.globalAlpha=Math.min(1,(g.notice-30)/20);const w=Math.min(850,msg.length*16+48);rect(480-w/2,107,w,31,'#181710df');text(msg,480,128,15,cream,'center');c.globalAlpha=1;
 }else if(!s.scene&&g.notice>30){c.globalAlpha=Math.min(1,(g.notice-30)/18);rect(393,119,174,35,'#241912db');text(bosses.length?'主将 · '+bosses.map(b=>b.title||Route.names[b.id]).join(' / '):g.relief?'援军 · 夹击':'第 '+'一二三四五六七八九'[g.zone]+' 阵  /  迎敌',480,143,17,cream,'center');c.globalAlpha=1;}
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
return {load,draw};
})();
