const {chromium}=require('playwright'),fs=require('fs'),os=require('os'),cp=require('child_process'),path=require('path');
const ref='07788f32399176cde3196f2688d1b2ef87bd2dab';
(async()=>{const t=fs.mkdtempSync(path.join(os.tmpdir(),'cast-'));fs.mkdirSync(t+'/old');fs.mkdirSync(t+'/new');fs.writeFileSync(t+'/old.zip',cp.execFileSync('git',['show',ref+':dist/3K-Warriors.zip'],{maxBuffer:20*1024*1024}));
for(let k of ['old','new'])cp.execFileSync('python3',['-m','zipfile','-e',k==='old'?t+'/old.zip':'dist/3K-Warriors.zip',t+'/'+k]);
const b=await chromium.launch({channel:'chrome'});try{const p=await b.newPage();await p.route('http://trial.test/**',r=>r.fulfill({path:path.join(t,new URL(r.request().url()).pathname)}));let boards=[];
for(let k of ['old','new']){
 await p.goto('http://trial.test/'+k+'/index.html');
 boards.push(await p.evaluate(async k=>{
 let sheet=document.createElement('canvas');sheet.width=960;sheet.height=225;const c=sheet.getContext('2d');c.fillStyle='#dac6a4';c.fillRect(0,0,960,225);c.fillStyle='#984a31';c.fillRect(0,184,960,1);c.font='17px serif';c.fillText(k==='old'?'前稿':'本轮',12,24);
 for(let [j,id] of ['zhao-foot','huang','guard','elite','warden'].entries()){let im=new Image();im.src='assets/'+id+'.webp';await im.decode();let x=[92,320,486,658,836][j];StageArt.paint(c,{[id]:im},[StageArt.part(id,0)],x,184);c.fillStyle='#3b2d20';c.fillText(['赵云','黄忠','刀兵','精兵','许褚'][j],x-16,211)}
 return sheet.toDataURL();
 },k));
}
let jpg=await p.evaluate(async bs=>{let sheet=document.createElement('canvas');sheet.width=960;sheet.height=450;for(let i=0;i<2;i++){let im=new Image();im.src=bs[i];await im.decode();sheet.getContext('2d').drawImage(im,0,i*225)}return sheet.toDataURL('image/jpeg',.96)},boards);
fs.writeFileSync('docs/qa/proportion.jpg',Buffer.from(jpg.split(',')[1],'base64'));
}finally{await b.close();fs.rmSync(t,{recursive:true,force:true})}})().catch(e=>{console.error(e);process.exit(1)});
