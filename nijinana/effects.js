// ブースターの効果。this は Game。
const has=(c,t)=>CARDS[c.no].tags.includes(t),isL=c=>CARDS[c.no].type==='L',lvOf=c=>CARDS[c.no].lv,nameOf=c=>CARDS[c.no].name,share=(a,b)=>CARDS[a.no].tags.some(t=>has(b,t));
const UP={
 *b016(c,p,e){const t=yield*this.pick(e,'restown','ヨコにする自分のライバーを選ぶ',L(this,e,k=>!k.rest));if(t){t.rest=true;this.say(p,`${this.nm(t)}がヨコになった`)}},
 *b046(c,p){const x=this.p[p];if(!x.field.includes(c))return;const h=x.hand.filter(k=>isL(k)&&lvOf(k)<=5&&share(k,c));if(yield*this.yes(p,`${this.nm(c)}をログに置いて、1枚引き、手札のLv5以下の同じ#のライバーを登場させる？`,h.some(k=>lvOf(k)>3)?1:-1)){this.efLog(c,p);this.draw(p);this.say(p,'このカードをログに置いて、1枚引いた');
   const t=yield*this.pick(p,'revive','手札から登場させるライバーを選ぶ',x.hand.filter(k=>isL(k)&&lvOf(k)<=5&&share(k,c)),0);if(t)yield*this.enter(t)}},
 *b063(c,p){yield*set3.call(this,p)}};
