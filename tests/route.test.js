const test=require('node:test'),A=require('node:assert/strict'),K=require('../src/engine'),S=require('../src/staging'),P=require('../src/poses').frames;
function sandbox(h=0,s=5){let g=K.create(h,s),e=g.enemies[0];g.enemies=[e];g.items=g.items.filter(item=>item.id==="torch");Object.assign(e,{x:240,y:375,stun:500,hp:400});return g}
for(let h=0;h<5;h++){
 let id=K.heroes[h].id;
 test(id+' down up attack, unique atlas and end of recovery',()=>{
  let g=sandbox(h),phases=new Set();K.tick(g,{y:1});K.tick(g,{y:-1});K.tick(g,{a:true});A.equal(g.p.attack.type,'signature');
  for(let i=0;i<120&&g.p.attack;i++){let [v]=S.plan(g.p);A.equal(v.id,id+'-sig');phases.add(v.i);K.tick(g)}
  A.equal(phases.size,6);A.ok(!g.p.attack);A.ok(g.enemies[0].hp<400);
 });
 test(id+' body references through signature and riding',()=>{
  let r=P[S.foot(id,true)][0];
  for(let k of [id+'-sig',S.seat(id)])for(let v of P[k])for(let t of ['head','trunk'])A.ok(Math.abs(v[t]/r[t]-1)<=.10,[k,t,v[t],r[t]].join(' '));
  let g=K.create(h,3);const rider=S.plan(g.p)[1];A.equal(P[rider.id][rider.i].owner,id);K.tick(g,{x:-1});K.tick(g,{x:1,a:true});A.equal(g.p.attack.type,'wave');
 });
}
test('signature command expiry and hitstop buffer',()=>{let g=sandbox();K.tick(g,{y:1});for(let i=0;i<19;i++)K.tick(g);K.tick(g,{y:-1,a:true});A.equal(g.p.attack.type,'normal');g=sandbox();g.freeze=3;K.tick(g,{y:1});K.tick(g,{y:-1,a:true});K.tick(g);K.tick(g);A.equal(g.p.attack.type,'signature')});
test('archer releases one independent projectile, travels, misses adjacent lane',()=>{
 for(let dy of [0,40]){let g=sandbox(3);g.enemies[0].x=550;g.enemies[0].y+=dy;K.tick(g,{a:true});for(let i=0;i<12;i++)K.tick(g);A.equal(g.shots.length,1);A.equal(g.enemies[0].hp,400);for(let i=0;i<70;i++)K.tick(g);A.equal(g.enemies[0].hp,dy?400:377);}
});
test('torch requires final encounter, triggers once',()=>{let g=sandbox();Object.assign(g.p,{x:g.endX+130,y:400});K.tick(g);A.ok(!g.fire);g.zone=g.last;g.p.x=g.endX+130;g.enemies[0].x=g.endX+320;K.tick(g);A.equal(g.enemies[0].hp,352);A.ok(!g.items.some(i=>i.id==='torch'))});
test('chief order including bridge pair and final pursuit',()=>A.deepEqual(K.stages.slice(3,12).map(s=>s.chiefs),[['li'],['dun'],['warden'],['ren'],['dao'],['jie','yan'],['liao'],['huangxu'],['boss','admiral']]));
test('continue preserves encounter',()=>{let g=K.create(2,10);while(g.state==='fight'&&g.t<4000)K.tick(g);A.equal(g.state,'lost');let enemies=g.enemies;K.resume(g);A.equal(g.enemies,enemies);A.equal(g.p.hp,g.p.max);A.equal(g.state,'fight')});
