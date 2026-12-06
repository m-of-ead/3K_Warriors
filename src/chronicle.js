// Story indices are relative to the new timeline. Legacy stage and save indices stay stable.
const Chronicle=(()=>{
const first=12;
const chapters=[
 {name:'涿郡破黄巾',en:'YELLOW TURBANS',date:'184',place:'幽州 · 涿郡',biome:0,
  intro:'黄巾起事，郡县征召义从。刘备一行赶往乡道，先救被困在粮车后的乡民。',zones:'乡亭 粮场 田陌 土桥 烽堠 围栅',
  events:['乡民沿渠撤，守住粮场出口。','黄巾聚到桥上，后队从麦田绕来。'],line:'这袋粟，够一家人活过冬。你也要夺？',after:'围栅开了。最后一辆粮车出村，关羽把剩下的粟留给守桥的人。',boss:'渠帅',skin:'levy',plan:'press:压杖 call:聚众|sweep:扫阵 flank:绕栅',waves:'ll ggl/l ag lg/ll ss *g',marks:[0,1,4]},
 {name:'邺城会子龙',en:'THE NORTHERN ROAD',date:'194–200',place:'徐州 → 河北 · 邺',biome:1,
  intro:'从援徐州到兵败北投，部伍几度失散。河北渡头，一名白马旧识正替刘备收拢旧部。',zones:'徐郊 荒驿 旧垒 河北渡 河堤 邺外',
  events:['把散兵引到驿道，沿水北上。','白马骑士在河堤接应。赵云请众人随他过渡。'],line:'渡船只剩一艘，你们到此为止。',after:'邺外重逢，刘备与赵云同帐叙旧。赵云带来的兵士已在帐前列队。',boss:'截渡校尉',skin:'elite',plan:'lunge:截渡 flank:侧锋|dash:夺舟 press:逼岸',waves:'gl/ll sa agl/g llg se *a',marks:[1,4,3]},
 {name:'博望设伏',en:'BOWANG AMBUSH',date:'建安年间 · 约202',place:'南阳 · 博望',biome:0,
  intro:'刘备在博望与夏侯惇等交兵。先退入林道，引追兵越过伏兵埋下的火种。',zones:'南岗 林哨 草场 窄坡 辎道 伏火口',
  events:['沿坡道佯退，等前后两队拉开。','火种在坡口。末阵靠近火把可点燃伏火。'],line:'前队止步！林后还有人。',after:'伏兵收拢，刘备退回荆州驻地。往后数年，新野成了南北之间的门闩。',boss:'李典',skin:'li',waves:'lg/al as lgl/e eg laa/g *s',marks:[0,1,0],event:'fire'},
 {name:'弃新野',en:'EXODUS FROM XINYE',date:'208',place:'荆州 · 新野至樊',biome:0,
  intro:'曹军南进，刘表病亡。随军南行的百姓堵在巷口，须让车队先过城外的窄门。',zones:'市井 空巷 井栏 仓庭 长街 南门',
  events:['粮车离仓，盾兵堵住街心。','城门已经打开，截住回身追车的前锋。'],line:'查车！城门口一个也别漏。',after:'车辙从南门一路伸向当阳。行伍渐长，追兵却越来越近。',boss:'前锋督',skin:'retainer',plan:'brace:封街 press:推盾|flank:夹道 dash:赶车',waves:'lg/gl as slg/g es ll/ga *e',marks:[2,1,2]},
 {name:'鏖兵长坂',en:'CHANGBAN FORD',date:'208',place:'当阳 · 长坂',biome:1,
  intro:'曹军轻骑追上刘备。赵云护送家眷，张飞率骑拒后，渡口须在追骑合围前打通。',zones:'车辙 芦洲 残垒 泥滩 桥引 断桥',
  events:['弃车已堵住浅滩，虎豹骑从侧面追来。','桥上只容两骑并行。张飞在桥东集结断后人马。'],line:'追上前面的行伍，莫在滩上恋战！',after:'桥后尘土散去，刘备一行得以向汉津撤走。江上还有可以求援的盟军。',boss:'曹纯',skin:'chun',waves:'gl/ll se lla/gg aa sg/e *l',marks:[3,4,5],event:'horse'},
 {name:'火烧赤壁',en:'FIRE AT RED CLIFFS',date:'208 冬',place:'长江 · 赤壁至乌林',biome:2,
  intro:'孙刘合兵拒曹。黄盖的火船已出江口，岸上接应队要夺下栈桥，让后船靠岸。',zones:'芦岸 江埠 前栈 缆道 火船 水营',
  events:['江心亮起第一点火光，敌船正在解缆。','营栈已起火，靠近引火处截断增援。'],line:'斩断缆绳！先把人带离火线！',after:'水营失守，曹军撤离江岸。联军乘势追击，泥道上不断传来车轴折断的声响。',boss:'水营都伯',skin:'elite',plan:'volley:掷刃 press:护缆|leap:跳帮 sweep:断后',waves:'as/ll ag laa/es ss ae/g *a',marks:[6,7,6],event:'fire'},
 {name:'华容道',en:'HUARONG MIRE',date:'208 冬',place:'荆州 · 华容道',biome:1,
  intro:'曹军自赤壁退走，雨后泥泞。追兵沿弃辎前进，须从乱石与殿后阵间找出通路。',zones:'泥径 荻塘 车陷 石隘 暮谷 岔道',
  events:['前队回报，弃车旁的坡壁正在落石。','殿后军守住岔道，溃卒已越过山口。'],line:'车马留给你们。要追主队，就先过我这里。',after:'主队已远，谷中只剩泥水和断辕。诸军转向南岸，争夺荆州的郡县。',boss:'殿后军候',skin:'retainer',plan:'brace:护辎 lunge:守隘|quake:震道 flank:回身',waves:'lg/la es lla/ga sg aa/e *s',marks:[8,4,8],event:'rocks'},
 {name:'取荆南四郡',en:'THE SOUTHERN COMMANDERIES',date:'208–209',place:'荆南 · 长沙',biome:0,
  intro:'江南四郡相继归附。长沙城外尚有散兵闭栅，黄忠派人传话，要为交接兵籍留下通路。',zones:'南陌 堰口 稻场 郡道 乡栅 长沙城外',
  events:['仓吏抱着户籍出门，替他守住堰口。','一支信箭落在栅前，黄忠已备好城中兵册。'],line:'郡中换旗，谁保我们一营人的生路？',after:'长沙兵籍交割。黄忠收起弓，立在刘备军前，愿随军西行。',boss:'守栅曲长',skin:'levy',plan:'volley:鸣镝 flank:抄堰|lunge:破栅 volley:急矢',waves:'ll/ag ga ssl/g aa eg/a *s',marks:[1,0,2]},
 {name:'进兵西川',en:'ROADS INTO SHU',date:'211–214',place:'益州 · 葭萌至雒城',biome:0,
  intro:'应邀入蜀后，两军终于反目。魏延领部曲行军，请一支援队上栈道接应运粮队。',zones:'葭萌 驿亭 栈道 粮关 涪道 雒外',
  events:['竹林尽头是栈道，山上的粮队正在求援。','魏延部曲在粮关会合。守住山道，才能把粮送到雒城。'],line:'东面的路窄，多少人上来都是一样。',after:'雒城方向的山道贯通，粮车开始西运。成都的使者日夜往返于营前。',boss:'关垒督',skin:'retainer',plan:'brace:闭关 quake:震栈|call:催军 lunge:夺隘',waves:'lg/es sa lla/eg es aa/gs *e',marks:[8,0,2],event:'convoy'},
 {name:'刘璋献成都',en:'THE GATES OF CHENGDU',date:'214',place:'益州 · 成都城外',biome:0,
  intro:'刘备进围成都，马超来归。城外一部拒绝撤哨，先平息营栅冲突，让使者安全进城。',zones:'城郊 牧栏 营道 外哨 使驿 城门',
  events:['西边马蹄声起，来骑持孟起军旗。','马超在北面列营，成都使者来到门外。'],line:'我只认旧营的军令。要我撤旗，拿出凭据！',after:'刘璋出降，成都开门。马超的西凉骑队在城北归营，孟起立枪听令。',boss:'外哨骑督',skin:'elite',plan:'dash:逼营 sweep:断路|flank:侧突 leap:越栅',waves:'lg/gl es aas/lg ss la/e *a',marks:[1,2,2],event:'horse'},
 {name:'定军山',en:'DINGJUN MOUNTAIN',date:'219',place:'汉中 · 定军山',biome:0,
  intro:'刘备渡沔水据山扎营。黄忠候在高处，待夏侯渊分兵救火，全军下击。',zones:'沔水 山麓 砦门 走马岭 鹿角 高脊 定军山',
  events:['守军下山修鹿角，援队正在山脚集结。','黄忠军旗越过山脊。夏侯渊回身列阵。'],line:'高处鼓已响。合阵！守住这道坡。',after:'定军山的鼓声停了。黄忠一战斩夏侯渊，汉中争夺由此转势。五位武将的道路，终于汇到同一面军旗下。',boss:'夏侯渊',skin:'yuan',plan:'dash:驰援 sweep:断坡|call:收阵 lunge:回马锋',waves:'sl/ga eg saa/ll es/ga llg ae/ss *e',marks:[0,8,1],event:'fire'}
];
const units={l:'levy',g:'guard',a:'archer',s:'retainer',e:'elite'};
for(const [i,s] of chapters.entries()){
 s.number=i+1;s.chief=s.boss;s.boss=s.skin;s.chiefs=[s.skin];s.extras=[];s.scene='chronicle-'+(i+1);s.battleScene='scene'+['-zhuo','-scroll-2',3,'-scroll-4','-scroll-5',9,11,3,'-scroll-9','-scroll-10','-scroll-11'][i];s.story=s.intro;
 s.zones=s.zones.split(' ');const rows=s.waves.split(' ').map(v=>v.split('/'));
 const parse=v=>Array.from(v||'',k=>k==='*'?s.skin:units[k]);
 s.waves=rows.map(v=>parse(v[0]));s.backup=rows.map(v=>parse(v[1]));
 s.origins=[0];for(let j=1;j<rows.length;j++)s.origins.push(s.origins[j-1]+[660,775,610,740,695,720][(j+2*i)%6]);
 s.reward=500+i*100;
}
const ids=['guan','zhao','zhang','huang','wei','ma'];
const joins={guan:0,zhang:0,zhao:2,huang:8,wei:9,ma:10};
const hints={guan:'涿郡起兵',zhang:'涿郡起兵',zhao:'通关「邺城会子龙」',huang:'通关「取荆南四郡」',wei:'完成西川援粮',ma:'通关「刘璋献成都」'};
const score=v=>Number.isSafeInteger(v)&&v>=0?v:0;
function profile(v){const n=Number.isInteger(v?.cleared)?Math.max(0,Math.min(chapters.length,v.cleared)):0;
 return {version:1,cleared:n,wei:n>=9&&v?.wei===true,score:score(v?.score),hero:ids.includes(v?.hero)?v.hero:'guan'};}
function stationed(id,i){return id==='guan'&&i>=8?'留镇荆州':'';}
function recruited(p){return ids.filter(id=>joins[id]<=p.cleared&&(id!=='wei'||p.wei));}
function available(p,i,free=false){if(!Number.isInteger(i)||i<0||i>=chapters.length||i>p.cleared||free&&p.cleared!==chapters.length)return [];
 return ids.filter(id=>joins[id]<=(free?p.cleared:i)&&(id!=='wei'||p.wei)&&(free||!stationed(id,i)));}
function settle(p,i,runScore,hero,convoy=false){
 if(!available(p,i,p.cleared===chapters.length).includes(hero))return p;
 const next={...p};if(i===p.cleared){next.cleared++;next.score=score(runScore)+chapters[i].reward;next.hero=hero;}
 if(i===8&&convoy)next.wei=true;return next;
}
return {first,chapters,ids,hints,profile,available,recruited,stationed,settle};
})();
if(typeof module!=='undefined')module.exports=Chronicle;
