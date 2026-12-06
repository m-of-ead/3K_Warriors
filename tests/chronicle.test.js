const test=require('node:test'),assert=require('node:assert/strict');
const K=require('../src/engine'),S=require('../src/staging'),C=require('../src/chronicle'),F=require('../src/poses').frames;
function fixture(hero){
 const g=K.create(hero,C.first);g.items=[];g.enemies.length=1;
 Object.assign(g.enemies[0],{x:870,y:310,stun:20000,hp:1000,max:1000});
 return g;
}
function hit(g,damage){
 const p=g.p;p.inv=0;g.freeze=0;
 g.shots.push({x:p.x-8,dir:1,y:p.y,ttl:5,damage});K.tick(g);
}
function wait(g,t){for(let i=0;i<t;i++)K.tick(g);}
for(const [i,h] of K.heroes.entries())test(h.name+' mounted → armed foot → empty hands → recover own weapon',()=>{
 const g=fixture(i),p=g.p;assert.equal(p.hp,p.max);assert.ok(p.mount&&p.armed);const rider=S.plan(p).at(-1);assert.equal(F[rider.id][rider.i].owner,h.id);
 const first=Math.floor(p.max*.7);hit(g,p.max-first-1);assert.ok(p.mount&&p.armed);
 hit(g,1);assert.equal(p.mount,0);assert.ok(p.armed);assert.equal(S.plan(p)[0].id,h.id);
 const final=Math.floor(p.max*.25);hit(g,p.hp-final-1);assert.ok(p.armed);hit(g,1);
 const item=g.items.find(a=>a.id==='weapon');assert.equal(item.owner,h.id);assert.equal(item.expires-g.t,1800);assert.equal(p.armed,false);
 assert.equal(S.plan(p)[0].id,S.bare(h.id));
 wait(g,80);K.tick(g,{sigPress:true});assert.equal(p.attack.missile,false);assert.equal(S.plan(p)[0].id,S.bare(h.id));wait(g,80);
 assert.equal(p.armed,false);for(let n=0;n<100&&!p.armed;n++)K.tick(g,{x:Math.sign(item.x-p.x),y:Math.sign(item.y-p.y)});
 assert.ok(p.armed);assert.equal(g.items.filter(a=>a.id==='weapon').length,0);assert.equal(p.mount,0);
 hit(g,1);assert.equal(g.items.filter(a=>a.id==='weapon').length,1);
 hit(g,999);K.resume(g);assert.equal(p.hp,p.max);assert.ok(p.mount&&p.armed);assert.equal(g.items.filter(a=>a.id==='weapon').length,0);
});
test('ground weapon survives until exactly 30 active simulation seconds including hitstop',()=>{
 const g=fixture(1);hit(g,g.p.hp-15);const end=g.items.find(i=>i.id==='weapon').expires;
 g.freeze=1800;while(g.t<end-1)K.tick(g);assert.ok(g.items.some(a=>a.id==='weapon'));
 K.tick(g);assert.ok(!g.items.some(a=>a.id==='weapon'));assert.equal(g.p.armed,false);
});
test('campaign frontier, optional convoy, historical availability and free mode',()=>{
 let p=C.profile(null);assert.deepEqual(C.available(p,0),['guan','zhang']);assert.deepEqual(C.available(p,0,true),[]);
 assert.equal(C.settle(p,1,5000,'zhao'),p);assert.deepEqual(C.available(p,12),[]);
 for(let i=0;i<11;i++){const id=C.available(p,i)[0],q=C.settle(p,i,2000+i,id);assert.equal(q.cleared,i+1);assert.equal(q.score,2000+i+C.chapters[i].reward);p=q;}
 assert.equal(p.wei,false);assert.deepEqual(C.available(p,0),['guan','zhang']);assert.equal(C.available(p,0,true).length,5);
 let q=C.settle(p,8,0,'ma',true);assert.equal(q.wei,true);assert.equal(q.score,p.score);assert.equal(C.available(q,0,true).length,6);
 assert.equal(C.settle(q,8,999999,'ma',true).score,p.score);
});
test('registered polearms share held, mounted and dropped lengths',()=>{
 for(const [n,j,sets] of [['guan',0,['guan','rider','guan-detail']],['zhao',1,['zhao','zhao-seat']],['zhang',2,['zhang','zhang-seat']],['ma',5,['ma','ma-sig','ma-seat']]]){
  for(const id of sets)for(const v of F[id]){
   assert.equal(v.propLength,K.gear[j].length,n+' '+id);assert.ok(v.propLength/86.5>=2);
   if(v.spearEnds){let [a,b]=v.spearEnds;assert.ok(Math.abs(Math.hypot(a[0]-b[0],a[1]-b[1])-v.propLength)<1.1);}
  }
 }
 for(const id of ['levy','dao','li','jie','chun','chun-seat'])for(const v of F[id].filter(v=>v.spearEnds))assert.ok(v.propLength>=173);
});
test('all eleven chapters have context, an original encounter route and aftermath',()=>{
 for(const s of C.chapters){assert.ok(s.intro.length>20&&s.line.length>=10&&s.after.length>20);assert.equal(s.events.length,2);assert.ok(s.battleScene.startsWith('scene'));assert.equal(s.waves.at(-1)[0],s.boss);}
});