function*set3(p){const r=yield*this.look(p,3,()=>true,'セットエリアに置くカードを選ぶ','set');this.bottom(p,r.t);this.rule()}
function*take3(p,f,prompt){const r=yield*this.look(p,3,f,prompt,'hand');this.bottom(p,r.t);this.rule()}
function*eff(p,prompt,cs,min=1){const t=yield*this.pick(p,'kill',prompt,cs,min);if(t&&this.efLog(t,p))this.say(p,`${this.nm(t)}をログに置いた`);return t}
function*back(p,prompt,cs,min=1){const t=yield*this.pick(p,'kill',prompt,cs,min);if(t){this.bounce(t);this.say(p,`${this.nm(t)}を手札に戻した`)}}
function*topHand(p){const t=yield*this.pick(p,'give','デッキの上に置く手札を選ぶ',this.p[p].hand);if(t){this.out(t);this.p[p].deck.push(t)}}
Object.assign(ENTER,{
 *b003(c,p){yield*take3.call(this,p,k=>has(k,'弾丸'),'手札に加える#弾丸のカードを選ぶ')},
 *b009(c,p){if(['家長むぎ','伏見ガク','夕陽リリ'].every(n=>this.p[p].log.some(k=>isL(k)&&nameOf(k)===n))){c.allc=true;this.say(p,`${this.nm(c)}がすべての色を得た！`,'hit')}},
 *b011(c,p,e){const d=(yield*this.ask(p,'declare','宣言する色を選ぶ',[...COLS].map(k=>({label:CN[k],v:k}))))[0].v;this.say(p,`{{c:${d}}}を宣言`);if((yield*this.flip(e,p))===d){this.untap(c);c.mod+=2000;this.say(p,'的中！ タテになって+2000','hit')}},
 *b012(c,p){yield*take3.call(this,p,k=>has(k,'お嬢様')||has(k,'ふわふわ'),'手札に加える#お嬢様か#ふわふわのカードを選ぶ')},
 *b014(c,p,e){const g=L(this,e,k=>k.rest&&lvOf(k)<=2),t=yield*this.pick(p,'sac','ログに置く自分のライバーを選ぶ（相手のLv2以下のヨコをログへ）',L(this,p,k=>k!==c),0,{val:Math.max(-9,...g.map(k=>lvOf(k)*1.2+1.5))});if(t){this.efLog(t,p);this.say(p,`${this.nm(t)}をログに置いた`);yield*eff.call(this,p,'ログに置く相手ライバーを選ぶ',L(this,e,k=>k.rest&&lvOf(k)<=2))}},
 *b020(c,p){this.untap(c);c.mod+=2000;this.say(p,`${this.nm(c)}を+2000`)},
 *b026(c,p){const n=this.p[p].niji.length>=6?3:1,r=yield*this.ask(p,'revive',`ログからヨコで登場させるLv1以下の#ふわふわを${n>1?n+'枚まで':''}選ぶ`,this.p[p].log.filter(k=>isL(k)&&lvOf(k)<=1&&has(k,'ふわふわ')).map(k=>({card:k.id,c:k})),0,n);for(const k of r)yield*this.enter(k.c,true)},
 *b033(c,p){const t=yield*this.pick(p,'sac','デッキの下に置く#ゲーマーのイベントを選ぶ（1枚引く）',this.p[p].log.filter(k=>CARDS[k.no].type==='E'&&has(k,'ゲーマー')),0,{val:9});if(t){this.bottom(p,[t]);this.draw(p);this.say(p,`ログの${this.nm(t)}をデッキの下に置いて、1枚引いた`)}},
 *b036(c,p){if(this.rev3(p).l.some(v=>v!==3)&&this.p[p].field.includes(c)){this.efLog(c,p);this.say(p,`Lv3以外があったので、${this.nm(c)}はログへ`)}},
 *b038(c,p,e){if(this.rev3(p).same){yield*this.flip(e,p);const t=yield*this.pick(p,'color7','すべての色を得る#勝負師ライバーを選ぶ',L(this,p,k=>has(k,'勝負師')));if(t){t.allc=true;this.say(p,`${this.nm(t)}がすべての色を得た！`,'hit')}}},
 *b039(c,p,e){if(this.rev3(p).same)yield*this.revive(p,'ヨコで登場させるLv3以下の#勝負師を選ぶ',d=>d.lv<=3&&d.tags.includes('勝負師'),true);else yield*this.flip(e,p)},
 *b040(c,p){if(this.p[p].log.length>=20){yield*this.judge(c,p,true,true)}},
 *b043(c,p){const k=yield*this.spin(p);if(k){const t=yield*this.pick(p,'take','手札に加える「霊の導き」を選ぶ',this.p[p].log.filter(z=>nameOf(z)==='霊の導き').slice(0,1),0);if(t){this.out(t);this.p[p].hand.push(t);this.say(p,'「霊の導き」を手札に加えた')}}},
 *b047(c,p){const t=yield*this.pick(p,'sac','ログに置く手札を選ぶ（デッキの上3枚から同じ#を探す）',this.p[p].hand,0,{val:3});if(t){this.toLog(t);this.say(p,`手札の${this.nm(t)}をログに置いた`);yield*take3.call(this,p,k=>share(k,c),'手札に加える同じ#のカードを選ぶ')}},
 *b049(c,p){const r=yield*this.look(p,3,()=>true,'手札に加えるカードを選ぶ','hand',1);this.rule();const t=yield*this.pick(p,'give','ログに置くカードを選ぶ',r.t);if(t){this.toLog(t);this.say(p,`${this.nm(t)}をログに置いた`)}this.rule()},
 *b050(c,p,e){const k=yield*this.flip(e,p);if(k&&this.col(c).includes(k)){yield*this.look(p,2,()=>true,'手札に加えるカードを選ぶ','hand',1);this.rule()}},
 *b051(c,p){if(this.rev3(p).l.every(v=>v===3)){this.draw(p);c.mod+=4000;this.say(p,'1枚引いて+4000','hit')}},
 *b073(c,p){const x=this.p[p],t=yield*this.pick(p,'take','デッキから「学園の保健室」を手札に加える',x.deck.filter(k=>nameOf(k)==='学園の保健室').slice(0,1),0);if(t){this.out(t);x.hand.push(t);this.say(p,'「学園の保健室」を手札に加えた')}this.shuf(x.deck);this.rule()},
 *b074(c,p){if(['篠宮ゆの','城瀬いすみ','花籠つばさ'].every(n=>this.p[p].log.some(k=>isL(k)&&nameOf(k)===n))){c.allc=true;this.say(p,`${this.nm(c)}がすべての色を得た！`,'hit')}},
 *b079(c,p){yield*take3.call(this,p,k=>CARDS[k.no].type==='E'||nameOf(k)==='卯月コウ','手札に加えるイベントか「卯月コウ」を選ぶ')},
 *b099(c,p,e){const k=yield*this.flip(e,p);if(k&&this.col(c).includes(k)){c.mod+=3000;this.say(p,`${this.nm(c)}を+3000`)}},
 *b102(c,p,e){const g=L(this,e,k=>lvOf(k)<=1),t=yield*this.pick(p,'sac','ログに置く自分の#特異性ライバーを選ぶ（相手のLv1以下を手札に戻す）',L(this,p,k=>k!==c&&has(k,'特異性')),0,{val:g.length?2.5:-9});if(t){this.efLog(t,p);this.say(p,`${this.nm(t)}をログに置いた`);yield*back.call(this,p,'手札に戻す相手ライバーを選ぶ',L(this,e,k=>lvOf(k)<=1))}},
 *b104(c,p){const t=yield*this.pick(p,'sac','ログに置く手札を選ぶ（タテにして+2000）',this.p[p].hand,0,{val:c.rest?6:1.5});if(t){this.toLog(t);this.say(p,`手札の${this.nm(t)}をログに置いた`);this.untap(c);c.mod+=2000;this.say(p,`${this.nm(c)}を+2000`)}},
 *b105(c,p){this.draw(p);yield*topHand.call(this,p);this.say(p,'1枚引いて、手札1枚をデッキの上に置いた')},
 *b109(c,p,e){for(const k of[...this.p[e].field])this.efLog(k,p);c.mod+=3e12;c.safe=true;this.say(p,'相手のライバーをすべてログに置き、パワー+3兆！','hit')},
 *b110(c,p){yield*this.arrange(p,this.top(p,5));this.say(p,'デッキの上5枚を並べ替えた')},
 *b112(c,p){const r=yield*this.look(p,3,()=>true,'手札に加えるカードを選ぶ','hand',1);this.rule();const t=yield*this.pick(p,'take','デッキの上に置くカードを選ぶ',r.t);this.bottom(p,r.t.filter(k=>k!==t))},
 *b114(c,p,e){if(this.allUp(e))yield*back.call(this,p,'手札に戻す相手ライバーを選ぶ',L(this,e,k=>lvOf(k)<=1))},
 *b115(c,p){const k=this.p[p].deck.at(-1);this.mill(p);if(isL(k)&&lvOf(k)<=2&&share(k,c))yield*this.enter(k)}});
