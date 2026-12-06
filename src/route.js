// Encounter sketches based on published stage guides. Coordinates, counts and timings are independent.
const Route=(()=>{
const names={li:'李典',dun:'夏侯惇',warden:'许褚',ren:'曹仁',dao:'淳于导',jie:'夏侯杰',yan:'晏明',liao:'张辽',huangxu:'徐晃',boss:'吕布',admiral:'曹操'};
const table=[
 ['博望坡 · 上','BOWANG I',0,'松径 草甸 伏火坡','g gg li+g','坡路渐窄。末阵退至火炬，待追兵入谷。'],
 ['博望坡 · 下','BOWANG II',0,'营栅 箭垒 辎重道 骑阵','ag egg ga dun+g','弓手守营，夏侯惇纵马压阵。'],
 ['新野城','XINYE',0,'市楼 空巷 府门','gg age warden+a','沿空城街巷入府，借伏火截住虎卫。'],
 ['白河','WHITE RIVER',1,'苇洲 浅滩 渡头','ggg ga ren+g','循水至渡头，曹仁持盾据守。'],
 ['长坂坡','CHANGBAN',0,'田埂 车辙 坡腰 断道','ggg gggg egg dao+gg','追兵漫过坡腰，前锋淳于导封住去路。'],
 ['长坂桥','CHANGBAN BRIDGE',1,'河湾 桥引 桥心','ag ge jie+yan','桥上退路狭窄，夏侯杰与晏明同时迎战。'],
 ['赤壁 · 上','RED CLIFFS I',2,'乌林 船阵 江营','ga eeg liao+g','穿过船阵，张辽守住江营。'],
 ['赤壁 · 下','RED CLIFFS II',2,'石门 隘口 火营 码头','egg ag ee huangxu+g','石门落石，码头尚有徐晃的骑阵。'],
 ['华容道','HUARONG',0,'泥径 狭谷 拦马栅 归路','gag ee boss+g admiral','穿过狭谷，越过吕布的拦截，追上曹操。']
];
function parse(w){return w.split('+').flatMap(x=>names[x]?[x]:Array.from(x,c=>({g:'guard',a:'archer',e:'elite'})[c]))}
const backups=[['g','ag'],['g','','ea'],['a','gg'],['ag','e'],['gg','gg','ggg'],['e','ag'],['eg','ee'],['','ge','eg'],['eg','ea']];
const stages=table.map(([name,en,biome,z,w,story],k)=>{
 const waves=w.split(' ').map(parse),chiefs=waves.flat().filter(id=>names[id]);
 return {number:k+1,name,en,biome,story,zones:z.split(' '),waves,chiefs,boss:chiefs[0],chief:chiefs.map(id=>names[id]).join(' / '),backup:backups[k].map(parse)};
});
function props(g){
 const k=g.stage-2;let supply={1:[450,1230],2:[617,1570],3:[690,1040,1450],4:[765,820,1390],5:[800,1750],6:[620,1190],7:[660,1320],8:[970,1850],9:[630,1300]}[k];
 const out=supply.map((x,i)=>({id:'crate',x,y:i%2?344:406}));
 if([1,3].includes(k))out.push({id:'torch',x:1350,y:400});
 if([6,7,9].includes(k))out.push({id:'cache',hidden:k!==6,x:k===6?970:515,y:373});
 return out;
}
return {stages,names,props};
})();
if(typeof module!=='undefined')module.exports=Route;
