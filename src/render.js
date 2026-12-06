const Paint=(()=>{
const art={},cream='#fff1ce',gold='#f1c479',canvas=document.querySelector('#screen canvas'),c=canvas.getContext('2d',{alpha:false});
async function load(hero,stage,equipment=!!K.stages[stage].scene){
 const id=K.heroes[hero].id,s=K.stages[stage];
 let names=[StageArt.foot(id,stage>=3&&!equipment),id+'-sig',StageArt.seat(id),'horse',s.battleScene||'scene'+stage,s.battleScene==='scene-zhuo'?'ground-zhuo':'ground'+s.biome,'scenery-mid','scenery-near','elite','guard','archer','levy','retainer','flight-arrow','waymarks',...s.extras,...s.chiefs,'props'];
 if(s.battleScene==='scene-zhuo')names.push('village-props');
 if(equipment)names.push('armaments',StageArt.bare(id));
 if(!hero&&(stage<3||equipment))names.push('guan-detail');
 for(let id of [...s.chiefs,...s.extras])if(['dun','huangxu','chun'].includes(id))names.push(StageArt.seat(id));
 await Promise.all(names.map(id=>art[id]?Promise.resolve():new Promise((ok,no)=>{let im=new Image();im.onload=()=>{art[id]=id.startsWith("ground")?feather(im):im;ok()};im.onerror=()=>no(Error(id));im.src='assets/'+id+'.webp'})));
 for(let id in art)if(!names.includes(id))delete art[id];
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
 let p=g.p===o,x=StageArt.project(o.x,g.cam),y=o.y-o.z-(o.arc||0),a=o.attack;
 let parts=StageArt.plan(o,p&&g.state==='won');
 let top=parts.at(-1),meta=Poses.frames[top.id][top.i];
 let faceY=top.y+meta.origin[1]+(meta.face?.[1]||0)-21;
 c.save();
 if(!p&&!o.hp)c.globalAlpha=o.dead/32;
 shadow(x,o.y,o.mount?94:55,o.mount?10:8);
 if(!p&&a&&a.t<=a.startup){c.strokeStyle='#f34824';c.lineWidth=3;c.beginPath();c.ellipse(x,o.y,34,6,0,0,Math.PI*2);c.stroke();text(a.label||'!',x,y+faceY,17,'#ffdf7c','center');}
 if(o.command&&a&&a.t<=a.startup){
  let w=a.reach+a.active*a.step,back=a.all?a.reach:0;
  c.save();c.translate(x,o.y);c.scale(o.face,1);c.fillStyle='#ff3e191f';
  c.beginPath();c.moveTo(-back,-a.lane);c.lineTo(w,a.track*a.active-a.lane);c.lineTo(w,a.track*a.active+a.lane);c.lineTo(-back,a.lane);c.closePath();c.fill();
  rect(0,-1,w*(a.t/a.startup),2,'#ffb558cc');c.restore();
 }
 if(p){c.strokeStyle='#ffe5a17d';c.lineWidth=1.5;c.beginPath();c.ellipse(x,o.y,33,6,0,0,Math.PI*2);c.stroke();}
 if(p&&o.inv&&Math.floor(g.t/5)%2)c.globalAlpha=.94;
 StageArt.paint(c,art,parts,x,y,o.face);
 if(StageArt.aiming(o)&&a.t<=a.startup){let v=StageArt.nock(o);drawArrow(v.x-g.cam,v.y,o.face,v.length,v.slope);}
 if(o.command&&Duel.exposed(o))text('隙',x,y+faceY,14,gold,'center');
 c.restore();
 if(p&&g.t<120)text('1P ▾',x,y+faceY,13,gold,'center');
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
function field(g){
 if(K.stages[g.stage].battleScene==='scene-zhuo'){
  tile(g,'scene-zhuo','far',-6,1080,486);
  tile(g,'ground-zhuo','ground',252,1160,236);
  village(g,'mid');return;
 }
 tile(g,K.stages[g.stage].battleScene||'scene'+g.stage,'far',-6,1165,492);
 rect(-8,-6,980,492,['rgba(194,161,123,.18)','rgba(145,164,180,.19)','rgba(157,111,88,.15)'][K.stages[g.stage].biome]);
 scenery(g,'mid',[3,7,11].includes(g.stage)?[[1,970,295,230]]:middle);
 const ids=K.stages[g.stage].marks||[[0,1,0],[3,5,4],[6,7,3],[0,4,0],[1,4,1],[2,1,2],[3,5,3],[4,0,4],[5,3,5],[6,3,6],[7,6,7],[8,4,8]][g.stage];
 for(let i=0;i<3;i++){
  let x=StageArt.project(1040+i*760,g.cam,'mid'),r=Poses.frames.waymarks[ids[i]].crop,w=385,h=w*r[3]/r[2];
  if(x>970||x+w<0)continue;c.save();c.globalAlpha=.9;c.drawImage(art.waymarks,...r,x,292-h,w,h);c.restore();
 }
 tile(g,'ground'+K.stages[g.stage].biome,'ground',254,2220,236);
 rect(-8,-6,980,492,'rgba(32,27,19,.14)');
}
function drawArrow(x,y,dir,len,slope){c.save();c.translate(x,y);c.transform(dir,slope,0,1,0,0);c.drawImage(art['flight-arrow'],0,-4,len,8);c.restore()}
function draw(g){
 let w=Math.min(1920,Math.max(960,Math.round(canvas.clientWidth*(devicePixelRatio||1)/2)*2));if(canvas.width!==w){canvas.width=w;canvas.height=w/2;}
 c.setTransform(w/960,0,0,w/960,0,0);
 let s=K.stages[g.stage],p=g.p,h=K.heroes[g.hero];c.save();
 if(g.shake>.5&&!reduced)c.translate(Math.sin(g.t*2.2)*g.shake,Math.cos(g.t)*g.shake*.5);
 field(g);
 if(g.fire?.t)for(let j=0;j<28;j++)flame(g.fire.x-g.cam-211+j*16,385+14*Math.sin(j*4),60+29*Math.cos(j*7),g.t);
 for(let r of g.hazards){let x=r.x-g.cam;shadow(x,r.y,34,7);text('!',x,r.y,20);text('◆',x,r.y-Math.max(r.t,0)*8,39,'#625043');}

 for(let o of [...g.items,...g.enemies,p].sort((a,b)=>a.y-b.y))if(o.hp===undefined)prop(g,o);else if(o.hp||o===p||o.dead)actor(g,o);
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
 text('S C O R E',855,27,10,gold,'right');text(String(g.score).padStart(7,'0'),855,53,24,cream,'right');
 if(p.story){let extra=p.id==='ma'?'　马势 '+Math.round(p.drive||0):p.id==='huang'&&p.drawTicks>=26?'　满弓':'';text((p.armed?K.gear[g.hero].name:'徒手')+'　余命 '+g.reserves+'　气 '+Math.floor(p.qi)+extra,24,83,12,gold);}
 let bosses=g.enemies.filter(e=>e.command&&e.hp);
 bosses.forEach((boss,i)=>{let y=70+23*i;rect(365,y,230,22,'#181512da');text((boss.title||Route.names[boss.id])+' · '+(boss.phase===2?'贰':'壹'),373,y+15,12);rect(436,y+8,149*boss.hp/boss.max,6,'#e35b38');});
 if(g.combo>=2){text(g.combo,26,127,38);text('连 击',29,148,13,gold);}
 if(!g.locked&&g.state==='fight'){rect(800,122,135,36,'#181712db');text('继续行军  →',816,146,18,gold);}
 if(s.scene&&g.notice>30){const msg=bosses.length?(bosses[0].convoy?'魏延 · 粮队就在关后！':s.chief+'　「'+s.line+'」'):g.relief?'敌方增援从两侧接近':g.zone===0?s.place+'　·　'+s.zones[0]:g.zone===2?s.events[0]:g.zone===g.last-1?s.events[1]:s.zones[g.zone]+'　·　前队接敌';
  c.globalAlpha=Math.min(1,(g.notice-30)/20);const w=Math.min(850,msg.length*16+48);rect(480-w/2,107,w,31,'#181710df');text(msg,480,128,15,cream,'center');c.globalAlpha=1;
 }else if(!s.scene&&g.notice>30){c.globalAlpha=Math.min(1,(g.notice-30)/18);rect(393,119,174,35,'#241912db');text(bosses.length?'主将 · '+bosses.map(b=>b.title||Route.names[b.id]).join(' / '):g.relief?'援军 · 夹击':'第 '+'一二三四五六七八九'[g.zone]+' 阵  /  迎敌',480,143,17,cream,'center');c.globalAlpha=1;}
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
return {load,draw};
})();