const winUntap=(f,pr)=>function*(c,p){const t=yield*this.pick(p,'untap',pr,L(this,p,k=>k.rest&&f(k)));if(t){this.untap(t);this.say(p,`${this.nm(t)}をタテにした`)}};
WIN.b008=winUntap(k=>has(k,'弾丸')&&nameOf(k)!=='剣持刀也','タテにする#弾丸ライバーを選ぶ');
const CALLOK={
 *b045(c,p){const f=k=>k!==c&&k.rest&&lvOf(k)<=5&&share(k,c),o=L(this,p,f);if(!this.p[p].field.includes(c)||!o.length)return;if(yield*this.yes(p,`${this.nm(c)}をログに置いて、同じ#のライバー1枚をタテにする？`,Math.max(...o.map(lvOf))-3)){this.efLog(c,p);this.say(p,'このカードをログに置いた');yield*winUntap(k=>f(k),'タテにするライバーを選ぶ').call(this,c,p)}},
 *b068(c,p){if(c.once.c)return;c.once.c=1;yield*winUntap(k=>has(k,'学園')&&nameOf(k)!=='篠宮ゆの','タテにする#学園ライバーを選ぶ').call(this,c,p)},
 *b072(c,p,e){if(c.once.c)return;c.once.c=1;yield*this.flip(e,p);yield*this.flip(e,p)},
 *b075(c,p){if(c.once.c)return;c.once.c=1;yield*this.revive(p,'登場させるLv0の#学園ライバーを選ぶ',d=>!d.lv&&d.tags.includes('学園'))},
 *b078(c,p){if(c.once.c)return;const t=yield*this.pick(p,'reuse','ログの「学園の校章」を発動する？',this.p[p].log.filter(k=>nameOf(k)==='学園の校章').slice(0,1),0);if(t){c.once.c=1;yield*this.fire(p,t);this.bottom(p,[t])}},
 *b097(c,p){if(!this.p[p].field.includes(c))return;if(yield*this.yes(p,`${this.nm(c)}を手札に戻して、デッキの上3枚から#特異性ライバーを登場させる？`,1)){this.bounce(c);this.say(p,`${this.nm(c)}を手札に戻した`);
  const r=yield*this.look(p,3,k=>isL(k)&&lvOf(k)<=4&&has(k,'特異性'),'ヨコで登場させるライバーを選ぶ','enterR');this.bottom(p,r.t);this.rule()}}};
