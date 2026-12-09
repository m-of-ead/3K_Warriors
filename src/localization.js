// Each entry covers the opening chapter's playable objective and field notes.
const Locale = (() => {
  const packs = {
    'zh-Hans': ['简体中文','开始征战','继续存档','战役大厅','武将图鉴','操作指南','战地手记','黄巾将至，乡民携粮西避。','义军断后，守住乡亭。','跳过','乡民已沿渠避走，义军守住了回村的路。','中平元年，黄巾起兵。刘备率乡勇随军讨贼，关羽、张飞在涿郡迎敌。','史书记载','文学演绎','游戏原创'],
    'zh-Hant': ['繁體中文','開始征戰','繼續存檔','戰役大廳','武將圖鑑','操作指南','戰地手記','黃巾將至，鄉民攜糧西避。','義軍斷後，守住鄉亭。','跳過','鄉民已沿渠避走，義軍守住了回村的路。','中平元年，黃巾起兵。劉備率鄉勇隨軍討賊，關羽、張飛在涿郡迎敵。','史書記載','文學演繹','遊戲原創'],
    en: ['English','Begin campaign','Continue','Campaign','Warriors','Controls','Field notes','The rebels approach. Families flee west.','The volunteers hold the village road.','Skip','The villagers escaped along the canal. Their road home is secure.','184 CE. As the Yellow Turbans rise, Liu Bei joins the local volunteers. Guan Yu and Zhang Fei face the rebels in Zhuo Commandery.','Historical record','Literary tradition','Game fiction'],
    ja: ['日本語','出陣','つづきから','戦役','武将図鑑','操作案内','戦地手記','黄巾迫る。村人は穀物を携え西へ。','義勇兵がしんがりを務める。','スキップ','村人は水路沿いに避難し、義勇兵は帰り道を守り抜いた。','中平元年、黄巾が蜂起。劉備は郷里の義勇兵と討伐に加わる。関羽と張飛は涿郡で敵を迎える。','史書の記録','文学の伝承','本作の創作']
  };
  const keys = 'name start resume lobby roster guide notes flight stand skip after intro history novel original'.split(' ');
  const languages = Object.keys(packs);
  function text(key, lang='zh-Hans') {return (packs[lang] || packs['zh-Hans'])[keys.indexOf(key)] ?? key;}
  let language = 'zh-Hans';
  try {const saved=typeof window!=='undefined'&&window.localStorage.getItem('jiling.locale'); if(languages.includes(saved)) language=saved;} catch {}
  function set(lang){if(!languages.includes(lang))return;language=lang;try{localStorage.setItem('jiling.locale',lang);}catch{}}
  return {languages, text, set, get language(){return language;}, t:key=>text(key,language)};
})();
if (typeof module !== 'undefined') module.exports=Locale;
