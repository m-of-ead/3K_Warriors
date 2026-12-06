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
cast.push(['yuan','夏侯渊','主将','刀']);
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
function name(id,i){return (id==='horse'?horseNames:seated(id)?riderNames:id.endsWith('-sig')?['起手','发力','出击','随势','收势','归位']:id==='guan-detail'?extras:labels)[i]}
function part(id,i,x=0,y=0){let m=data.frames[id][i],r=m.crop;
 return {id,i,x:x-m.origin[0],y:y-m.origin[1],w:r[2]/data.density,h:r[3]/data.density};}
function mounted(h,f=null,dx=0,dy=0,id="rider"){
 let m=data.frames.horse[h],parts=[part('horse',h)];
 if(f!==null)parts.push(part(id,f,m.seat[0]+dx,m.seat[1]+dy));
 return parts;
}
const aiming=o=>!!o.attack&&(o.id==='archer'&&o.attack.bow||o.id==='huang'&&o.attack.missile)&&o.attack.t>=o.attack.startup-5&&o.attack.t<=o.attack.startup+6&&!o.stun&&o.hp;
function nock(o){
 let top=plan(o).at(-1),m=data.frames[top.id][top.i];
 let [x,y]=m.nock;
 return {x:o.x+o.face*(top.x+m.origin[0]+x),y:o.y-o.z+top.y+m.origin[1]+y,length:o.id==='archer'?113:o.mount?91:82,slope:o.id==='archer'?.045:o.mount?0:.14};
}
function plan(o,win=false){
 let a=o.attack,wind=a&&a.t<=a.startup,active=a&&!wind&&a.t<=a.startup+a.active;
 let step=Math.floor((o.stride||0)/23);
 if(o.mount&&o.hp){
  let rear=a?.type==='rear',h=rear?(wind?6:active?7:a.t<=a.startup+a.active+7?6:0):o.walk?[1,2,4,3,2,5][step%6]:0;
  let rider=aiming(o)?3:rear?5:a?(wind?2:active?3:4):o.walk?1:0;
  return mounted(h,rider,((o.boardX||0)*(o.face||1))*(o.board||0)/10,(o.board||0)*3,seat(o.id));
 }
 if(a?.type==='signature'&&(!o.equipment||o.armed)&&!o.stun&&o.hp&&!win){
  let z=active?a.lift*Math.sin(Math.PI*(a.t-a.startup)/(a.active+1)):0;
  return [part(o.id+'-sig',wind?(a.t<=a.startup*.64?0:1):active?(a.t<=a.startup+a.active*.63?2:3):(a.t<=a.startup+a.active+a.recovery*.53?4:5),0,-z)];
 }
 let id=o.equipment&&!o.armed?bare(o.id):foot(o.id,o.classic),i=o.walk?[1,2,3,2][step%4]:0;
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
function paint(c,art,list,x,y,face=1){
 c.save();c.translate(x,y);c.scale(face,1);
 const rider=list[1],frame=rider&&data.frames[rider.id][rider.i],leg=frame?.farLeg;
 if(leg&&list[0].id==='horse'){
  const [dx,dy]=leg.offset,r=leg.crop;
  c.drawImage(art[rider.id],...r,rider.x+frame.origin[0]+dx,rider.y+frame.origin[1]+dy,r[2]/data.density,r[3]/data.density);
 }
 for(let p of list){if(p.id==='huang'||p.id.startsWith('huang-'))c.filter='contrast(1.4) brightness(1.1)';c.drawImage(art[p.id],...data.frames[p.id][p.i].crop,p.x,p.y,p.w,p.h);}
 c.restore();
}
function reach(id,thrust=false){let i=id.endsWith('-sig')?2:seated(id)?3:thrust?7:5;return Math.round(data.frames[id][i].front);}
const rate={far:.15,mid:.49,ground:1,near:1.32};
function project(x,cam,plane='ground'){return x-cam*rate[plane]}
const props={cache:[0,51,23],crate:[0,51,23],bun:[1,22,13],coin:[2,19,9],drum:[4,68,22],tally:[5,23,16]};
return {nock,aiming,bare,foot,seat,seated,cast,name,part,plan,mounted,paint,reach,rate,project,props};
})();
if(typeof module!=='undefined')module.exports=StageArt;
