const Paint=(()=>{
const art={},cream='#fff1ce',gold='#f1c479',canvas=document.querySelector('canvas'),c=canvas.getContext('2d',{alpha:false});
async function load(hero,stage){
 let names=[K.heroes[hero].id,'scene'+stage,'guard','archer',K.stages[stage].boss,'props'];if(!hero)names.push('mounted','mountedmotion','guanmotion');
 await Promise.all(names.map(id=>art[id]?Promise.resolve():new Promise((ok,no)=>{let im=new Image();im.onload=()=>{art[id]=im;ok()};im.onerror=()=>no(Error(id));im.src='assets/'+id+'.webp'})));
 for(let id in art)if(!names.includes(id))delete art[id];
}
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function text(str,x,y,size=14,color=cream,align='left'){c.font='bold '+size+'px "Songti SC",Georgia,serif';c.fillStyle=color;c.textAlign=align;c.shadowColor='#160e08';c.shadowBlur=3;c.fillText(str,x,y);c.shadowBlur=0}
function sprite(id,f,x,y,h,face=1,offset=0){let r=rects[id][f],w=h*r[2]/r[3];c.save();c.translate(Math.round(x),Math.round(y));c.scale(face,1);c.drawImage(art[id],...r,-w*(.5-offset),-h,w,h);c.restore()}
function actor(g,o){
 let p=g.p===o,x=o.x-g.cam,y=o.y-o.z;let a=o.attack,active=a&&a.t>a.startup&&a.t<=a.startup+a.active;
 let step=Math.floor((o.stride||0)/17)%4,frame=o.walk?[1,2,3,2][step]:0;
 if(o.z)frame=8;
 if(a)frame=active?(a.chain===1||a.charge?7:5):a.t<=a.startup?4:6;
 if(o.stun)frame=o.down&&o.stun>8?10:9;
 if(!o.hp)frame=10;if(p&&g.state==='won')frame=11;
 c.save();c.fillStyle='#24181068';c.beginPath();c.ellipse(x,o.y,36,7,0,0,Math.PI*2);c.fill();
 if(!p&&a&&a.t<=a.startup){c.strokeStyle='#f34824';c.lineWidth=3;c.beginPath();c.ellipse(x,o.y,36,7,0,0,Math.PI*2);c.stroke();text('!',x,y-(o.big?195:157),24,'#ffdf7c','center');}
 if(p){c.strokeStyle='#ffe5a17d';c.lineWidth=1.5;c.beginPath();c.ellipse(x,o.y,35,7,0,0,Math.PI*2);c.stroke();}
 if(p&&o.inv&&Math.floor(g.t/5)%2)c.globalAlpha=.95;
 if(!p&&!o.hp)c.globalAlpha=o.dead/32;
 let h=(p?171:o.big?191:o.id==='elite'?156:145)*[1,.94,.98,.94,.94,.79,.7,.77,.89,.8,.34,1.02][frame];
 if(o.mount&&o.hp&&a){let rear=a.type==='rear',start=a.t<=a.startup;
 let f=rear?(start?0:active?1:2):(start?3:active?4:5);
 h=[170,178,164,193,165,160][f];sprite('mountedmotion',f,x,y-(rear&&active?13:0),h,o.face,.04);
 }else if(!o.mount&&o.id==='guan'&&o.hp&&(a?.type==='throw'||(a&&a.t<=3)||(a&&a.t>=a.startup+a.active+6)||(!a&&o.land)|| (a&&a.t===a.startup))){
 let f=a?.type==='throw'?(a.t<a.startup?4:5):!a?3:a.t<=3?0:a.t===a.startup?1:2;
 sprite('guanmotion',f,x,y,f===3?111:151,o.face);
 }else if(o.mount&&o.hp){h=205;sprite('mounted',a?(active?4:3):o.walk?(step%2?2:5):1,x,y,h,o.face,active?.13:0)}
 else sprite(o.id==='elite'?'guard':o.id,frame,x,y,h,o.face,active?.09:0);
 c.restore();
 if(p&&g.t<120)text('1P ▾',x,y-h-10,13,gold,'center');
 if(!p&&o.hp&&o.hp<o.max){rect(x-21,y-h-9,42,4,'#251b19');rect(x-20,y-h-8,40*o.hp/o.max,2,'#ff7844');}
 if(active&&p){c.save();c.translate(x,y-65);c.scale(o.face,1);let r=a.reach;
 c.fillStyle=a.type==='special'?'#ffe17dd4':'#fff3c3ae';c.beginPath();c.moveTo(12,-45);c.quadraticCurveTo(r+62,-8,r-20,27);c.quadraticCurveTo(r+38,-6,12,-45);c.fill();c.restore();}
}
function prop(g,o){let x=o.x-g.cam;if(x< -100||x>1060)return;
 if(o.id==='horse'){sprite('mounted',0,x,o.y,112);if(Math.abs(g.p.x-o.x)<90)text('A · 上马',x,o.y-122,12,gold,'center');return;}
 let f={crate:0,bun:1,coin:2,drum:4,tally:5}[o.id];sprite('props',f,x,o.y,[44,22,19,0,63,22][f]);}
function draw(g){
 let w=Math.min(1920,Math.max(960,Math.round(canvas.clientWidth*(devicePixelRatio||1)/2)*2));if(canvas.width!==w){canvas.width=w;canvas.height=w/2;}
 c.setTransform(w/960,0,0,w/960,0,0);
 let s=K.stages[g.stage],p=g.p,h=K.heroes[g.hero];c.save();
 if(g.shake>.5&&!reduced)c.translate(Math.sin(g.t*2.2)*g.shake,Math.cos(g.t)*g.shake*.5);
 c.drawImage(art['scene'+g.stage],-5-g.cam*.15,-6,1165,492);
 rect(0,0,960,480,"rgba(36,30,23,.24)");
 for(let v of [55,1010,1690])sprite('props',3,v-g.cam*.68,293,99);
 for(let o of [p,...g.enemies,...g.items].sort((a,b)=>a.y-b.y))if(o.hp===undefined)prop(g,o);else if(o.hp||o===p||o.dead)actor(g,o);
 for(let q of g.shots)text(q.dir>0?'➞':'⟵',q.x-g.cam,q.y-54,26);
 for(let f of g.fx){let x=f.x-g.cam,y=f.y;c.globalAlpha=1-f.t/30;
 if(f.kind==='hit'&&f.t<10){for(let i=0;i<10;i++){c.save();c.translate(x,y);c.rotate(i*2.5);rect(f.t*2,0,9+i%4*4,2,i%2?'#ffbd41':'#fff7cc');c.restore();}}
 text(f.label,x,y-21-f.t,18,f.kind==='hurt'?'#ff9374':cream,'center');c.globalAlpha=1;}
 if(!reduced)for(let i=0;i<20;i++)rect((i*213+g.t*.7)%970,(i*89-g.t*.28%300+300)%300,2.4,1.3,g.stage===1?'#c8eded88':'#ffdf8488');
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
