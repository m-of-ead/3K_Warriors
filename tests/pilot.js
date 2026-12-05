// Input-only deterministic test player. No writes to game state.
function pilot(g){
 let p=g.p,es=g.enemies.filter(e=>e.hp).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y));
 if(!es.length)return {x:1};
 let e=es[0],dx=e.x-p.x,dy=e.y-p.y,near=Math.abs(dx)<84&&Math.abs(dy)<23;
 return {x:(Math.abs(dx)>66||Math.sign(dx)!==p.face)?Math.sign(dx):0,y:Math.abs(dy)>5?Math.sign(dy):0,a:near&&g.t%8===0,s:near&&p.qi>=50&&(e.big||es.length>1)&&g.t%9===0};
}
if(typeof module!=='undefined')module.exports=pilot;
