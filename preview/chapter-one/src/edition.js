// Each entry covers the opening chapter's playable objective and field notes.
const Locale = (() => {
  const packs = {
    'zh-Hans': ['简体中文','开始征战','继续存档','战役大厅','武将图鉴','操作指南','战地手记','黄巾将至，乡民携粮西避。','义军断后，守住乡亭。','跳过','乡民已向西撤离，后队也过了土桥。六年后，诸侯讨董，刘关张再度并骑，直赴虎牢关。','中平元年，黄巾起兵。刘备率乡勇随军讨贼，关羽、张飞在涿郡迎敌。','史书记载','文学演绎','游戏原创','雷声渐歇，张角退入山中。'],
    'zh-Hant': ['繁體中文','開始征戰','繼續存檔','戰役大廳','武將圖鑑','操作指南','戰地手記','黃巾將至，鄉民攜糧西避。','義軍斷後，守住鄉亭。','跳過','鄉民已向西撤離，後隊也過了土橋。六年後，諸侯討董，劉關張再度並騎，直赴虎牢關。','中平元年，黃巾起兵。劉備率鄉勇隨軍討賊，關羽、張飛在涿郡迎敵。','史書記載','文學演繹','遊戲原創','雷聲漸歇，張角退入山中。'],
    en: ['English','Begin campaign','Continue','Campaign','Warriors','Controls','Field notes','The rebels approach. Families flee west.','The volunteers hold the village road.','Skip','The villagers fled west. The rear guard crossed the bridge. Six years later, the three rode to Hulao Pass against Dong Zhuo.','184 CE. As the Yellow Turbans rise, Liu Bei joins the local volunteers. Guan Yu and Zhang Fei face the rebels in Zhuo Commandery.','Historical record','Literary tradition','Game fiction','Thunder faded. Zhang Jiao withdrew into the hills. '],
    ja: ['日本語','出陣','つづきから','戦役','武将図鑑','操作案内','戦地手記','黄巾迫る。村人は穀物を携え西へ。','義勇兵がしんがりを務める。','スキップ','村人は西へ逃れ、後陣も土橋を渡った。六年後、董卓討伐の兵が挙がり、三人は再び馬を並べ、虎牢関へ向かう。','中平元年、黄巾が蜂起。劉備は郷里の義勇兵と討伐に加わる。関羽と張飛は涿郡で敵を迎える。','史書の記録','文学の伝承','本作の創作','雷鳴がやみ、張角は山へ退いた。']
  };
  const keys = 'name start resume lobby roster guide notes flight stand skip after intro history novel original retreat'.split(' ');
  const languages = Object.keys(packs);
  function text(key, lang='zh-Hans') {return (packs[lang] || packs['zh-Hans'])[keys.indexOf(key)] ?? key;}
  let language = 'zh-Hans';
  try {const saved=typeof window!=='undefined'&&window.localStorage.getItem('jiling.locale'); if(languages.includes(saved)) language=saved;} catch {}
  function set(lang){if(!languages.includes(lang))return;language=lang;try{localStorage.setItem('jiling.locale',lang);}catch{}}
  return {languages, text, set, get language(){return language;}, t:key=>text(key,language)};
})();
if (typeof module !== 'undefined') module.exports=Locale;