const four=tag=>function*(c,p,e){if(this.p[p].log.filter(k=>isL(k)&&has(k,tag)).length>=4){yield*this.flip(e,p)}};
const DEATH={b007:four('弾丸'),b067:four('学園'),*b095(c,p,e,w){if(w&&this.p[e].field.includes(w)&&(yield*this.yes(p,`勝った${this.nm(w)}を相手の手札に戻す？`,1))){this.bounce(w);this.say(p,`${this.nm(w)}を手札に戻した`)}}};
function*DEATH2(c,p){const t=yield*this.pick(p,'reuse','ログから発動するLv3以下の#ゲーマーのイベントを選ぶ',this.p[p].log.filter(k=>CARDS[k.no].type==='E'&&lvOf(k)<=3&&has(k,'ゲーマー')),0);if(t){yield*this.fire(p,t);if(this.p[p].log.includes(t))this.bottom(p,[t])}}
const OWNLOG={*b019(c,p,e){const t=yield*this.pick(p,'freeze','ヨコにして、起き上がらなくする相手ライバーを選ぶ',L(this,e));if(t){t.rest=t.frz=true;this.say(p,`${this.nm(t)}をヨコにした。次のスタートでタテにならない`)}},
 *b113(c,p,e){yield*back.call(this,p,'手札に戻す相手のLv1以下のライバーを選ぶ',L(this,e,k=>lvOf(k)<=1),0)}};
