const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),os=require('os'),cp=require('child_process'),assert=require('node:assert/strict');
(async()=>{const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'saves-'));cp.execFileSync('python3',['-m','zipfile','-e','dist/3K-Warriors.zip',tmp]);const b=await chromium.launch({channel:'chrome'});try{
const p=await b.newPage({viewport:{width:852,height:393},isMobile:true,hasTouch:true});await p.route('http://trial.test/**',r=>r.fulfill({path:path.join(tmp,new URL(r.request().url()).pathname)}));await p.goto('http://trial.test/index.html');
const old={hero:2,stage:1,score:1200,from:0};await p.evaluate(old=>localStorage.setItem('3kw1.save',JSON.stringify(old)),old);await p.reload();
await p.tap('[data-stage="5"]');await p.locator('.pick').nth(4).tap();await p.tap('#go');await p.waitForSelector('#battle:visible');await p.tap('[data-key=sig]');await p.waitForFunction(()=>game.p.attack?.type==='signature');
assert.deepEqual(await p.evaluate(()=>read('save')),old);let road=await p.evaluate(()=>read('journey'));assert.equal(road.stage,5);assert.equal(road.hero,4);
await p.reload();await p.tap('#legacy-save');await p.waitForSelector('#battle:visible');assert.equal(await p.evaluate(()=>game.hero),2);assert.equal(await p.evaluate(()=>game.score),1200);assert.deepEqual(await p.evaluate(()=>read('journey')),road);
await p.reload();await p.tap('#resume');await p.waitForSelector('#battle:visible');assert.equal(await p.evaluate(()=>game.hero),4);
fs.writeFileSync('docs/qa/saves.json',JSON.stringify({zip:require('../dist/inventory.json').sha256,old,road,checks:['launch road with existing legacy slot','tap signature','legacy slot unchanged','resume legacy hero and score','resume new hero independently']},null,2));
}finally{await b.close();fs.rmSync(tmp,{recursive:true,force:true})}})().catch(e=>{console.error(e);process.exit(1)});
