const Paint=(()=>{
const art={},cream='#fff1ce',gold='#f1c479',canvas=document.querySelector('#screen canvas'),c=canvas.getContext('2d',{alpha:false});
async function load(hero,stage){
 let names=[K.heroes[hero].id,'scene'+stage,'ground'+stage,'scenery-mid','scenery-near','elite','guard','archer',K.stages[stage].boss,'props'];if(!hero)names.push('horse','rider','guan-detail');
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
 let p=g.p===o,x=StageArt.project(o.x,g.cam),y=o.y-o.z,a=o.attack;
 let parts=StageArt.plan(o,p&&g.state==='won');
 let top=parts.at(-1),meta=Poses.frames[top.id][top.i];
 let faceY=top.y+meta.origin[1]+(meta.face?.[1]||0)-21;
 c.save();
 if(!p&&!o.hp)c.globalAlpha=o.dead/32;
 shadow(x,o.y,o.mount?94:55,o.mount?10:8);
 if(!p&&a&&a.t<=a.startup){c.strokeStyle='#f34824';c.lineWidth=3;c.beginPath();c.ellipse(x,o.y,34,6,0,0,Math.PI*2);c.stroke();text('!',x,y+faceY,22,'#ffdf7c','center');}
 if(p){c.strokeStyle='#ffe5a17d';c.lineWidth=1.5;c.beginPath();c.ellipse(x,o.y,33,6,0,0,Math.PI*2);c.stroke();}
 if(p&&o.inv&&Math.floor(g.t/5)%2)c.globalAlpha=.94;
 StageArt.paint(c,art,parts,x,y,o.face);
 c.restore();
 if(p&&g.t<120)text('1P ▾',x,y+faceY,13,gold,'center');
 if(!p&&o.hp&&o.hp<o.max){rect(x-21,y+faceY-9,42,4,'#251b19');rect(x-20,y+faceY-8,40*o.hp/o.max,2,'#ff7844');}
}
function prop(g,o){let x=StageArt.project(o.x,g.cam);if(x< -140||x>1100)return;
 if(o.id==='horse'){shadow(x,o.y,94,10);StageArt.paint(c,art,StageArt.mounted(0),x,o.y,o.face||1);
 if(Math.abs(g.p.x-o.x)<75&&!g.p.mount)text('A · 上马',x,o.y-165,12,gold,'center');return;}
 let [f,h,r]=StageArt.props[o.id];shadow(x,o.y,r*1.55,Math.max(3,r*.28));sprite('props',f,x,o.y,h);}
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
 let r=Poses.frames[id][2*g.stage+side].crop,h=r[3]/r[2]*w;
 c.drawImage(art[id],...r,left,y-h,w,h);}
}
const middle=[[0,-88,292,315],[1,788,291,375],[0,1540,289,280]];
// Near silhouettes only cross the bottom margin of the playfield.
const near=[[0,-94,496,306],[1,688,499,298],[0,1295,500,328],[1,1990,500,300],[0,2480,493,285]];
function field(g){
 c.drawImage(art['scene'+g.stage],StageArt.project(-6,g.cam,'far'),-6,1165,492);
 rect(-8,-6,980,492,['rgba(194,161,123,.18)','rgba(145,164,180,.19)','rgba(157,111,88,.15)'][g.stage]);
 scenery(g,'mid',middle);
 // A single uninterrupted 2220px road, moving exactly with all grounded objects.
 c.drawImage(art['ground'+g.stage],StageArt.project(-12,g.cam),254,2220,236);
 rect(-8,-6,980,492,'rgba(32,27,19,.14)');
}
function draw(g){
 let w=Math.min(1920,Math.max(960,Math.round(canvas.clientWidth*(devicePixelRatio||1)/2)*2));if(canvas.width!==w){canvas.width=w;canvas.height=w/2;}
 c.setTransform(w/960,0,0,w/960,0,0);
 let s=K.stages[g.stage],p=g.p,h=K.heroes[g.hero];c.save();
 if(g.shake>.5&&!reduced)c.translate(Math.sin(g.t*2.2)*g.shake,Math.cos(g.t)*g.shake*.5);
 field(g);
 for(let o of [...g.items,...g.enemies,p].sort((a,b)=>a.y-b.y))if(o.hp===undefined)prop(g,o);else if(o.hp||o===p||o.dead)actor(g,o);
 for(let q of g.shots)text(q.dir>0?'➞':'⟵',q.x-g.cam,q.y-54,26);
 for(let f of g.fx){let x=f.x-g.cam,y=f.y;c.globalAlpha=1-f.t/30;
 if(f.kind==='hit'&&f.t<10){for(let i=0;i<10;i++){c.save();c.translate(x,y);c.rotate(i*2.5);rect(f.t*2,0,9+i%4*4,2,i%2?'#ffbd41':'#fff7cc');c.restore();}}
 text(f.label,x,y-21-f.t,18,f.kind==='hurt'?'#ff9374':cream,'center');c.globalAlpha=1;}
 scenery(g,'near',near);
 c.restore();let grad=c.createLinearGradient(0,0,0,115);grad.addColorStop(0,'#100f0eeb');grad.addColorStop(1,'#120e0b00');rect(0,0,960,115,grad);
 text(h.name,24,34,23);text('1P   /   '+h.en,85,31,12,gold);text(p.hp+' / '+p.max,248,33,11,cream,'right');
 rect(24,44,226,11,'#b59d71');rect(25,45,224,9,'#332822');rect(26,46,222*p.hp/p.max,7,'#d54d33');
 rect(24,61,140,5,'#3c3430');rect(24,61,140*p.qi/100,5,gold);text(p.qi>=50?'绝技就绪':'蓄气',175,67,10,gold);
 text('CHAPTER   0'+(g.stage+1)+'    /    '+s.name,480,29,14,gold,'center');text(s.zones[g.zone]+'   ·   '+(g.zone+1)+' / 3',480,54,18,cream,'center');
 text('S C O R E',855,27,10,gold,'right');text(String(g.score).padStart(7,'0'),855,53,24,cream,'right');
 let boss=g.enemies.find(e=>e.big&&e.hp);if(boss){rect(365,70,230,22,'#181512da');text(s.chief+' · '+(boss.phase===2?'贰':'壹'),373,85,12);rect(436,78,149*boss.hp/boss.max,6,'#e35b38');}
 if(g.combo>=2){text(g.combo,26,127,38);text('连 击',29,148,13,gold);}
 if(!g.locked&&g.state==='fight'){rect(800,122,135,36,'#181712db');text('继续行军  →',816,146,18,gold);}
 if(g.notice>30){c.globalAlpha=Math.min(1,(g.notice-30)/18);rect(393,119,174,35,'#241912db');text(g.zone===2?'主将 · '+s.chief:g.relief?'援军 · 夹击':'第 '+['一','二'][g.zone]+' 阵  /  迎敌',480,143,17,cream,'center');c.globalAlpha=1;}
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
return {load,draw};
})();