// Fixed-step cues share one clock with the game. A cue owns presentation,
// never player health, checkpoints or the simulation's battle clock.
const Director = (() => {
  const seconds = 60;
  const opening = [
    ['P01', 4.25, '汉末 · 光和七年', '汉末大旱。交过租，粮斗便见了底。', 'wind'],
    ['P02', 5.25, '太平道起事', '走投无路的人，系上黄巾，响应张角。', 'drum'],
    ['P03', 4, '幽州 · 涿郡', '黄旗逼近涿郡，城门贴出了募兵榜。', 'muster'],
    ['P04', 6.75, '涿郡义兵', '刘备、关羽、张飞，应募而来。乡亲往回逃，他们往前去。', 'hooves'],
    ['C01', 3, '太平道营中 · 张角', '苍天已死，黄天当立。', 'ritual'],
    ['C02', 3, '幽州 · 涿郡　程远志', '众将听令！一举击溃汉军！', 'clash'],
    ['C03', 3, '乡道 · 避兵', '带上孩子！往村西走！', 'flight'],
    ['C04', 3, '涿郡义兵 · 刘备', '', 'hooves'],
    ['C05', 2, '义兵出阵', '', 'charge']
  ];
  // Sound leads the city gate. In the final shot the subtitle turns with Liu Bei.
  const titleVoices = [
    ['grain', .22, 72, .91], ['rising', 4.49, 72, .93],
    ['muster', 9.00, 72, .96], ['riders', 13.44, 72, .97]
  ];
  const titleCaptions = [
    [.20, '汉末大旱。'], [1.59, '交过租，粮斗便见了底。'],
    [4.47, '走投无路的人，系上黄巾，响应张角。'],
    [8.98, '黄旗逼近涿郡，城门贴出了募兵榜。'],
    [13.42, '刘备、关羽、张飞，应募而来。'],
    [17.06, '乡亲往回逃，他们往前去。']
  ];
  const challenge = [['B05', 3.5, '黄巾主将 · 程远志', '涿郡义兵，可敢与我一战！', 'challenge']];
  const ending = [
    ['E01', 3, '涿郡 · 战后', '黄旗倒了。扶伤者去村口！', 'homeward'],
    ['E02', 4, '刘备', '今日虽胜，天下之乱，恐怕才刚刚开始。', 'homeward']
  ];
  const sequences = {opening,challenge,ending};
  function start(kind='opening') {
    return {kind,t:0,index:0,local:0,entry:0,people:[]};
  }
  function cue(scene,party) {
    const [id,length,speaker,written,sound]=sequences[scene.kind][scene.index];
    const duo=party.length>1,zhang=party[0].id==='zhang';
    let line=written;
    if(id==='C04')line=duo?'云长、翼德，前去解围！我守乡道。':zhang?'翼德开路！云长随我护住乡民。':party[0].id==='guan'?'云长破阵！翼德随我护住乡民。':'前军告急！诸位将军，速去解围！';
    if(id==='C05')line=duo?'兄弟并骑，随我破阵！':zhang?'燕人张飞在此！':'诸君随我来！';
    return {id,length:Math.round(length*seconds),speaker,line,sound};
  }
  function advance(scene,party) {
    scene.t++;scene.local++;
    if(scene.local<cue(scene,party).length)return false;
    if(scene.index===sequences[scene.kind].length-1)return true;
    scene.index++;scene.local=0;
    return false;
  }
  function ease(n) {n=Math.max(0,Math.min(1,n));return n*n*(3-2*n);}
  function camera(id,local) {
    if(id==='C02')return 1170;
    if(id==='C03')return 1170-1000*ease(local/180);
    if(id==='C04')return 170-750*ease(local/112);
    if(id==='C05')return -580*(1-ease(local/119));
    return 0;
  }
  return {start,cue,advance,camera,ease,sequences,titleVoices,titleCaptions};
})();
if(typeof module!=='undefined')module.exports=Director;

// The opening runs on a separate fixed-step clock. Each whole-body cycle and
// the wheel are driven by that villager's distance along the road.
const Village = (() => {
  const poses=(typeof module!=='undefined'?require('./poses'):Poses).frames['village-props'];
  const clips={};
  for(const m of poses)if(m.owner)(clips[m.owner]??=[]).push(m);
  // name, initial centre, road depth, local speed, initial step, distance per two steps
  const procession=[
    ['runner',122,418,5.65,1,172],['basket',200,316,5.50,4,162],
    ['mat',349,367,4.90,2,176],['potter',455,323,4.92,3,158],
    ['porter',668,418,4.15,0,160],['elder',711,313,4.58,5,154],
    ['mother',836,375,4.72,2,164],['farmer',976,319,5.25,4,177],
    ['carrier',1138,410,4.60,1,165]
  ];
  const scaleAt=y=>Math.min(1,.71+(y-310)*.003);
  function cartPose(m,distance){
    const {handle,axle}=clips.cart[0],radius=clips.wheel[0].radius;
    const dx=axle[0]-handle[0],dy=axle[1]-handle[1],length=Math.hypot(dx,dy);
    const rise=-m.hand[1]-radius;
    return {offset:Math.sqrt(length*length-rise*rise),angle:Math.asin(rise/length)-Math.atan2(dy,dx),spin:distance/radius,radius};
  }
  function frame(t){
    const people=[];
    for(const [id,start,y,speed,offset,cycle] of procession){
      const scale=scaleAt(y),distance=speed*t;
      const phase=Math.floor(distance*6/cycle+offset)%6;
      const m=clips[id][phase],x=start-distance*scale;
      const cart=id==='porter'?cartPose(m,distance):null;
      // The axle advances steadily, with the handle pitching slightly in the hand.
      const origin=cart?m.hand[0]+cart.offset-172:m.face[0]-19;
      if(x+origin*scale>0)people.push({id,x,y,scale,m,origin,cart});
    }
    return people;
  }
  function start(){return {t:0,people:frame(0),entry:0};}
  const entryTime=38;
  return {clips,frame,start,entryTime,cartPose,store:{x:1250,y:305,scale:.63}};
})();
if (typeof module !== 'undefined') module.exports = Village;

