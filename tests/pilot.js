// Input-only deterministic test player. No writes to game state.
function pilot(g){
 let p=g.p,es=g.enemies.filter(e=>e.hp).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y));
 if(!es.length)return {x:1};
 let e=es[0],dx=e.x-p.x,dy=e.y-p.y,near=Math.abs(dx)<84&&Math.abs(dy)<23;
 if(g.stage>=3||g.hero>=3){
   let dist=Math.abs(dx),inLane=Math.abs(dy)<20,far=p.mount&&(!p.equipment||g.hero===0||g.hero===3)||g.hero===3&&(!p.equipment||p.armed),range=p.equipment&&!p.armed?48:far?440:g.hero===4?127:g.hero===1?82:100;
   return {x:dist>range*(g.hero===4?.90:.62)||Math.sign(dx)!==p.face?Math.sign(dx):0,y:Math.abs(dy)>4?Math.sign(dy):0,
    sigPress:inLane&&dist<range&&g.t%5===0&&(!p.mount&&g.hero!==3&&g.hero!==4&&g.hero!==1||p.mount||dist<42),
    a:inLane&&dist<range&&g.t%(g.hero===4?4:8)===0,
    s:inLane&&dist<62&&es.some(e=>e.attack&&e.attack.t>=e.attack.startup-4)&&(p.classic?p.hp>16:p.qi>=50)};
 }
 return {x:(Math.abs(dx)>66||Math.sign(dx)!==p.face)?Math.sign(dx):0,y:Math.abs(dy)>5?Math.sign(dy):0,sigPress:p.classic&&near&&g.t%27===0,a:near&&g.t%8===0,s:near&&p.qi>=50&&(!p.classic||p.hp>45&&es.length>1)&&(e.big||es.length>1)&&g.t%9===0};
}
if(typeof module!=='undefined')module.exports=pilot;
