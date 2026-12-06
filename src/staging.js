// Single coordinate contract for gameplay and visual review. All units are game pixels.
const StageArt=(()=>{
const data=typeof module!=='undefined'?require('./poses'):Poses;
Object.assign(data.frames,typeof module!=='undefined'?require('./chronicle-poses'):ChroniclePoses);
Object.assign(data.frames,typeof module!=='undefined'?require('./unarmed-poses'):UnarmedPoses);
const cast=[
 ['guan','关羽','武将','偃月刀'],['zhao','赵云','武将','长枪'],['zhang','张飞','武将','蛇矛'],
 ['guard','刀兵','敌兵','长刀'],['archer','弓手','敌兵','弓'],['elite','精兵','敌兵','重刀'],
 ['boss','吕布','主将','长戟'],['warden','许褚','主将','重锤'],['admiral','曹操','主将','剑'],
 ['horse','栗色战马','坐骑','空鞍'],['rider','关羽骑战','骑乘','偃月刀']
];
const heroIds=['guan','zhao','zhang','huang','wei','ma'];
const foot=(id,classic)=>classic&&heroIds.slice(0,3).includes(id)?id+'-foot':id;
const bare=id=>['guan','zhang'].includes(id)?id+'-foot':id+'-bare';
const seat=id=>id==='guan'?'rider':id+'-seat',seated=id=>id==='rider'||id.endsWith('-seat');
const skills=['断铠击','飞翔剑','粉碎拳','斩断弓','斩马蹴','踏沙回锋'];
cast.splice(3,0,['huang','黄忠','武将','弓'],['wei','魏延','武将','刀'],['ma','马超','武将','骑枪']);
cast.push(['ritualist','张角','主将','天公法杖'],['ritualist-seat','张角骑战','骑乘','天公法杖']);
cast.push(['yuan','夏侯渊','主将','刀'],['xun','刘循','主将','长枪'],['xun-seat','刘循骑战','骑乘','长枪']);
cast.push(...[['li','李典'],['dun','夏侯惇'],['ren','曹仁'],['dao','淳于导'],['jie','夏侯杰'],['yan','晏明'],['liao','张辽'],['huangxu','徐晃']].map(([id,n])=>[id,n,'主将','步战']));
for(let [i,id] of heroIds.entries()){
 let n=cast[i][1];if(i<3)cast.push([id+'-foot',n+'步战','九关',i===1?'剑':'拳']);
 cast.push([id+'-sig',n+'招式','名技',skills[i]]);
}
for(let id of [...heroIds.slice(1),'dun','huangxu'])cast.push([seat(id),cast.find(x=>x[0]===id)[1]+'骑战','骑乘','战马']);
cast.push(['levy','郡兵','敌兵','矛'],['retainer','盾卫','敌兵','盾'],['chun','曹纯','前锋','虎豹骑'],['en','夏侯恩','前锋','佩剑'],['pin','文聘','前锋','江夏守将'],['chun-seat','曹纯骑战','骑乘','虎豹骑']);
for(const id of ['zhao','huang','wei','ma'])cast.push([bare(id),cast.find(r=>r[0]===id)[1]+'徒手','失械','拳脚']);
const labels=['待机','迈步','过步','换步','蓄势','挥击','收势','追击','腾空','受击','倒地','胜势'];
const extras=['举刀','斜挥','归势','落地','擒拿','投摔'];
const horseNames=['驻立','左触地','收腿','右触地','蹬地','腾跃','半扬蹄','扬蹄'];
const riderNames=['驻马','行进','蓄势','骑击','收势','扬蹄'];
function name(id,i){
 if(id==='ritualist')return ['持杖','迈步','过步','换步','聚雷','引雷','收式','引雷','腾空','受击','倒地','整阵'][i];
 if(id==='ritualist-seat')return ['驻马','行进','聚雷','引雷','收式','勒马'][i];
 return (id==='horse'?horseNames:seated(id)?riderNames:id.endsWith('-sig')?['起手','发力','出击','随势','收势','归位']:id==='guan-detail'?extras:labels)[i]}
function part(id,i,x=0,y=0){let m=data.frames[id][i],r=m.crop;
 return {id,i,x:x-m.origin[0],y:y-m.origin[1],w:r[2]/data.density,h:r[3]/data.density};}
const officerSeats=new Set(['boss','warden','admiral','li','ren','dao','jie','yan','liao','pin','yuan'].map(seat));
const sheet=id=>id==='command-cuts'||officerSeats.has(id)?'command-seats':id;
const officerLook=id=>({levy:'li',retainer:'ren',elite:'jie'})[id]||id;
function mounted(h,f=null,dx=0,dy=0,id="rider"){
 let m=data.frames.horse[h],parts=[part('horse',h)];
 if(f!==null)parts.push(part(id,f,m.seat[0]+dx,m.seat[1]+dy));
 return parts;
}
const aiming=o=>!!o.attack&&(o.id==='archer'&&o.attack.bow||o.id==='huang'&&o.attack.missile)&&o.attack.t>=o.attack.startup-5&&o.attack.t<=o.attack.startup+6&&!o.stun&&o.hp;
// Each painted grip includes its own wrist, cuff and forearm.
const spearRows=new Map([[1,0],[2,1],[4,2],[7,3],[9,4]]);
const hasOfficerForm=portrait=>spearRows.has(portrait);
const motions={
 quake: [[4,7,6],[2,3,4]], brace:[[0,5,0],[0,3,0]],
 press: [[6,5,1],[4,3,1]],twincut:[[4,5,6],[2,3,4]],
 leap:[[6,8,4],[4,5,2]],flank:[[1,7,3],[1,3,4]]
};
function officerPose(o,a,stage,riding,level=a.aim?.level){
 if(o.portrait===11&&['press','brace','lunge','flank'].includes(a.mode)){
  return ['command-cuts',(riding?14:12)+(stage===1?1:0)];
 }
 if(riding&&[0,10].includes(o.portrait)&&a.mode&&a.mode!=='call'){
  const start=o.portrait===0?0:6;
  const recovery=a.t-a.startup-a.active;
  const pose=stage===0?(a.t<a.startup*.25?0:1):stage===1?(level?5:2):!level&&recovery<a.recovery*.33?3:4;
  return ['command-cuts',start+pose];
 }
 const row=spearRows.get(o.portrait);
 if(row!==undefined&&a.mode!=='call'){
  const phase=stage===1?1:0;
  return ['officer-forms',4*row+(riding?2:0)+phase];
 }
 if(!Number.isInteger(o.portrait)||o.portrait===12||!motions[a.mode])return null;
 let i=motions[a.mode][riding?1:0][stage];
 if(stage===1&&a.mode==='twincut'&&a.t>=a.startup+10)i=riding?2:7;
 if(stage===1&&a.mode==='leap'&&a.t>=a.startup+a.active-5)i=riding?3:5;
 return [riding?seat(o.look||o.id):(o.look||o.id),i];
}
// A strike and its contact line rotate about the same belt joint. The saddle and
// seated legs stay in the horse's coordinate system throughout a return strike.
const cutStart={ma:0,guan:6,zhang:12,huang:18,zhao:21,wei:24};
function heroCut(o,stage,level,back){
 const start=cutStart[o.id];
 if(start==null||!data.frames['hero-cuts']?.[start])return null;
 const reverseStart={zhao:27,wei:29,huang:31}[o.id];
 if(back&&reverseStart!=null)return ['hero-cuts',reverseStart+(level?1:0)];
 if(level&&!back)return null;
 const i=back?(stage===0?3:level?5:4):stage;
 return ['hero-cuts',start+i];
}
function mountedAim(o,a,target,back=false){
 const [id,i]=heroCut(o,1,!!target?.mount,back)||officerPose(o,a,1,true,!!target?.mount)||[seat(o.look||o.id),3],m=data.frames[id][i],pivot=[m.belt[0],m.belt[1]+9];
 const tip=m.contact||m.spearEnds?.reduce((best,p)=>p[0]>best[0]?p:best)||[m.front,m.nock?.[1]??m.belt[1]-16];
 const seatY=data.frames.horse[0].seat[1];
 const reverse=back?-1:1,dx=Math.abs((target?.x??o.x+140)-o.x);
 if(id==='hero-cuts'){
  const line=[m.grip,tip].map(([x,y])=>[x*reverse,seatY+y]);
  return {back,dir:o.face*reverse,reach:Math.max(...line.map(p=>p[0])),level:!!target?.mount,line,pitch:0};
 }
 const enemyY=target?.mount?seatY-42:-99;
 const desired=(target?.y??o.y)-o.y+enemyY-seatY-pivot[1];
 const armX=Math.max(25,tip[0]-pivot[0]),armY=tip[1]-pivot[1];
 let pitch=0;
 if(!target?.mount&&id!=='command-cuts'){
  if(a.missile)pitch=Math.atan2(desired-(m.nock?.[1]??pivot[1])+pivot[1],Math.max(100,dx));
  else pitch=Math.atan2(desired,Math.max(32,Math.min(armX,dx)))-Math.atan2(armY,armX);
  pitch=Math.min(a.missile?.60:1.13,Math.max(.12,pitch));
 }
 const facing={pivot,turn:reverse,pitch};
 const tipAt=rotated(...tip,facing),hand=m.grip||[pivot[0]+10,pivot[1]-15],handAt=rotated(...hand,facing);
 const line=[handAt,tipAt].map(([x,y])=>[x*reverse,seatY+y]);
 return {back,pitch,dir:o.face*reverse,reach:Math.max(...line.map(p=>p[0])),level:!!target?.mount,line};
}
function joint(m,a){
 const pivot=[m.belt[0],m.belt[1]+9];
 let t=a.t,finish=a.startup+a.active;
 let blend=t<a.startup?Math.min(1,(t+1)/Math.max(1,a.startup-1)):t>finish?Math.max(0,1-(t-finish)/Math.max(1,a.recovery-1)):1;
 blend=blend*blend*(3-2*blend);
 const angle=Math.PI*blend,profile=Math.cos(angle);
 // At a quarter turn we see the depth of the ribcage instead of a zero-width torso.
 const turn=a.aim.back?Math.sign(profile||1)*Math.hypot(profile,.56*Math.sin(angle)):1;
 return {pivot,turn,pitch:a.aim.pitch*blend};
}
function rotated(x,y,j){
 if(!j)return [x,y];
 const [px,py]=j.pivot,c=Math.cos(j.pitch),s=Math.sin(j.pitch);
 return [px+j.turn*((x-px)*c-(y-py)*s),py+(x-px)*s+(y-py)*c];
}
function nock(o){
 let top=plan(o).at(-1),m=data.frames[top.id][top.i];
 let [x,y]=rotated(...m.nock,top.joint);
 return {x:o.x+o.face*(top.x+m.origin[0]+x),y:o.y-o.z+top.y+m.origin[1]+y,length:o.id==='archer'?113:o.mount?91:82,slope:m.slope??(top.joint?Math.tan(top.joint.pitch):o.id==='archer'?.045:o.mount?0:.14),dir:o.attack?.aim?.dir||o.face};
}
function plan(o,win=false){
 let a=o.attack,wind=a&&a.t<=a.startup,active=a&&!wind&&a.t<=a.startup+a.active;
 let step=Math.floor((o.stride||0)/23);
 const stage=a&&(a.t<a.startup?0:a.t<a.startup+a.active?1:2);
 if(o.thunder&&o.phase===3){
  const pose=o.storm?(o.arc&&o.storm.diving?3:2):a?.mode==='palm'?1:a?2:0;
  return [part('ascended',pose)];
 }
 if(o.mount&&o.hp){
  let rear=a?.type==='rear',h=rear?(wind?6:active?7:a.t<=a.startup+a.active+7?6:0):o.walk?[1,2,4,3,2,5][step%6]:0;
  let rider=aiming(o)?3:rear?5:a?(a.t<a.startup?2:a.t<a.startup+a.active?3:4):o.walk?1:0;
  const list=mounted(h,rider,((o.boardX||0)*(o.face||1))*(o.board||0)/10,(o.board||0)*3,seat(o.look||o.id));
  if(a?.mode&&!o.stun){
   const pose=officerPose(o,a,stage,true);
   if(pose)list[1]=part(...pose,...data.frames.horse[h].seat);
  }
  if(a?.aim){
   const cut=heroCut(o,stage,a.aim.level,a.aim.back);
   if(cut)list[1]=part(...cut,...data.frames.horse[h].seat);
   else if(list[1].id!=='command-cuts')list[1].joint=joint(data.frames[list[1].id][list[1].i],a);
  }
  return list;
 }
 if(a?.mode&&o.hp&&!win&&!o.stun){
  const pose=officerPose(o,a,stage,false);if(pose)return [part(...pose)];
 }
 if(a?.type==='signature'&&o.equipment&&o.armed&&['guan','zhang','zhao'].includes(o.id)&&!o.stun&&o.hp&&!win){
  const lift=active?a.lift*Math.sin(Math.PI*(a.t-a.startup)/(a.active+1)):0;
  const strike=o.id==='guan'||a.t<=a.startup+a.active*.5?5:7;
  return [part(o.id,wind?4:active?strike:6,0,-lift)];
 }
 if(a?.type==='signature'&&(!o.equipment||o.armed)&&!o.stun&&o.hp&&!win){
  let z=active?a.lift*Math.sin(Math.PI*(a.t-a.startup)/(a.active+1)):0;
  return [part(o.id+'-sig',wind?(a.t<=a.startup*.64?0:1):active?(a.t<=a.startup+a.active*.63?2:3):(a.t<=a.startup+a.active+a.recovery*.53?4:5),0,-z)];
 }
 let id=o.equipment&&!o.armed?bare(o.id):foot(o.look||o.id,o.classic),i=o.walk?[1,2,3,2][step%4]:0;
 if(o.z)i=8;
 if(a)i=wind?4:active?(a.chain===1||a.charge||(id==="wei"&&a.type==="rush")?7:5):6;
 if(aiming(o))i=5;
 if(o.stun)i=o.down&&o.stun>8?10:9;
 if(!o.hp)i=10;if(win)i=11;
 if(id==='guan'&&o.hp&&!win&&!o.stun){
  let detail=a?.type==='throw'?(wind?4:5):!a&&o.land?3:wind&&a.t>2&&a.chain!==1?0:active&&a.type==='special'&&a.t<=a.startup+3?1:a&&!wind&&!active&&a.t>a.startup+a.active+5?2:null;
  if(detail!=null)return [part('guan-detail',detail)];
 }
 return [part(id,i)];
}
// Cut the painted rider into overlapping fabric panels once per source pose.
// Each live frame only positions the cached panels. No canvas readback is
// required, including when WebKit loads the game from an offline directory.
const riderMeshes=new WeakMap();
function riderMesh(source,portrait,p,m,draw){
 let frames=riderMeshes.get(source);
 if(!frames){frames=new Map();riderMeshes.set(source,frames);}
 const reverse=(p.joint.turn??1)!==1;
 const key=p.id+'|'+p.i+'|'+portrait+'|'+reverse;
 if(frames.has(key))return frames.get(key);
 const [px,py]=p.joint.pivot,ox=m.origin[0]+px,oy=m.origin[1]+py;
 const left=-ox,right=left+p.w,top=-oy,bottom=top+p.h;
 const ends=m.spearEnds?.map(([x,y])=>[x-px,y-py]);
 const xs=new Set([left,right]);
 const add=x=>{if(x>left&&x<right)xs.add(x);};
 (reverse?[-50,-29,-13,0,15,32,54,74]:[-35,0,35]).forEach(add);
 if(ends)for(const [x] of ends)for(const delta of (reverse?[-8,0,8]:[-6,6]))add(x+delta);
 const levels=reverse?[0,1/3,2/3,1]:[0,.5,1],lastRow=levels.length-1;
 const vertices=[];
 const columns=Array.from(xs).sort((a,b)=>a-b).map(x=>{
  let waist=-5+Math.max(0,Math.abs(x)-27)*.30;
  if(ends){
   const [[ax,ay],[bx,by]]=ends,span=bx-ax;
   if(x>=Math.min(ax,bx)-5&&x<=Math.max(ax,bx)+5){
    const f=Math.min(1,Math.max(0,(x-ax)/(span||1)));
    waist=Math.max(waist,(Math.abs(span)<8?Math.max(ay,by):ay+(by-ay)*f)+5);
   }
  }
  return levels.map(t=>{
   const q={x,y:waist+t*43,weight:1-t*t*(3-2*t),u:0,v:0};vertices.push(q);return q;
  });
 });
 const panels=[],d=data.density;
 function panel(kind,points,shape=points){
  const x=Math.max(left,Math.floor(Math.min(...shape.map(q=>q.x)))-1);
  const y=Math.max(top,Math.floor(Math.min(...shape.map(q=>q.y)))-1);
  const w=Math.min(right,Math.ceil(Math.max(...shape.map(q=>q.x)))+1)-x;
  const h=Math.min(bottom,Math.ceil(Math.max(...shape.map(q=>q.y)))+1)-y;
  if(w<=0||h<=0)return;
  panels.push({kind,points,shape,x,y,w,h,sw:Math.ceil(w*d),sh:Math.ceil(h*d)});
 }
 function rigid(upper){
  const j=upper?0:lastRow,edge=upper?top:Math.max(bottom,...columns.map(col=>col[j].y))+1;
  const path=[{x:left,y:edge},...columns.map(col=>({x:col[j].x,y:col[j].y+(upper?.65:-.65)})),{x:right,y:edge}];
  panel(upper?'upper':'lower',path);
 }
 function triangle(a,b,c){
  const points=[a,b,c],edge=(u,v)=>Math.hypot(u.x-v.x,u.y-v.y);
  const wa=edge(b,c),wb=edge(a,c),wc=edge(a,b),perimeter=wa+wb+wc;
  const mx=(a.x*wa+b.x*wb+c.x*wc)/perimeter,my=(a.y*wa+b.y*wb+c.y*wc)/perimeter;
  const twiceArea=Math.abs((b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x));
  // Offset each edge a pixel even on long, narrow panels by using the incenter.
  const expand=Math.min(.35,perimeter*.95/twiceArea);
  panel('belt',points,points.map(q=>({x:q.x+(q.x-mx)*expand,y:q.y+(q.y-my)*expand})));
 }
 rigid(false);
 for(let j=lastRow-1;j>=0;j--)for(let i=1;i<columns.length;i++){
  const l=columns[i-1],r=columns[i];triangle(l[j],r[j],r[j+1]);triangle(l[j],r[j+1],l[j+1]);
 }
 rigid(true);
 const atlas=document.createElement('canvas');
 atlas.width=Math.max(512,...panels.map(cell=>cell.sw+2));let tx=1,ty=1,row=0;
 for(const cell of panels.slice().sort((a,b)=>b.sh-a.sh)){
  if(tx+cell.sw>=atlas.width){tx=1;ty+=row+2;row=0;}
  cell.tx=tx;cell.ty=ty;tx+=cell.sw+2;row=Math.max(row,cell.sh);
 }
 atlas.height=ty+row+1;
 const c=atlas.getContext('2d');
 for(const cell of panels){
  const dx=cell.sw/cell.w,dy=cell.sh/cell.h;
  c.save();c.setTransform(dx,0,0,dy,cell.tx-cell.x*dx,cell.ty-cell.y*dy);
  c.beginPath();for(const [i,q] of cell.shape.entries()){
   if(i)c.lineTo(q.x,q.y);else c.moveTo(q.x,q.y);
  }
  c.closePath();c.clip();c.translate(-p.x-ox,-p.y-oy);draw(c);c.restore();
 }
 const mesh={atlas,vertices,panels};frames.set(key,mesh);return mesh;
}
function positionBelt(mesh,turn,pitch){
 for(const q of mesh.vertices){
  const angle=pitch*q.weight,cs=Math.cos(angle),sn=Math.sin(angle);
  q.u=(1+(turn-1)*q.weight)*(q.x*cs-q.y*sn);q.v=q.x*sn+q.y*cs;
 }
}
function drawPanel(c,atlas,cell){
 c.drawImage(atlas,cell.tx,cell.ty,cell.sw,cell.sh,cell.x,cell.y,cell.w,cell.h);
}
function drawBelt(c,mesh){
 for(const cell of mesh.panels){
  if(cell.kind!=='belt')continue;
  const [a,b,d]=cell.points,bx=b.x-a.x,by=b.y-a.y,dx=d.x-a.x,dy=d.y-a.y,det=bx*dy-dx*by;
  const bu=b.u-a.u,bv=b.v-a.v,du=d.u-a.u,dv=d.v-a.v;
  const A=(bu*dy-du*by)/det,B=(bv*dy-dv*by)/det,C=(du*bx-bu*dx)/det,D=(dv*bx-bv*dx)/det;
  c.save();c.transform(A,B,C,D,a.u-A*a.x-C*a.y,a.v-B*a.x-D*a.y);
  drawPanel(c,mesh.atlas,cell);c.restore();
 }
}
// Prepare the three player strike poses before the first input on a new mount.
function warmRider(art,id){
 const name=seat(id),source=art[name];if(!source)return;
 for(const i of [2,3,4]){
  const p=part(name,i),m=data.frames[name][i];p.joint={pivot:[m.belt[0],m.belt[1]+9]};
  riderMesh(source,-1,p,m,c=>c.drawImage(source,...m.crop,p.x,p.y,p.w,p.h));
 }
}
function bendRider(c,p,m,draw,source,portrait){
 const {pivot,turn,pitch}=p.joint,mesh=riderMesh(source,portrait,p,m,draw);
 c.save();c.translate(p.x+m.origin[0]+pivot[0],p.y+m.origin[1]+pivot[1]);
 drawPanel(c,mesh.atlas,mesh.panels[0]);
 positionBelt(mesh,turn,pitch);drawBelt(c,mesh);
 c.scale(turn,1);c.rotate(pitch);drawPanel(c,mesh.atlas,mesh.panels.at(-1));
 c.restore();
}
function paint(c,art,list,x,y,face=1,portrait=-1){
 c.save();c.translate(x,y);c.scale(face,1);
 const rider=list[1],frame=rider&&data.frames[rider.id][rider.i],leg=frame?.farLeg;
 if(leg&&list[0].id==='horse'){
  const [dx,dy]=leg.offset,r=leg.crop;
  c.drawImage(art[rider.id],...r,rider.x+frame.origin[0]+dx,rider.y+frame.origin[1]+dy,r[2]/data.density,r[3]/data.density);
 }
 for(const p of list){
  const m=data.frames[p.id][p.i],im=art[p.id]||art[sheet(p.id)];
  const draw=(ctx=c)=>{
   ctx.drawImage(im,...m.crop,p.x,p.y,p.w,p.h);
   if(p.id==='ascended'||p.id.startsWith('ritualist')||p.id==='officer-forms'||p.id==='command-cuts'||p.id==='xun'||p.id==='xun-seat'||portrait<0||!Number.isInteger(portrait)||!m.face||!art['officer-faces'])return;
   // The painted face sits within the original coif or helmet. Its local axes
   // follow the pose (including a fallen body) and the rider's waist transform.
   const h=m.head,lean=Math.atan2(m.face[0]-m.belt[0],m.belt[1]-m.face[1]);
   const tilt=p.i===10&&p.id!=='officer-forms'?lean:lean*.38;
   ctx.save();ctx.translate(p.x+m.origin[0]+m.face[0],p.y+m.origin[1]+m.face[1]);
   ctx.rotate(tilt);
   ctx.drawImage(art['officer-faces'],portrait%4*128,Math.floor(portrait/4)*192+128,64,64,-h*.25,-h*.46,h*.69,h*.87);
   ctx.restore();
  };
  if(p.id==='huang'||p.id.startsWith('huang-'))c.filter='contrast(1.4) brightness(1.1)';
  if(!p.joint||p.joint.pitch===0&&p.joint.turn===1){draw();continue;}
  bendRider(c,p,m,draw,im,portrait);
 }
 c.restore();
}
function reach(id,thrust=false){let i=id.endsWith('-sig')?2:seated(id)?3:thrust?7:5;return Math.round(data.frames[id][i].front);}
const rate={far:.15,mid:.49,ground:1,near:1.32};
function project(x,cam,plane='ground'){return x-cam*rate[plane]}
const props={cache:[0,51,23],crate:[0,51,23],bun:[1,22,13],coin:[2,19,9],drum:[4,68,22],tally:[5,23,16]};
return {warmRider,hasOfficerForm,body:id=>data.frames[id]?.[0],sheet,officerLook,mountedAim,nock,aiming,bare,foot,seat,seated,cast,name,part,plan,mounted,paint,reach,rate,project,props};
})();
if(typeof module!=='undefined')module.exports=StageArt;