// Evidence records are referenced by stable IDs from the field notes and research guide.
const Culture = (() => {
  const sources = {
    annals: ['三国志 · 先主传', 'https://zh.wikisource.org/wiki/三國志/卷32'],
    generals: ['三国志 · 蜀书六', 'https://zh.wikisource.org/wiki/三國志/卷36'],
    weiyan: ['三国志 · 魏延传', 'https://zh.wikisource.org/wiki/三國志/卷40'],
    han: ['后汉书 · 皇甫嵩朱儁列传','https://zh.wikisource.org/wiki/後漢書/卷71'],
    novel: ['三国演义 · 第一回','https://zh.wikisource.org/wiki/三國演義/第001回'],
    granary: ['The Met · Granary Tower · 13.100.11','https://www.metmuseum.org/art/collection/search/52010'],
    tower: ['The Met · Courtyard with Watchtower','https://www.metmuseum.org/art/collection/search/49520']
  };
  const records = [
    {id:'zhuo-volunteers',layer:'history',source:'annals',topics:['刘备','义军','黄巾'],use:'opening',note:'州郡募义兵，刘备随邹靖讨黄巾。传中未详述涿郡的逐场交锋。'},
    {id:'cheng-duel',layer:'novel',source:'novel',topics:['程远志','关羽','张飞'],use:'chapter-1-boss',note:'涿郡迎战程远志取自小说第一回。'},
    {id:'zhang-jiao',layer:'history',source:'han',topics:['张角','黄巾'],use:'secret-duel',note:'张角领导起事，史书记其病死。'},
    {id:'storm',layer:'original',topics:['张角','雷法','招式'],use:'secret-duel',note:'无阵亡迎隐藏战、三阶段引雷与回满体力均为游戏创作。'},
    {id:'granary-model',layer:'history',source:'granary',topics:['东汉','仓廪','建筑'],use:'grain-store',note:'陶仓明器提供汉代储粮生活的背景。场景中的木构仓舍及门洞采用游戏比例，涿郡地方形制待考。'},
    {id:'village-escort',layer:'original',topics:['粮车','乡民','村落'],use:'chapter-1-prologue',note:'乡民携家人和乡粮沿渠撤离，义军接着据守村口。'},
    {id:'five-generals',layer:'history',source:'generals',topics:['关羽','张飞','赵云','黄忠','马超'],use:'recruitment',note:'蜀书将五人的传记合卷。游戏以“五虎”为后世的文化称谓。'},
    {id:'wei-yan',layer:'history',source:'weiyan',topics:['魏延','部曲','入蜀'],use:'convoy',note:'魏延以部曲随先主入蜀。解锁用的援粮挑战为本作另拟。'},
    {id:'named-arms',layer:'novel',source:'novel',topics:['青龙偃月刀','丈八蛇矛'],use:'gear',note:'兵器名称及辨识轮廓承接文学传统。刀长、重量感、打击范围按游戏尺度设计。'},
    {id:'saddle-stroke',layer:'original',topics:['骑战','动作','兵器','甲胄'],use:'animation',note:'整身绘制，髋部随鞍，重心前移时衣甲随躯干叠压。没有足够证据重建个人招法。'},
    {id:'courtyard',layer:'history',source:'tower',topics:['汉代','院落','望楼'],use:'environment',note:'陶制建筑模型提供院落体量参照；战斗空间、城门间距及横向展开为游戏设计。'},
    {id:'drum-cadence',layer:'original',topics:['音乐','声音','军令'],use:'audio',note:'入战、告捷与补给由本作合成节奏提示，不主张复原汉代军乐。'}
  ];
  function find(term) {return records.filter(r=>[r.id,r.layer,r.use,...r.topics,r.note].some(v=>v.includes(term)));}
  return {sources,records,find};
})();
if(typeof module!=='undefined')module.exports=Culture;
