// ログを参照する効果の条件表。画面で「今ログに何枚あるか」を出すためだけに使い、ルール処理（engine.js / effects.js）には影響しない。
// ログを参照するカードを追加したり、条件を変えたりした時は、ここも合わせる。キーはカード番号か効果キー
// t＝条件の名前、f＝数えるカード、need＝必要な枚数（省略は1）、names＝そろえる名前、plus＝発動までに必ずログへ増える枚数、note＝補足、tr＝チャンネルのトリガーの条件
const LOGC=(()=>{
 const L=(max,tag,min=0)=>d=>d.type==='L'&&d.lv<=max&&d.lv>=min&&(!tag||d.tags.includes(tag)),N=(max,name,min=0)=>d=>L(max,'',min)(d)&&d.name===name,E=(max,tag)=>d=>d.type==='E'&&d.lv<=max&&d.tags.includes(tag),
  same=max=>(d,me)=>d.type==='L'&&d.lv<=max&&d.tags.some(t=>me.tags.includes(t)),all=x=>({t:'ログの合計',f:()=>true,need:20,...x}),
  four=tag=>[{t:`#${tag}ライバー`,f:L(99,tag),need:4,plus:1,note:'倒された時は、このカードも数えます'}],trio=(...names)=>[{t:'そろえるライバー',names}];
 return{
 'SD01-009':[{t:'Lv0の#JKライバー',f:L(0,'JK')}],'SD03-013':[{t:'Lv0の#ゲーマーライバー',f:L(0,'ゲーマー')}],
 'SD02-016':[{t:'Lv4以下の「葛葉」',f:N(4,'葛葉')}],'BP01-090':[{t:'Lv4以下の「リゼ・ヘルエスタ」',f:N(4,'リゼ・ヘルエスタ')}],
 deathKuzu:[{t:'Lv0の「葛葉」',f:N(0,'葛葉')}],
 logDebuff:[all(),{t:'デッキに戻せるLv2以下のライバー（2枚まで）',f:L(2)}],
 evHero:[{t:'Lv2以下の「エクス・アルビオ」',f:N(2,'エクス・アルビオ')}],
 logSummon:[{t:'同じ#のLv1以下のライバー',f:same(1)}],evSleeve:[{t:'同じ#のLv1以下のライバー',f:same(1)}],
 callEvent:[{t:'Lv2以下の#エンカウンターのイベント',f:E(2,'エンカウンター')}],stEncore:[{t:'Lv3以下の#エンカウンターのライバー',f:L(3,'エンカウンター')}],
 b007:four('弾丸'),b067:four('学園'),b009:trio('家長むぎ','伏見ガク','夕陽リリ'),b074:trio('篠宮ゆの','城瀬いすみ','花籠つばさ'),
 b021:[{t:'Lv4以下の「剣持刀也」',f:N(4,'剣持刀也'),note:'一緒にログに置く手札の「剣持刀也」も対象です'}],
 b026:[{t:'Lv1以下の#ふわふわライバー',f:L(1,'ふわふわ')}],
 b028:[all({plus:1,note:'使ったこのカードも数えます'}),{t:'Lv4以下の「でびでび・でびる」',f:N(4,'でびでび・でびる')},{t:'Lv4以下の「鷹宮リオン」',f:N(4,'鷹宮リオン')}],
 b029:[{t:'Lv3以下の「でびでび・でびる」',f:N(3,'でびでび・でびる'),note:'このカードの下の「でびでび・でびる」も、ログに置かれて対象になります'}],
 b033:[{t:'#ゲーマーのイベント',f:E(99,'ゲーマー')}],b035:[{t:'Lv3以下の#ゲーマーのイベント',f:E(3,'ゲーマー')}],
 b039:[{t:'Lv3以下の#勝負師ライバー',f:L(3,'勝負師')}],b040:[all()],b043:[{t:'「霊の導き」',f:d=>d.name==='霊の導き'}],
 b057:[{t:'Lv2以下の#オカルトライバー',f:L(2,'オカルト')}],b075:[{t:'Lv0の#学園ライバー',f:L(0,'学園')}],b078:[{t:'「学園の校章」',f:d=>d.name==='学園の校章'}],
 'SD02-001':[all({plus:1,tr:1,note:'トリガーで先に置く1枚も数えます'})],
 'BP01-061':[{t:'「学園の保健室」',f:d=>d.name==='学園の保健室',tr:1}],'BP01-062':[{t:'Lv4かLv5の「リゼ・ヘルエスタ」',f:N(5,'リゼ・ヘルエスタ',4),tr:1}],
 'BP01-091':[{t:'Lv2以下の#特異性ライバー',f:L(2,'特異性'),tr:1}]}})();
const logOf=no=>LOGC[no]||LOGC[CARDS[no].fx]||null;
// 今の枚数を調べる。log はカード番号の配列。why（効果の名前）を渡すと、その効果に関係する条件だけにする
// 結果：n＝今の枚数、need＝必要な枚数、ok＝満たしている、left＝あと何枚、names＝そろえる名前ごとの有無
const logNeed=(no,log,why)=>(logOf(no)||[]).filter(c=>!c.tr||!why||why.startsWith('トリガー')).map(c=>{
 const names=c.names?.map(name=>({name,ok:log.some(k=>CARDS[k].type==='L'&&CARDS[k].name===name)})),need=names?names.length:c.need||1,
  n=names?names.filter(x=>x.ok).length:log.filter(k=>c.f(CARDS[k],CARDS[no])).length,left=Math.max(0,need-n-(c.plus||0));
 return{t:c.t,n,need,left,ok:!left,names,note:c.note||''}});
