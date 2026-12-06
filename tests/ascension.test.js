const test=require('node:test'),assert=require('node:assert/strict');
const K=require('../src/engine'),C=require('../src/chronicle'),A=require('../src/staging');
function hidden(coop=false){
 const g=K.create(0,C.first,0,coop?{secondHero:2}:{});
 g.zone=g.last-1;g.enemies=[];g.locked=false;K.party(g).forEach(p=>p.x=g.endX+300);K.tick(g);g.cam=g.endX;
 const captain=g.enemies.find(e=>e.command);g.enemies=[captain];g.items=[];captain.stun=500;
 hit(g,captain,2000);for(let i=0;i<54;i++)K.tick(g);
 const e=g.enemies.find(e=>e.thunder);
 g.enemies=[e];g.bolts=[];Object.assign(e,{max:500,hp:500,x:g.p.x+95,y:g.p.y,stun:0,cd:120});
 return {g,e};
}
function hit(g,e,damage){
 g.freeze=0;g.shots.push({x:e.x-12,dir:1,y:e.y,ttl:2,damage,friendly:true});K.tick(g);
}
function ascend(g,e){hit(g,e,400);assert.equal(e.phase,3);}
function wait(g,n){for(let j=0;j<n;j++)K.tick(g);}
test('strict thresholds, living partner check, one full heal, no kill award at transition',()=>{
 const {g,e}=hidden(true);g.p.hp=g.p.max*.6;g.p2.hp=0;e.hp=150;K.tick(g);assert.notEqual(e.phase,3);
 g.p2.hp=g.p2.max;K.tick(g);assert.notEqual(e.phase,3);
 g.p2.hp=0;hit(g,e,1);assert.notEqual(e.phase,3);
 g.p2.hp=g.p2.max;wait(g,g.freeze+1);assert.equal(e.phase,3);assert.equal(e.hp,e.max);
 hit(g,e,160);assert.equal(e.hp,340);assert.ok(!g.secretWon);
 const other=hidden();hit(other.g,other.e,2000);assert.equal(other.e.hp,other.e.max);assert.equal(other.e.phase,3);
});
test('three independently dodgeable sky strikes resolve together after half the phase-two windup',()=>{
 const {g,e}=hidden(true);ascend(g,e);g.freeze=0;
 Object.assign(e,{x:g.p.x+260,cd:0});g.p2.x=g.p.x+106;g.p2.y=g.p.y-47;
 K.tick(g);assert.equal(e.attack.mode,'thunder');assert.equal(e.attack.startup,20);assert.equal(e.attack.recovery,16);
 const marks=g.bolts.slice();assert.equal(marks.length,3);assert.equal(new Set(marks.map(b=>b.x+','+b.y)).size,3);
 assert.ok(marks.every(b=>b.t===19&&b.charge===20));
 g.p.inv=0;g.p2.inv=0;g.p2.y=437;wait(g,19);assert.ok(marks.every(b=>b.t===0));assert.equal(g.p.hp,g.p.max-26);assert.equal(g.p2.hp,g.p2.max);
});
test('a palm hit in either facing locks only that player until exactly tick 60',()=>{
 for(const dir of [-1,1]){
  const {g,e}=hidden(true);ascend(g,e);
  Object.assign(e,{cd:0,x:g.p.x-dir*72,y:g.p.y});g.p2.x=e.x-dir*105;g.p2.y=e.y;
  g.p.inv=g.p2.inv=g.freeze=0;K.tick(g);assert.equal(e.attack.mode,'palm');assert.equal(A.plan(e)[0].id,'ascended');
  const hp=g.p.hp;wait(g,10);
  assert.equal(g.p.hp,hp-12);assert.equal(g.p.paralyzedUntil,g.t+60);assert.equal(g.p2.hp,g.p2.max);
  e.cd=999;e.attack=null;g.p.push=0;const x=g.p.x;
  for(let i=0;i<59;i++)K.tick(g,{x:1,a:i%2===0,b:i%5===0});
  assert.equal(g.p.x,x);assert.equal(g.p.attack,null);assert.equal(g.p.z,0);
  K.tick(g,{x:1});assert.ok(g.p.x>x);
 }
});
test('palm direction, distance, lane, jump and protection are evaluated on contact',()=>{
 for(const place of ['behind','far','side','jump','invulnerable']){
  const {g,e}=hidden();ascend(g,e);Object.assign(e,{x:g.p.x-79,y:g.p.y,cd:0});g.freeze=0;K.tick(g);
  assert.equal(e.attack.mode,'palm');
  g.p.inv=0;
  if(place==='behind')g.p.x=e.x-30;
  if(place==='far')g.p.x=e.x+150;
  if(place==='side')g.p.y=e.y+32;
  if(place==='jump'){g.p.z=65;g.p.vz=4;}
  if(place==='invulnerable')g.p.inv=40;
  wait(g,15);assert.equal(g.p.hp,g.p.max);assert.ok(!g.p.paralyzedUntil);
 }
});
test('below ten percent the final storm flies 300 ticks, marks one fixed landing and never repeats',()=>{
 const {g,e}=hidden(true);ascend(g,e);
 e.hp=50;K.tick(g);assert.ok(!e.storm);
 hit(g,e,2000);const stamp=e.storm.start,mark={x:e.storm.x,y:e.storm.y};
 assert.ok(e.hp>0);assert.equal(e.ultimateUsed,true);
 g.p.x=mark.x;g.p.y=mark.y;g.p2.x=mark.x+185;g.p2.y=mark.y;
 g.p.inv=g.p2.inv=999;wait(g,130);assert.ok(e.arc>100);assert.equal(g.bolts.length,7);
 hit(g,e,9000);assert.equal(e.hp,1);assert.equal(e.storm.x,mark.x);
 while(g.t<stamp+299)K.tick(g);
 assert.ok(e.storm.diving);g.p.inv=g.p2.inv=0;K.tick(g);
 assert.equal(g.t,stamp+300);assert.equal(e.storm,null);assert.equal(e.x,mark.x);
 assert.equal(g.p.hp,g.p.max-55);assert.equal(g.p2.hp,g.p2.max);
 hit(g,e,100);assert.equal(e.hp,0);assert.equal(g.secretWon,true);assert.equal(g.bolts.length,0);
});
