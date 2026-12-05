// Each column is a distinct encounter. Slash separates a reinforcement from the initial group.
const March=(()=>{
const rows=[
 ['外营 校场 驿道 西麓 烽台 虎牢关门','lg/g sa lla/s eg/gg es boss+g'],
 ['河滩 洲渚 栈道 渡营 桥引 长坂桥头','ag/lg ls ga/e sga/ge ae warden+g'],
 ['乌林 江口 侧舷 连舟 火线 水营','ga/e ss lg/a eag/sl ee/g admiral+a'],
 ['松径 林缘 运草道 坡口 草甸 伏火坡','ll/g ga sl/ll gala/s laa/g li+l'],
 ['营栅 哨亭 前垒 箭垒 辎重道 牧栏 骑阵','ag/l ls agl/ga ea ss/ga eg/l dun+g'],
 ['市楼 东坊 空巷 仓庭 水井 府墙 府门','lg/ll aa sg/ga es slg/g al/e warden+a'],
 ['苇洲 沙嘴 江汊 浅滩 船埠 堤岸 渡头','lg/lg sla gg/l ag/ea ss/a eal ren+s'],
 ['田埂 麦垄 车辙 坡腰 虎豹前队 流民道 断道','lll/gl sla gggg/ee ga chun+ll eg/gs dao+gg'],
 ['河湾 追骑 遗剑道 桥引 横槊台 桥西 桥心','ag/le es en+gl laa/g ss/e eg/gl jie+yan'],
 ['乌林 沿堤 巡江营 船阵 缆道 帆影 江营','laa/g sg/ls pin+a eeg/s aa/l sg/ee liao+g'],
 ['石门 隘口 黎明滩 火营 焦栈 撤营道 船坞 码头','es/g ag/ea sl aa/g eeg/s llg/aa es huangxu+s'],
 ['泥径 狭谷 古林 风口 乱石坡 殿后营 拦马栅 残营 归路','gag/le es/la lls ggaa/e laa/s ee/sg boss+l sg/a admiral+es']
];
const soldiers={g:'guard',e:'elite',a:'archer',l:'levy',s:'retainer'};
const named={chun:'曹纯',en:'夏侯恩',pin:'文聘'};
function set(stages,names){
 Object.assign(names,named);
 for(let [i,s] of stages.entries()){
  let [z,w]=rows[i];s.zones=z.split(' ');
  let parse=x=>(x||'').split('+').flatMap(k=>names[k]?[k]:Array.from(k,v=>soldiers[v]));
  s.waves=w.split(' ').map(x=>parse(x.split('/')[0]));s.backup=w.split(' ').map(x=>parse(x.split('/')[1]));
  s.origins=[0];for(let n=1;n<s.zones.length;n++)s.origins.push(s.origins[n-1]+[630,780,570,710,680][(i+n)%5]);
  s.extras=s.waves.flat().filter(id=>named[id]);
 }
}
function props(g,s){
 const out=[];s.origins.forEach((x,j)=>{
   if(j===0||j%2===1||j===g.last)out.push({id:'crate',x:x+(j===g.last?275:540),y:j%2?387:355});
 });
 if([3,5].includes(g.stage))out.push({id:'torch',x:g.endX+130,y:400});
 if([9,11].includes(g.stage))out.push({id:'cache',hidden:true,x:s.origins[2]+370,y:373});
 if(g.stage<3)out.push({id:'drum',x:s.origins[2]+390,y:425});
 return out;
}
return {set,props};
})();
if(typeof module!=='undefined')module.exports=March;