const endUp=n=>function*(c,p){yield*winUntap(k=>lvOf(k)<=1&&nameOf(k)===n,`タテにする「${n}」を選ぶ`).call(this,c,p)};
const END={b065:endUp('魔界ノりりむ'),b081:endUp('卯月コウ'),*b083(c,p){yield*set3.call(this,p)}};
const STG={*b119(p){yield*this.look(p,3,k=>has(k,'特異性'),'手札に加える#特異性のカードを選ぶ','hand');this.rule();yield*topHand.call(this,p);this.say(p,'手札1枚をデッキの上に置いた')},*b120(p){this.draw(p);yield*topHand.call(this,p);this.say(p,'1枚引いて、手札1枚をデッキの上に置いた')}};
const kill6=function*(p,e){yield*eff.call(this,p,'ログに置くパワー6000以下の相手ライバーを選ぶ',L(this,e,k=>this.pw(k)<=6000))};
Object.assign(EVENT,{
 *b027(p,e){yield*frz.call(this,p,L(this,e,k=>k.rest))},
 *b028(p){const x=this.p[p];if(x.log.length<20){this.say(p,'ログが20枚未満なので、何も起きない');return}let n=4;for(const nm of['でびでび・でびる','鷹宮リオン']){const t=yield*this.pick(p,'revive',`登場させる「${nm}」を選ぶ（残りLv${n}まで）`,x.log.filter(k=>isL(k)&&nameOf(k)===nm&&lvOf(k)<=n),0);if(t){n-=lvOf(t);yield*this.enter(t)}}},
 *b053(p,e){const t=yield*this.pick(p,'mute','動けなくする相手ライバーを選ぶ',L(this,e));if(t){t.mod-=2000;t.mute=t.noAtk=t.noBlk=true;this.say(p,`${this.nm(t)}は-2000。このターン動けない`)}},
 *b054(p,e){const all=[...L(this,e),...L(this,p)],df=(a,b)=>this.pw(a)!==this.pw(b),o=all.filter(a=>all.some(b=>df(a,b)));const a=yield*this.pick(p,'duelA','憑依バトル：1枚目のライバーを選ぶ',o);if(!a)return;const b=yield*this.pick(p,'duelB',`憑依バトル：2枚目を選ぶ（${this.nm(a)} ${this.pw(a)}とパワーが違うもの）`,all.filter(k=>k!==a&&df(a,k)),1,{a:a.id});const t=this.pw(a)<this.pw(b)?a:b;if(this.efLog(t,p))this.say(p,`${this.nm(t)}をログに置いた`)},
 *b055(p){const k=yield*this.spin(p);if(k&&isL(k)&&nameOf(k)==='椎名唯華')yield*this.enter(k)},
 *b056(p){const t=this.top(p,3),c=yield*this.pick(p,'revive','登場させるLv3以下の#勝負師ライバーを選ぶ',t.filter(k=>isL(k)&&this.dlv(k)<=3&&has(k,'勝負師')),0,{show:t.map(k=>k.no)});if(c)yield*this.enter(c);yield*this.arrange(p,t.filter(k=>k!==c));this.rule()},
 *b057(p,e){yield*this.flip(e,p);yield*this.revive(p,'登場させるLv2以下の#オカルトライバーを選ぶ',d=>d.lv<=2&&d.tags.includes('オカルト'))},
 *b058(p,e){yield*kill6.call(this,p,e);if(this.rev3(p).same)yield*kill6.call(this,p,e)},
 *b059(p,e){const r=yield*this.ask(p,'kill3','ログに置く相手ライバーを3枚選ぶ',L(this,e).map(k=>({card:k.id,c:k})),3,3);for(const k of r)if(this.efLog(k.c,p))this.say(p,`${this.nm(k.c)}をログに置いた`)},
 *b086(p){if(L(this,p,k=>['卯月コウ','魔界ノりりむ'].includes(nameOf(k))).length)yield*set3.call(this,p)},
 *b087(p){const t=yield*this.pick(p,'color7','すべての色を得る#学園ライバーを選ぶ',L(this,p,k=>has(k,'学園')));if(t){t.allc=true;this.say(p,`${this.nm(t)}がすべての色を得た！`,'hit')}},
 *b088(p,e){const s=this.p[p].set;if(s&&isL(s)&&lvOf(s)<=5&&has(s,'カーニバル')){const t=yield*this.pick(p,'revive','セットエリアから登場させるライバーを選ぶ',[s],0);if(t)yield*this.enter(t)}yield*this.flip(p,e)},
 *b117(p){this.draw(p,3);const h=this.p[p].hand,r=yield*this.ask(p,'order','デッキに戻す手札を3枚選ぶ（上に置きたい順）',h.map(c=>({card:c.id,c})),3,3,{all:true,back:true});const w=(yield*this.ask(p,'where','どこに置く？',[{label:'デッキの上',v:0},{label:'デッキの下',v:1}],1,1,{cs:r.map(k=>k.c),back:true}))[0].v,a=r.map(k=>k.c);for(const c of a)this.out(c);if(w)this.p[p].deck.unshift(...a.reverse());else this.p[p].deck.push(...a.reverse())},
 *b118(p,e){const n=v=>L(this,e,k=>lvOf(k)===v).length,h=this.p[p].hand.filter(k=>lvOf(k)<=3),t=yield*this.pick(p,'sweep','ログに置く手札を選ぶ（同じLvの相手ライバーがすべて手札に戻る）',h,0,{n:[0,1,2,3].map(n)});if(t){this.toLog(t);this.say(p,`手札の${this.nm(t)}をログに置いた`);const o=L(this,e,k=>lvOf(k)===lvOf(t));for(const k of o)this.bounce(k);this.say(p,`Lv${lvOf(t)}の相手ライバー${o.length}枚を手札に戻した`)}}});
