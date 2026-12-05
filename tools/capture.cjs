// Ordinary UI capture only. Supply an authorized URL & a private directory outside this repository.
const {chromium}=require('playwright'),path=require('path');
if(!process.argv[2]||!process.argv[3]||!path.isAbsolute(process.argv[3])||!path.relative(process.cwd(),process.argv[3]).startsWith('..'+path.sep))throw Error('Expected URL and absolute private output outside repository');
(async()=>{const b=await chromium.launch({channel:'chrome'});try{const p=await b.newPage({viewport:{width:1280,height:720}});await p.goto(process.argv[2],{waitUntil:'domcontentloaded'});
await p.getByText(/play now/i).click({timeout:60000});
const fs=require('fs'),out=process.argv[3];fs.mkdirSync(out,{recursive:true});
let canvas=p.locator('canvas').first();while(!(await canvas.count()))await p.waitForTimeout(200);
await p.waitForTimeout(12500);
for(let i=0;i<2;i++){await p.keyboard.press('Shift',{delay:150});await p.waitForTimeout(400);await p.keyboard.press('Enter',{delay:150});await p.waitForTimeout(800);}
await p.waitForTimeout(8800);await canvas.screenshot({path:out+'/select.png'});await p.keyboard.press('z',{delay:140});await p.waitForTimeout(Number(process.argv[4]||27400));
let box=await canvas.boundingBox();let cd=await p.context().newCDPSession(p),start=Date.now(),log=[],n=0;
cd.on('Page.screencastFrame',({data,sessionId,metadata})=>{cd.send('Page.screencastFrameAck',{sessionId}).catch(()=>{});fs.writeFileSync(out+'/'+n+'.jpg',Buffer.from(data,'base64'));log.push([n++,Math.round(metadata.timestamp*1000-start)])});
await cd.send('Page.startScreencast',{format:'jpeg',quality:85,maxWidth:640,maxHeight:480,everyNthFrame:1});
for(let [k,d] of [['',2000],['ArrowRight',520],['',420],['z',90],['',850],['x',100],['',1200],['ArrowDown',550],['',300],['z',100],['',700],['ArrowRight',650],['',900],['x',100],['',1100],['z',100],['',800]]){log.push([k,Date.now()-start,d]);if(k)await p.keyboard.press(k,{delay:d});else await p.waitForTimeout(d);}
await cd.send('Page.stopScreencast');fs.writeFileSync(out+'/log.json',JSON.stringify({box,log}));
}finally{await b.close()}})().catch(console.error)
