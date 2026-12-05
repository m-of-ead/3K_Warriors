// Single coordinate contract for gameplay and visual review. All units are game pixels.
const StageArt=(()=>{
const data=typeof module!=='undefined'?require('./poses'):Poses;
const cast=[
 ['guan','关羽','武将','偃月刀'],['zhao','赵云','武将','长枪'],['zhang','张飞','武将','蛇矛'],
 ['guard','刀兵','敌兵','长刀'],['archer','弓手','敌兵','弓'],['elite','精兵','敌兵','重刀'],
 ['boss','吕布','主将','长戟'],['warden','许褚','主将','重锤'],['admiral','曹操','主将','剑'],
 ['horse','栗色战马','坐骑','空鞍'],['rider','关羽骑战','骑乘','偃月刀']
];
const labels=['待机','迈步','过步','换步','蓄势','挥击','收势','追击','腾空','受击','倒地','胜势'];
const extras=['举刀','斜挥','归势','落地','擒拿','投摔'];
const horseNames=['驻立','左触地','收腿','右触地','蹬地','腾跃','半扬蹄','扬蹄'];
const riderNames=['驻马','行进','蓄势','骑击','收势','扬蹄'];
function name(id,i){return (id==='horse'?horseNames:id==='rider'?riderNames:id==='guan-detail'?extras:labels)[i]}
function part(id,i,x=0,y=0){let m=data.frames[id][i],r=m.crop;
 return {id,i,x:x-m.origin[0],y:y-m.origin[1],w:r[2]/data.density,h:r[3]/data.density};}
function mounted(h,f=null,dx=0,dy=0){
 let m=data.frames.horse[h],parts=[part('horse',h)];
 if(f!==null)parts.push(part('rider',f,m.seat[0]+dx,m.seat[1]+dy));
 return parts;
}
function plan(o,win=false){
 let a=o.attack,wind=a&&a.t<=a.startup,active=a&&!wind&&a.t<=a.startup+a.active;
 let step=Math.floor((o.stride||0)/23);
 if(o.mount&&o.hp){
  let rear=a?.type==='rear',h=rear?(wind?6:active?7:a.t<=a.startup+a.active+7?6:0):o.walk?[1,2,4,3,2,5][step%6]:0;
  let rider=rear?5:a?(wind?2:active?3:4):o.walk?1:0;
  return mounted(h,rider,((o.boardX||0)*(o.face||1))*(o.board||0)/10,(o.board||0)*3);
 }
 let id=o.id,i=o.walk?[1,2,3,2][step%4]:0;
 if(o.z)i=8;
 if(a)i=wind?4:active?(a.chain===1||a.charge?7:5):6;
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
 for(let p of list)c.drawImage(art[p.id],...data.frames[p.id][p.i].crop,p.x,p.y,p.w,p.h);
 c.restore();
}
function reach(id,thrust=false){let i=id==='rider'?3:thrust?7:5;return Math.round(data.frames[id][i].front);}
const rate={far:.15,mid:.49,ground:1,near:1.32};
function project(x,cam,plane='ground'){return x-cam*rate[plane]}
const props={crate:[0,51,23],bun:[1,22,13],coin:[2,19,9],drum:[4,68,22],tally:[5,23,16]};
return {cast,name,part,plan,mounted,paint,reach,rate,project,props};
})();
if(typeof module!=='undefined')module.exports=StageArt;
