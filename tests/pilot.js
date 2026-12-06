// Input-only deterministic test player. No writes to game state.
function pilot(g){
 let p=g.p,es=g.enemies.filter(e=>e.hp).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y));
 if(!es.length)return {x:1};
 // The aerial boss is untouchable. Leave the marked landing area and sidestep
 // the visible lightning circles until he returns to the ground.
 const storm=es.find(e=>e.storm)?.storm;
 if(storm){
  const safeX=storm.x<g.cam+480?g.cam+780:g.cam+180;
  const nearest=g.bolts.filter(b=>b.t>0&&Math.abs(b.x-p.x)<70&&Math.abs(b.y-p.y)<28).sort((a,b)=>a.t-b.t)[0];
  const safeY=nearest?(nearest.y>365?304:433):(storm.y>365?304:433);
  return {x:Math.abs(safeX-p.x)>10?Math.sign(safeX-p.x):0,y:Math.abs(safeY-p.y)>4?Math.sign(safeY-p.y):0};
 }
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