const mute=function*(p,e){const t=yield*this.pick(p,'mute','カラーコールを封じる相手ライバーを選ぶ',L(this,e));if(t){t.mute=true;this.say(p,`${this.nm(t)}は、このターンカラーコールできない`)}};
// チャンネルのトリガー
const CHT={
 *'BP01-001'(p,e){yield*frz.call(this,p,L(this,e,k=>k.rest))},
 *'BP01-002'(p){const x=this.p[p],t=yield*this.pick(p,'revive','デッキから登場させるLv1以下の「でびでび・でびる」を選ぶ',x.deck.filter((k,i,a)=>isL(k)&&lvOf(k)<=1&&nameOf(k)==='でびでび・でびる'&&a.findIndex(z=>z.no===k.no)===i),0);if(t)yield*this.enter(t);this.shuf(x.deck);this.rule()},
 *'BP01-031'(p,e){if(this.rev3(p).same)yield*eff.call(this,p,'ログに置く相手ライバーを選ぶ',L(this,e,k=>k.rest&&this.pw(k)<=8000))},
 *'BP01-032'(p){yield*this.spin(p)},*'BP01-122'(p){yield*this.spin(p)},
 *'BP01-061'(p){const t=yield*this.pick(p,'revive','ログの「学園の保健室」を登場させる？',this.p[p].log.filter(k=>nameOf(k)==='学園の保健室').slice(0,1),0,{stage:true});if(t)this.stageIn(p,t)},
 *'BP01-062'(p){const t=yield*this.pick(p,'take','セットエリアに置く「リゼ・ヘルエスタ」を選ぶ',this.p[p].log.filter(k=>isL(k)&&[4,5].includes(lvOf(k))&&nameOf(k)==='リゼ・ヘルエスタ'),0);if(t){this.setCard(p,t);this.say(p,`${this.nm(t)}をセットした`)}},
 *'BP01-091'(p){yield*this.revive(p,'ヨコで登場させるLv2以下の#特異性ライバーを選ぶ',d=>d.lv<=2&&d.tags.includes('特異性'),true)},
 'BP01-092':mute,
 *'BP01-121'(p,e){const t=yield*this.pick(p,'mute','動けなくする、橙を持たない相手ライバーを選ぶ',L(this,e,k=>!this.col(k).includes('O')));if(t){t.mute=t.noAtk=true;this.say(p,`${this.nm(t)}は、このターン攻撃とカラーコールができない`)}}};
// チャンネルの起動メイン効果
const CHA={
 'BP01-001':{can(x){return x.field.some(k=>!k.rest&&has(k,'弾丸')&&nameOf(k)!=='剣持刀也')&&x.field.some(k=>nameOf(k)==='剣持刀也')},*run(x,p,e){const a=yield*this.pick(p,'give','ヨコにする#弾丸ライバーを選ぶ',x.field.filter(k=>!k.rest&&has(k,'弾丸')&&nameOf(k)!=='剣持刀也'));a.rest=true;this.say(p,`${this.nm(a)}をヨコにした`);const n=this.pw(a),t=yield*this.pick(p,'buff',`+${n}する「剣持刀也」を選ぶ`,x.field.filter(k=>nameOf(k)==='剣持刀也'));t.mod+=n;this.say(p,`${this.nm(t)}を+${n}`);yield*this.flip(p,e)}},
 'BP01-031':{can(x){return x.hand.some(k=>nameOf(k)==='熱き勝負師たち')},*run(x,p){this.stageIn(p,x.hand.find(k=>nameOf(k)==='熱き勝負師たち'))}},
 'BP01-061':{can(x,p){return x.hand.length>0},*run(x,p,e){const t=yield*this.pick(p,'give','ログに置く手札を選ぶ',x.hand);this.toLog(t);this.say(p,`手札の${this.nm(t)}をログに置いた`);yield*this.flip(e,p)}},
 'BP01-062':{can(x){return!!x.set},*run(x,p){const s=x.set;this.out(s);x.hand.push(s);const t=yield*this.pick(p,'setm','セットする手札を選ぶ',x.hand);this.setCard(p,t);this.say(p,'セットしたカードを入れ替えた')}},
 'BP01-092':{can(x){return x.field.some(k=>nameOf(k)==='夜見れな')},*run(x,p){const t=yield*this.pick(p,'give','デッキの下に置く「夜見れな」を選ぶ',x.field.filter(k=>nameOf(k)==='夜見れな'));const n=lvOf(t);this.bottom(p,[t]);this.say(p,`${this.nm(t)}をデッキの下に置いた`);const k=x.deck.at(-1);this.mill(p);if(isL(k)&&lvOf(k)===n+1&&share(k,t)){this.say(p,'マジック成功！','hit');yield*this.enter(k)}}}};
