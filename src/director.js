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
    if(id==='C04')return 170-645*ease(local/112);
    if(id==='C05')return -475*(1-ease(local/119));
    return 0;
  }
  return {start,cue,advance,camera,ease,sequences,titleVoices,titleCaptions};
})();
if(typeof module!=='undefined')module.exports=Director;
