// ルール処理。乱数の種と「選択の記録」だけで対戦全体を再現できる。
// 1手戻す＝記録を短くして再生。オンライン化＝この記録を2人で共有する。
const COLS='ROYGBIV',CN={R:'赤',O:'橙',Y:'黄',G:'緑',B:'青',I:'藍',V:'紫'};
class Over extends Error{}
// 効果ではない見出し。イベントは、コストを払って使った時に別に知らせる
const NOFX=['ライバーを登場','ステージを使用','イベントを使用','イベント','攻撃','カラーコール'];
// 記録の印を普通の文字に戻す（選択の案内文用）
const plain=t=>String(t).replace(/\{\{([\w-]+)\}\}/g,(m,n)=>CARDS[n]?CARDS[n].name+(CARDS[n].lv===''?'':`(Lv${CARDS[n].lv})`):m);
class Game{
 constructor(o){this.o=o;this.s=o.seed>>>0;this.turn=0;this.log=[];this.q=[];this.nid=1;this.over=null;this.phase='準備';this.fxEv=[];this.paid=[]; // paid＝今使っているカードのコストにした札（画面の目印用）。fxEv＝画面の演出用。観戦にも出るので、カード番号は場に出た・使った・発動した公開カードだけを入れる
  this.p=[0,1].map(i=>({i,...(d=>typeof d==='string'?{ch:d+'-001',name:DECKS[d].name}:{ch:d.ch,name:d.name})(o.decks[i]),calls:0,hand:[],field:[],set:null,stage:null,log:[],niji:[],once:{},under:[],turns:0,
   deck:this.shuf((typeof o.decks[i]==='string'?DECKS[o.decks[i]].main:o.decks[i].main).map(no=>this.mk(no,i))),line:this.shuf([...COLS]).map(c=>({c,up:false}))}));
  this.g=this.main();this.req=null;this.step()}
 rnd(){let t=this.s=this.s+0x6D2B79F5>>>0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
 shuf(a){for(let i=a.length-1;i>0;i--){const j=this.rnd()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
 mk(no,o){return{id:this.nid++,no,o,rest:false,mod:0,once:{},under:[],born:0,frz:false,mute:false,bmod:0}}
 step(a){try{const r=this.g.next(a);this.req=r.done?null:r.value}catch(e){if(!(e instanceof Over))throw e;this.req=null}}
 answer(a){const r=this.req;if(!r)throw Error('no request');
  if(!Array.isArray(a)||(r.ok?!r.ok(a):a.length<r.min||a.length>r.max)||new Set(a).size!==a.length||a.some(i=>!r.opts[i]))throw Error('不正な選択');
  this.step(a)}
 // 記録。{{カード番号}} {{c:色}} {{P:席}} は画面側でカード名・色・あなた/相手に変える。g＝何のカードの何の効果か
 say(p,t,k=''){const s=this.src;if(k==='none'){if(s?.ev)s.ev.none=true}else if(s?.lazy)this.fxUp();this.log.push({p,t,k,turn:this.turn,g:s||null})}
 // 効果の発動を画面に知らせる。lazy＝条件を満たさず終わることがある効果。最初の記録が出た時に知らせる。ev.none＝何も起きなかった
 fxUp(){const s=this.src;s.lazy=false;this.fxEv.push(s.ev={t:'fx',p:s.p,no:s.no,why:s.why,log:s.lg||this.lgs(s.p,s.no)})}
 // ログを参照する効果の時だけ、その時点のログ（公開情報）を控える。画面の枚数表示用
 lgs(p,no){return logOf(no)?this.p[p].log.map(c=>c.no):null}
 *as(p,no,why,gen,loud){const o=this.src,n=this.log.length;this.src={id:this.gid=(this.gid||0)+1,p,no,why,lazy:!NOFX.includes(why)};if(this.src.lazy)this.src.lg=this.lgs(p,no);if(loud&&this.src.lazy)this.fxUp();const v=yield*gen;if(loud&&this.log.length===n)this.say(p,'何も起きなかった（対象なし、または使わなかった）','none');this.src=o;return v}
 note(p,no,why,t,k){const o=this.src;this.src={id:this.gid=(this.gid||0)+1,p,no,why,lazy:true};this.say(p,t,k);this.src=o}
 nm(c){return `{{${c.no}}}`}
 col(c){return c.allc?COLS:CARDS[c.no].col}
 pw(c){let v=CARDS[c.no].pw+c.mod+c.bmod;const f=this.p[c.o].field;if(!f.includes(c))return v;const d=CARDS[c.no],T=d.tags.includes('特異性');
  for(const k of f){const x=CARDS[k.no].fx;if(k!==c&&x==='b100'&&c.o===this.act)v+=1000;if(x==='b106'&&c.o!==this.act&&k.rest&&T&&d.name!=='獅子堂あかり')v+=1000}
  if(d.fx==='b101'&&f.some(k=>CARDS[k.no].lv>=3&&CARDS[k.no].tags.includes('特異性')))v+=2000;return v}
 win(w,why){this.src=null;this.over={w,why};this.req=null;this.say(w,why,'over');throw new Over}
 // ---- ルール処理
 rule(){for(const x of this.p)if(x.niji.length>=7)this.win(1-x.i,'相手のにじエリアに7色そろった');
  const z=this.p.filter(x=>!x.deck.length);if(z.length){const[a,b]=this.p.map(x=>x.niji.length);
   if(a!==b)this.win(a<b?0:1,`デッキ切れ。自分のにじエリアの枚数が少ない方の勝ち（${a}枚と${b}枚）`);
   this.win(1-z[0].i,'デッキ切れ。にじエリアが同数なので、デッキが0枚の側の負け')}}
 draw(p,n=1){const x=this.p[p];let k=0;while(n-->0){x.hand.push(x.deck.pop());k++;this.rule()}return k}
 fill(p){const n=5-this.p[p].hand.length;if(n>0){this.draw(p,n);this.say(p,`手札が5枚になるまで${n}枚引いた`)}}
 out(c){const x=this.p[c.o];for(const z of['hand','field','log','deck']){const i=x[z].indexOf(c);if(i>=0){x[z].splice(i,1);return z}}
  for(const z of['set','stage'])if(x[z]===c){x[z]=null;return z}
  const i=x.under.indexOf(c);if(i>=0)x.under.splice(i,1)}
 clean(c){c.rest=c.frz=c.mute=c.noAtk=c.noBlk=c.allc=c.safe=false;c.mod=c.bmod=0;c.once={};c.born=0}
 toLog(c){this.out(c);const u=c.under;c.under=[];this.clean(c);this.p[c.o].log.push(c,...u)}
 // 効果でログに置く。by＝効果の持ち主
 efLog(c,by){const p=c.o,z=this.p[p].field.includes(c);if(z&&c.safe&&by!==p){this.say(p,`${this.nm(c)}は相手の効果でログに置かれない`);return false}
  this.toLog(c);if(z&&by===p){const f=CARDS[c.no].fx;if(OWNLOG[f])this.push(p,()=>OWNLOG[f].call(this,c,p,1-p),'自分の効果でログに置かれた時',c.no)}return true}
 bounce(c){this.out(c);const u=c.under;c.under=[];this.clean(c);this.p[c.o].hand.push(c);this.p[c.o].log.push(...u)}
 setCard(p,c){const x=this.p[p];if(x.set&&x.set!==c)this.toLog(x.set);this.out(c);this.clean(c);x.set=c}
 stageIn(p,c){const x=this.p[p];if(x.stage)this.toLog(x.stage);this.out(c);this.clean(c);x.stage=c;this.say(p,`${this.nm(c)}をステージに置いた`)}
 top(p,n){return this.p[p].deck.slice(-n).reverse()}
 dlv(c){return CARDS[c.no].fx==='b048'?3:CARDS[c.no].lv}
 rev3(p){const t=this.top(p,3),l=t.map(c=>this.dlv(c));this.bottom(p,t);const same=t.length>1&&l.every(v=>v===l[0]);this.say(p,`公開：${t.map((c,i)=>this.nm(c)+(l[i]!==CARDS[c.no].lv?`(Lv${l[i]}扱い)`:'')).join(' ')}${same?'。すべて同じLv！':''}`);return{l,same}}
 *yes(p,prompt,val,x={}){const r=yield*this.ask(p,'yes',prompt,[{label:'使わない',v:0},{label:'使う',v:1}],1,1,{val,...x});return r[0].v}
 *look(p,n,f,prompt,to,min=0){const t=this.top(p,n),c=yield*this.pick(p,to==='enter'?'revive':'take',prompt,t.filter(f),min,{show:t.map(k=>k.no)});
  if(c){if(to==='hand'){this.out(c);this.p[p].hand.push(c);this.say(p,min?'見たカードから1枚を手札に加えた':`${this.nm(c)}を手札に加えた`)}else if(to==='set'){this.setCard(p,c);this.say(p,'デッキから1枚セットした')}else yield*this.enter(c,to==='enterR')}
  return{t:t.filter(k=>k!==c),c}}
 *arrange(p,cs,both=true){if(!cs.length)return;let a=cs;if(cs.length>1)a=(yield*this.ask(p,'order','並べ替え：上に置きたい順に選ぶ',cs.map(c=>({card:c.id,c})),cs.length,cs.length,{all:true,show:cs.map(c=>c.no)})).map(k=>k.c);
  let w=0;if(both)w=(yield*this.ask(p,'where','どこに置く？',[{label:'デッキの上',v:0},{label:'デッキの下',v:1}],1,1,{cs:a}))[0].v;
  for(const c of a){this.out(c);this.clean(c)}if(w)this.p[p].deck.unshift(...[...a].reverse());else this.p[p].deck.push(...[...a].reverse())}
 *fire(p,c){yield*this.as(p,c.no,'イベント',(function*(){this.fxEv.push({t:'use',p,no:c.no});this.fxUp();this.say(p,'効果で発動','act');yield*EVENT[CARDS[c.no].fx].call(this,p,1-p,c)}).call(this))}
 *spin(p){const x=this.p[p];this.shuf(x.deck);const c=x.deck[x.deck.length-1];this.mill(p);const d=CARDS[c.no];if(d.type==='E'&&d.tags.includes('ゲーマー')){yield*this.fire(p,c);return null}return c}
 bottom(p,cs){for(const c of cs){this.out(c);const u=c.under;c.under=[];this.clean(c);this.p[p].deck.unshift(c,...u)}}
 mill(p){const c=this.p[p].deck.pop();this.p[p].log.push(c);this.say(p,`デッキの上の${this.nm(c)}をログに置いた`);this.rule()}
 allUp(p){return this.p[p].line.every(c=>c.up)}
 push(p,f,why,no,loud){this.q.push({p,f,why,no,loud})}
 *check(){this.rule();while(this.q.length){let i=this.q.findIndex(e=>e.p===this.act);if(i<0)i=0;const e=this.q.splice(i,1)[0];if(e.no)yield*this.as(e.p,e.no,e.why,e.f(),e.loud);else yield*e.f();this.rule()}}
 // ---- 選択
 *ask(p,kind,prompt,opts,min=1,max=1,x={}){prompt=plain(prompt);max=Math.min(max,opts.length);min=Math.min(min,max);if(!opts.length)return[];
  if(min===opts.length&&!x.all)return opts;const a=yield{p,kind,prompt,opts,min,max,...x};return a.map(i=>opts[i])}
 *pick(p,kind,prompt,cs,min=1,x){const r=yield*this.ask(p,kind,prompt,cs.map(c=>({card:c.id,c})),min,1,x);return r[0]?.c}
 *flip(p,by,kind='flip'){ // p側の裏の色を by が選んでめくる
  const x=this.p[p],o=x.line.map((c,i)=>({color:i,p,c})).filter(e=>!e.c.up);
  const r=yield*this.ask(by,kind,by===p?'めくる自分の色を選ぶ':'めくる相手の色を選ぶ',o);if(r[0])this.up(p,r[0].c);return r[0]?.c.c}
 up(p,k){if(k.up)return;k.up=true;this.fxEv.push({t:'flip',p,c:k.c});this.say(p,`{{P:${p}}}の色がめくれた {{c:${k.c}}}`,'color');
  if(p!==this.act&&CARDS[this.p[p].ch].trig.includes(k.c))this.push(p,()=>this.trigger(p,k.c),`トリガー(${CN[k.c]})`,this.p[p].ch,1)}
 *trigger(p,c){const e=1-p;
  const ch=this.p[p].ch.replace('-001','');if(CHT[this.p[p].ch]){yield*CHT[this.p[p].ch].call(this,p,e);return}
  switch(ch){
  case'SD01':{const t=yield*this.pick(p,'mute','トリガー：カラーコールを封じる相手ライバーを選ぶ',this.p[e].field);if(t){t.mute=true;this.say(p,`${this.nm(t)}は、このターンカラーコールできない`)}break}
  case'SD02':this.mill(p);if(this.p[p].log.length>=20){const t=yield*this.pick(p,'kill','トリガー：ログに置く相手ライバーを選ぶ',this.p[e].field.filter(c=>this.pw(c)<=4000));if(t&&this.efLog(t,p))this.say(p,`${this.nm(t)}をログに置いた`)}break;
  case'SD03':this.fill(p);break;
  case'SD04':yield*this.flip(e,p)}}
 untap(c){if(!c.rest)return;c.rest=false;const p=c.o;
  if(CARDS[c.no].fx==='upDraw')this.push(p,function*(){this.draw(p);this.say(p,'1枚引いた')}.bind(this),'タテになった時',c.no);
  if(CARDS[c.no].fx==='upFlip')this.push(p,function*(){yield*this.flip(1-p,p)}.bind(this),'タテになった時',c.no);
  const f=CARDS[c.no].fx;if(UP[f])this.push(p,()=>UP[f].call(this,c,p,1-p),'タテになった時',c.no)}
 *enter(c,rest=false){const x=this.p[c.o];
  if(x.field.length>=5){const t=yield*this.pick(c.o,'over5','フィールドは5枚まで。ログに置くライバーを選ぶ',x.field);this.toLog(t);this.say(c.o,`${this.nm(t)}をログに置いて場所を空けた`)}
  this.out(c);this.clean(c);c.rest=rest;c.born=this.turn;x.field.push(c);this.fxEv.push({t:'enter',id:c.id,p:c.o,no:c.no,ef:!(this.src?.no===c.no&&this.src.why==='ライバーを登場')});
  this.say(c.o,this.src?.no===c.no&&this.src.why==='ライバーを登場'?'登場した':`${this.nm(c)}が${rest?'ヨコで':''}登場`);const f=CARDS[c.no].fx;if(ENTER[f])this.push(c.o,()=>ENTER[f].call(this,c,c.o,1-c.o),'登場時',c.no,1);
  if(x.ch==='BP01-122'&&!x.once.ch&&CARDS[c.no].lv>=5&&CARDS[c.no].tags.includes('ゲーマー')){x.once.ch=1;const p=c.o;this.push(p,function*(){const k=x.deck[x.deck.length-1];this.mill(p);const d=CARDS[k.no];if(d.type==='L'&&['笹木咲','椎名唯華'].includes(d.name)&&(yield*this.yes(p,`${this.nm(k)}を手札に加える？`,1))){this.out(k);x.hand.push(k);this.say(p,`${this.nm(k)}を手札に加えた`)}}.bind(this),'Lv5以上の#ゲーマーが登場した時',x.ch)}}
 *revive(p,prompt,f,rest=false,min=0){const t=yield*this.pick(p,'revive',prompt,this.p[p].log.filter(c=>CARDS[c.no].type==='L'&&f(CARDS[c.no])),min);if(t)yield*this.enter(t,rest)}
 // ---- カラーコール
 *judge(c,p,sp,down){const e=1-p,cc=this.col(c);const r=yield*this.ask(p,'color',`${sp?'SPコール':'カラーコール'}：相手の色を1枚選ぶ（${this.nm(c)}の色：${[...cc].map(k=>CN[k]).join('・')||'なし'}）`,
   this.p[e].line.map((k,i)=>({color:i,p:e,c:k})).filter(k=>!down||!k.c.up),1,1,{src:c.id,cc});if(!r[0])return false;
  const k=r[0].c;this.up(e,k);const ok=cc.includes(k.c);this.fxEv.push({t:'judge',p,no:c.no,c:k.c,ok,sp:!!sp});
  if(ok){this.p[e].line.splice(this.p[e].line.indexOf(k),1);this.p[e].niji.push(k.c);this.fxEv.push({t:'hit',p:e,c:k.c});this.say(p,`${sp?'SPコール':'カラーコール'}成功！ {{c:${k.c}}}が{{P:${e}}}のにじエリアへ（${this.p[e].niji.length}/7）`,'hit')}
  else this.say(p,`${sp?'SPコール':'カラーコール'}失敗。${this.nm(c)}は{{c:${k.c}}}を持たない`,'miss');
  this.rule();return ok}
 *react(p,kind,att,def){const x=this.p[p],o=[];for(const c of x.field){const f=CARDS[c.no].fx;
   if(f==='blocker'&&!c.rest&&c!==def&&!c.noBlk)o.push({card:c.id,c,v:'blk',label:'ブロック'});
   if(kind==='attack'&&f==='guard'&&c.rest&&CARDS[def.no].name!==CARDS[c.no].name)o.push({card:c.id,c,v:'grd',label:'ログに置いて中止'});
   if(kind==='attack'&&c===def&&f==='b015'&&!c.once.atk&&x.field.length>1)o.push({card:c.id,c,v:'sac',label:'ほかの1枚をログに置いて中止'});
   if(kind==='call'&&f==='b085'&&c.rest&&!c.once.s&&x.line.some(k=>!k.up))o.push({card:c.id,c,v:'liz',label:'色を1枚めくらせて中止'})}
  if(kind==='call'&&x.ch==='BP01-002'&&this.p[1-p].calls===1)for(const c of x.field)if(c.rest&&CARDS[c.no].name==='でびでび・でびる')o.push({card:c.id,c,v:'dev',label:'ログに置いて中止'});
  if(kind==='attack'&&def)def.once.atk=1;
  const r=(yield*this.ask(p,'react',kind==='attack'?`${this.nm(att)}が${this.nm(def)}を攻撃。止める？`:`${this.nm(att)}がカラーコール。止める？`,o,0,1,{att:att.id,def:def?.id,call:kind==='call'}))[0];if(!r)return null;
  const c=r.c;if(r.v==='blk'){c.rest=true;this.note(p,c.no,'ブロッカー','ブロックした！','trig');return c}
  yield*this.as(p,r.v==='dev'?x.ch:c.no,kind==='attack'?'攻撃された時':'相手のカラーコール時',(function*(){
   if(r.v==='sac'){const t=yield*this.pick(p,'give','ログに置くライバーを選ぶ',x.field.filter(k=>k!==c));this.efLog(t,p);this.say(p,`${this.nm(t)}をログに置いて、攻撃を中止した`,'trig')}
   else if(r.v==='liz'){c.once.s=1;yield*this.flip(p,1-p);this.say(p,'カラーコールを中止した','trig')}
   else{this.efLog(c,p);this.say(p,`${this.nm(c)}をログに置いて、${kind==='attack'?'バトル':'カラーコール'}を中止した`,'trig')}}).call(this));return'stop'}
 *battle(a,d){const A=this.pw(a),D=this.pw(d);this.fxEv.push({t:'hitb',id:a.id},{t:'hitb',id:d.id});
  this.say(a.o,`バトル：${this.nm(a)} ${A} 対 ${this.nm(d)} ${D}`,'battle');
  const w=A>D?a:D>A?d:null,lose=[a,d].filter(c=>c!==w);
  for(const c of[...lose])if(CARDS[c.no].fx==='b108'&&this.byAtk&&c.o!==this.act&&!c.once.sv){const h=this.p[c.o].hand.filter(k=>CARDS[k.no].tags.includes('特異性'));if(h.length){c.once.sv=1;const t=yield*this.pick(c.o,'sac','獅子堂あかりの代わりにログに置く手札を選ぶ',h,0,{val:5});if(t){this.toLog(t);lose.splice(lose.indexOf(c),1);this.note(c.o,c.no,'ログに置かれる代わりに',`手札の${this.nm(t)}をログに置いた`)}}}
  for(const c of lose)this.toLog(c);a.bmod=d.bmod=0;
  this.say(w?w.o:a.o,w?`${this.nm(w)}の勝ち。${lose[0]?this.nm(lose[0])+'はログへ':''}`:'同じパワーなので、どちらも負け');
  for(const c of lose)if(c.o!==this.act){const p=c.o,f=CARDS[c.no].fx;
   if(f==='deathKuzu')this.push(p,()=>this.revive(p,'登場させるLv0の「葛葉」を選ぶ',x=>x.name==='葛葉'&&!x.lv,false,1),'バトルでログに置かれた時',c.no,1);
   if(f==='deathLook')this.push(p,()=>this.look3(c,p),'バトルでログに置かれた時',c.no);
   if(DEATH[f])this.push(p,()=>DEATH[f].call(this,c,p,1-p,w),'バトルでログに置かれた時',c.no,1);const st=this.p[p].stage,sf=st&&CARDS[st.no].fx;
   if(sf==='b029'&&CARDS[c.no].name==='でびでび・でびる')this.push(p,function*(){const x=this.p[p];if(x.stage!==st||!x.log.includes(c))return;this.out(c);st.under.push(c);this.say(p,`${this.nm(c)}をこのカードの下に置いた（${st.under.length}枚）`);if(st.under.length>=3){this.efLog(st,p);yield*this.revive(p,'ヨコで登場させる「でびでび・でびる」を選ぶ',d=>d.lv<=3&&d.name==='でびでび・でびる',true,1)}}.bind(this),'でびでび・でびるが倒された時',st.no);
   if(sf==='b089'&&CARDS[c.no].tags.includes('学園'))this.push(p,function*(){const x=this.p[p];if(x.stage!==st||!x.log.includes(c))return;if(yield*this.yes(p,`学園の保健室をログに置いて、${this.nm(c)}をヨコで登場させる？`,1)){this.efLog(st,p);yield*this.enter(c,true)}}.bind(this),'#学園ライバーが倒された時',st.no);
   if(this.p[p].ch==='SD03-001'&&!this.p[p].once.ch){this.p[p].once.ch=1;this.push(p,function*(){const x=this.p[p];if(!x.log.includes(c))return;this.out(c);x.under.push(c);this.say(p,`${this.nm(c)}をチャンネルの下に置いた（${x.under.length}枚）`);if(x.under.length>=3){this.bottom(p,[...x.under]);this.say(p,'下のカードをデッキの下に戻した');this.fill(p)}}.bind(this),'ライバーが倒された時',this.p[p].ch)}}
  for(const c of lose)if(CARDS[c.no].fx==='b035')this.push(c.o,()=>DEATH2.call(this,c,c.o),'バトルでログに置かれた時',c.no);
  if(w){const p=w.o,f=CARDS[w.no].fx;if(WIN[f])this.push(p,()=>WIN[f].call(this,w,p),'バトル勝利時',w.no);
   const x=this.p[p];for(const k of x.field){const kf=CARDS[k.no].fx;if(k===w||!CARDS[w.no].tags.includes('弾丸'))continue;
    if(kf==='b023'&&!k.once.w){k.once.w=1;this.push(p,function*(){yield*this.flip(1-p,p)}.bind(this),'ほかの#弾丸がバトルに勝った時',k.no)}
    if(kf==='b021')this.push(p,function*(){const f2=d=>d.name==='剣持刀也'&&d.lv<=4;const T=z=>CARDS[z.no].type==='L'&&f2(CARDS[z.no]),from=x.log.some(T)?x.log:x.hand,hs=from===x.log?x.hand:x.hand.filter(T); // ログに対象がなくても、コストで置く「剣持刀也」自身を対象にできる
     if(!x.field.includes(k)||!hs.length)return;const t=yield*this.pick(p,'sac','伏見ガクと一緒にログに置く手札を選ぶ（「剣持刀也」を復活）',hs,0,{val:Math.max(0,...from.filter(T).map(z=>CARDS[z.no].lv))-.5});if(t){this.toLog(t);this.efLog(k,p);this.say(p,`${this.nm(k)}と手札の${this.nm(t)}をログに置いた`);yield*this.revive(p,'登場させる「剣持刀也」を選ぶ',f2,false,1)}}.bind(this),'ほかの#弾丸がバトルに勝った時',k.no)}
   if(x.stage&&CARDS[x.stage.no].fx==='b030'&&!x.stage.once.w&&CARDS[w.no].tags.includes('弾丸')){x.stage.once.w=1;this.push(p,function*(){this.say(p,`${this.nm(w)}でSPコール`,'act');yield*this.judge(w,p,true,true)}.bind(this),'#弾丸がバトルに勝った時',x.stage.no)}
   if(x.ch==='SD01-001'&&p===this.act&&!x.once.ch){x.once.ch=1;this.push(p,function*(){yield*this.flip(1-p,p)}.bind(this),'自分のライバーがバトルに勝った時',x.ch)}}}
 *look3(c,p){const x=this.p[p],top=x.deck.slice(-3).reverse(),g=CARDS[c.no].tags;this.say(p,`デッキの上${top.length}枚を見た`);
  const t=yield*this.pick(p,'revive','ヨコで登場させるライバーを選ぶ',top.filter(k=>{const d=CARDS[k.no];return d.type==='L'&&d.lv<=2&&d.tags.some(z=>g.includes(z))}),0,{show:top.map(k=>k.no)});
  if(t)yield*this.enter(t,true);this.bottom(p,top.filter(k=>k!==t));this.rule()}
 *attack(a){yield*this.as(a.o,a.no,'攻撃',this.attack2(a));yield*this.check()}
 *attack2(a){const e=1-a.o;let d=yield*this.pick(a.o,'target',`${this.nm(a)} ${this.pw(a)}：攻撃する相手を選ぶ`,this.p[e].field.filter(c=>c.rest),1,{src:a.id});
  a.rest=true;this.fxEv.push({t:'atk',p:a.o,no:a.no,d:d.no});this.say(a.o,`${this.nm(d)}を攻撃`,'act');for(const k of this.p[e].field)if(CARDS[k.no].fx==='b013'&&!k.once.g&&CARDS[d.no].name!=='鷹宮リオン'){k.once.g=1;d.bmod+=1000;this.note(e,k.no,'味方が攻撃された時',`${this.nm(d)}をこのバトル中+1000`)}
  const b=yield*this.react(e,'attack',a,d);if(b){d.bmod=0;if(b==='stop')return;d=b}
  this.byAtk=true;yield*this.battle(a,d);this.byAtk=false}
 *call(c){yield*this.as(c.o,c.no,'カラーコール',this.call2(c));yield*this.check()}
 *call2(c){const p=c.o,e=1-p;c.rest=true;this.p[p].calls++;this.fxEv.push({t:'call',p,no:c.no});
  if(this.p[p].ch==='BP01-091'&&!this.p[p].once.ch&&CARDS[c.no].lv===2&&CARDS[c.no].tags.includes('特異性')){this.p[p].once.ch=1;yield*this.as(p,this.p[p].ch,'Lv2の#特異性がカラーコールした時',this.flip(e,p))}
  const b=yield*this.react(e,'call',c);if(b){if(b!=='stop'){this.byAtk=false;yield*this.battle(c,b)}return}
  if(yield*this.judge(c,p)){const x=this.p[p],f=CARDS[c.no].fx;if(CALLOK[f])this.push(p,()=>CALLOK[f].call(this,c,p,e),'カラーコール成功時',c.no);
   if(f==='callUp'&&!c.once.c)this.push(p,function*(){if(!this.allUp(e))return;c.once.c=1;const t=yield*this.pick(p,'untap','タテにするライバーを選ぶ',x.field.filter(k=>k.rest&&CARDS[k.no].name!=='加賀美ハヤト'&&CARDS[k.no].tags.some(z=>CARDS[c.no].tags.includes(z))));if(t){this.untap(t);this.say(p,`${this.nm(t)}をタテにした`)}}.bind(this),'カラーコール成功時',c.no);
   if(f==='callEvent'&&!c.once.c)this.push(p,function*(){const t=yield*this.pick(p,'reuse','ログから発動するイベントを選ぶ',x.log.filter(k=>{const d=CARDS[k.no];return d.type==='E'&&d.lv<=2&&d.tags.includes('エンカウンター')}),0);if(!t)return;c.once.c=1;this.say(p,`ログの${this.nm(t)}を発動`);yield*this.fire(p,t);this.bottom(p,[t])}.bind(this),'カラーコール成功時',c.no);
   const st=x.stage;if(st&&CARDS[st.no].fx==='stEncore'&&CARDS[c.no].tags.includes('エンカウンター'))this.push(p,function*(){if(x.stage!==st||!this.allUp(e))return;
     const t=yield*this.pick(p,'revive','アンコールステージをログに置いて、登場させるライバーを選ぶ',x.log.filter(k=>{const d=CARDS[k.no];return d.type==='L'&&d.lv<=3&&d.tags.includes('エンカウンター')}),0);if(t){this.toLog(st);this.say(p,'このカードをログに置いた');yield*this.enter(t)}}.bind(this),'カラーコール成功時',st.no)}}
 // ---- 使用
 wt(k,c){const d=CARDS[c.no];return CARDS[k.no].fx==='b041'&&this.p[k.o].field.includes(k)&&d.type==='E'&&d.tags.some(t=>CARDS[k.no].tags.includes(t))?2:1}
 can(p,c){const x=this.p[p];return CARDS[c.no].lv<=[...x.hand,...x.field].filter(k=>k!==c).reduce((s,k)=>s+this.wt(k,c),0)}
 canAct(p,w){const x=this.p[p];if(w==='ch')return!x.once.ch&&(x.ch==='SD02-001'||!!CHA[x.ch]?.can.call(this,x,p));const s=x.stage;if(!s||s.once.a)return false;
  if(STG[CARDS[s.no].fx])return true;switch(CARDS[s.no].fx){case'stBuff':return x.field.filter(c=>CARDS[c.no].tags.includes('JK')).length>=3;case'stNight':return true;case'stReload':return x.hand.length>0}return false}
 *play(p,c){const d=CARDS[c.no];yield*this.as(p,c.no,d.type==='E'?'イベントを使用':d.type==='S'?'ステージを使用':'ライバーを登場',this.play2(p,c));yield*this.check();this.paid=[]}
 *play2(p,c){const d=CARDS[c.no],x=this.p[p];
  if(d.lv){const pool=[...x.hand,...x.field].filter(k=>k!==c),w=pool.map(k=>this.wt(k,c)),two=w.includes(2),ok=a=>{const t=a.reduce((s,i)=>s+w[i],0);return t>=d.lv&&a.every(i=>t-w[i]<d.lv)},
    r=yield*this.ask(p,'cost',`${d.name}(Lv${d.lv})のコスト：手札かフィールドから${d.lv}枚${two?'分':''}選ぶ`,pool.map(k=>({card:k.id,c:k})),two?1:d.lv,d.lv,{src:c.id,cancel:true,w,need:d.lv,...(two?{ok,all:true}:{})});
   this.paid=r.flatMap(k=>[k.c.id,...k.c.under.map(u=>u.id)]);for(const k of r)this.toLog(k.c);this.say(p,`コスト：${r.map(k=>this.nm(k.c)).join(' ')}`,'cost')}
  this.fxEv.push({t:'use',p,no:c.no,to:c.id});if(d.type==='L')yield*this.enter(c);
  else if(d.type==='S')this.stageIn(p,c);
  else{this.toLog(c);this.fxUp();const n=this.log.length;yield*EVENT[d.fx].call(this,p,1-p,c);if(this.log.length===n)this.say(p,'何も起きなかった（対象なし、または使わなかった）','none')}}
 *stageAct(p){yield*this.as(p,this.p[p].stage.no,'起動メイン',this.stage2(p),1);yield*this.check()}
 *stage2(p){const x=this.p[p],s=x.stage;s.once.a=1;const f=CARDS[s.no].fx;
  if(STG[f])yield*STG[f].call(this,p,s);
  if(f==='stBuff'){const t=yield*this.pick(p,'buff','+1000するライバーを選ぶ',x.field);if(t){t.mod+=1000;this.say(p,`${this.nm(t)}を+1000`)}}
  if(f==='stNight'){s.under.push(x.deck.pop());this.say(p,`デッキの上1枚をこのカードの下に置いた（${s.under.length}枚）`);this.rule();if(s.under.length>=3){this.bottom(p,[s]);this.say(p,'このカードごとデッキの下に戻した');const n=s.no==='BP01-090'?'リゼ・ヘルエスタ':'葛葉';yield*this.revive(p,`登場させる「${n}」を選ぶ`,d=>d.name===n&&d.lv<=4,false,1)}}
  if(f==='stReload'){const t=yield*this.pick(p,'give','ステージの下に置く手札を選ぶ',x.hand);this.out(t);s.under.push(t);this.draw(p);this.say(p,`手札1枚をこのカードの下に置き（${s.under.length}枚）、1枚引いた`);if(s.under.length>=3){this.bottom(p,[s]);this.draw(p);this.say(p,'このカードごとデッキの下に戻し、1枚引いた')}}}
 // ---- 進行
 *main(){const f=this.o.first;this.act=f;this.say(f,`{{P:${f}}}（${this.p[f].name}）が先攻`);
  this.draw(f,5);this.draw(1-f,7);
  for(const p of[f,1-f]){const r=yield*this.ask(p,'mull','最初の手札です。引き直しは1回だけできます',[{label:'このまま始める',v:0},{label:'全部引き直す',v:1}]);
   if(r[0].v){const x=this.p[p],n=x.hand.length;x.deck.push(...x.hand);x.hand=[];this.shuf(x.deck);this.draw(p,n);this.say(p,'手札を引き直した')}}
  for(let p=f;;p=1-p)yield*this.turnOf(p)}
 *turnOf(p){this.turn++;this.act=p;const x=this.p[p];x.turns++;for(const y of this.p){y.once={};y.calls=0;for(const c of[...y.field,y.stage].filter(Boolean))c.once={}}
  this.say(p,`ターン${this.turn}：{{P:${p}}}（${x.name}）`,'turn');this.phase='スタート';
  if(x.turns>1){const n=x.hand.length<5?5-x.hand.length:1;this.draw(p,n);this.say(p,`スタート：${n}枚引いた`);
   for(const c of[...x.field,x.stage].filter(Boolean)){if(c.frz){c.frz=false;this.say(p,`${this.nm(c)}はタテにならない`);continue}this.untap(c)}yield*this.check()}
  this.phase='メイン';
  if(x.stage&&CARDS[x.stage.no].fx==='b060'&&(yield*this.yes(p,'熱き勝負師たちをログに置いて、デッキの上3枚を公開する？',[...x.hand,x.set].some(c=>c&&CARDS[c.no].type==='L'&&CARDS[c.no].lv===5&&CARDS[c.no].tags.includes('勝負師'))?1:-1))){const s=x.stage;yield*this.as(p,s.no,'メインフェイズ開始時',(function*(){this.efLog(s,p);this.say(p,'このカードをログに置いた');
   if(this.rev3(p).same){const t=yield*this.pick(p,'revive','ヨコで登場させるLv5の#勝負師を選ぶ',[...x.hand,x.set].filter(c=>c&&CARDS[c.no].type==='L'&&CARDS[c.no].lv===5&&CARDS[c.no].tags.includes('勝負師')),0);if(t)yield*this.enter(t,true)}}).call(this));yield*this.check()}
  for(;;){const cs=[...x.hand,x.set].filter(c=>c&&this.can(p,c)),o=cs.map(c=>({card:c.id,c,v:'play'}));
   if(this.canAct(p,'ch'))o.push({ch:p,label:'チャンネル効果',v:'ch'});if(this.canAct(p,'st'))o.push({card:x.stage.id,c:x.stage,label:'ステージ効果',v:'st'});
   for(const c of x.field)if(CARDS[c.no].fx==='b052'&&!c.once.a)o.push({card:c.id,c,v:'lv',label:'起動メイン効果'});
   o.push({label:this.turn===1?'セットへ進む':'アクションへ進む',v:'end'});
   const r=(yield{p,kind:'main',prompt:'メインフェイズ：使うカードを選ぶ',opts:o,min:1,max:1}).map(i=>o[i])[0];
   if(r.v==='end')break;if(r.v==='play')yield*this.play(p,r.c);else if(r.v==='st')yield*this.stageAct(p);else if(r.v==='lv'){r.c.once.a=1;yield*this.as(p,r.c.no,'起動メイン',(function*(){if(this.rev3(p).same){const t=yield*this.pick(p,'freeze','ブロッカーを使えなくする相手ライバーを選ぶ',this.p[1-p].field);if(t){t.noBlk=true;this.say(p,`${this.nm(t)}は、このターンブロッカーを使えない`)}}}).call(this));yield*this.check()}
   else{x.once.ch=1;yield*this.as(p,x.ch,'起動メイン',(function*(){if(CHA[x.ch])yield*CHA[x.ch].run.call(this,x,p,1-p);else this.mill(p)}).call(this),1);yield*this.check()}}
  if(this.turn>1){this.phase='アクション';
   for(;;){const o=[],t=this.p[1-p].field.some(c=>c.rest);for(const c of x.field)if(!c.rest){if(!c.mute)o.push({card:c.id,c,v:'call',label:'カラーコール'});if(t&&!c.noAtk)o.push({card:c.id,c,v:'atk',label:'攻撃'})}
    if(!o.length)break;o.push({label:'セットへ進む',v:'end'});
    const r=o[(yield{p,kind:'action',prompt:'アクションフェイズ：動かすライバーを選ぶ',opts:o,min:1,max:1})[0]];
    if(r.v==='end')break;if(r.v==='call')yield*this.call(r.c);else yield*this.attack(r.c)}}
  this.phase='セット';
  if(x.hand.length){const c=yield*this.pick(p,'set','セットフェイズ：手札を1枚伏せられます（次の自分のターンに使える）',x.hand,0);if(c){if(x.set)this.toLog(x.set);this.out(c);x.set=c;this.say(p,'手札を1枚セットした')}}
  this.phase='エンド';
  for(const c of[...x.field])if(END[CARDS[c.no].fx]&&c.rest&&x.field.includes(c)){yield*this.as(p,c.no,'ターン終了時',END[CARDS[c.no].fx].call(this,c,p));yield*this.check()}
  if(x.ch==='BP01-121'){const hs=c=>x.hand.filter(h=>{const d=CARDS[h.no];return d.type==='L'&&d.tags.includes('Brown')&&d.lv===CARDS[c.no].lv+1}),b=x.field.filter(c=>CARDS[c.no].tags.includes('Brown'));
   const t=yield*this.pick(p,'swap','ターン終了時：ログに置く#Brownライバーを選ぶ（Lvが1大きい手札と入れ替え）',b,0,{ok1:b.filter(c=>hs(c).length).map(c=>c.id)});if(t)yield*this.as(p,x.ch,'ターン終了時',(function*(){const h=hs(t);this.efLog(t,p);this.say(p,`${this.nm(t)}をログに置いた`);const n=yield*this.pick(p,'revive','ヨコで登場させる#Brownライバーを選ぶ',h,0);if(n)yield*this.enter(n,true)}).call(this));yield*this.check()}
  if(x.ch==='SD04-001'&&x.line.some(c=>!c.up)&&x.field.some(c=>c.rest&&CARDS[c.no].lv<=1)){
   const r=yield*this.ask(p,'kagami','ターン終了時：自分の色を1枚めくらせて、Lv1以下のライバーをタテにする？',[{label:'使わない',v:0},{label:'使う',v:1}]);
   if(r[0].v)yield*this.as(p,x.ch,'ターン終了時',(function*(){if(yield*this.flip(p,1-p)){const t=yield*this.pick(p,'untap','タテにするライバーを選ぶ',x.field.filter(c=>c.rest&&CARDS[c.no].lv<=1));if(t){this.untap(t);this.say(p,`${this.nm(t)}をタテにした`)}}}).call(this))}
  yield*this.check();for(const y of this.p)for(const c of y.field){c.mod=c.bmod=0;c.mute=c.noAtk=c.noBlk=c.allc=c.safe=false}}
}
const L=(g,p,f)=>g.p[p].field.filter(f||(()=>1));
const ENTER={
 *handSummon(c,p){const m=this.p[p].niji.length>=5?2:1,t=yield*this.pick(p,'revive',`手札から登場させるLv${m}以下の#JKライバーを選ぶ`,this.p[p].hand.filter(k=>{const d=CARDS[k.no];return d.type==='L'&&d.lv<=m&&d.tags.includes('JK')}),0);if(t)yield*this.enter(t)},
 *buff(c,p){const t=yield*this.pick(p,'buff','パワーを上げるライバーを選ぶ',L(this,p,k=>k!==c));if(t){const n=CARDS[t.no].pw>=7000?5000:3000;t.mod+=n;this.say(p,`${this.nm(t)}を+${n}`)}},
 *freeze2(c,p,e){yield*frz.call(this,p,L(this,e,k=>k.rest&&CARDS[k.no].lv<=2))},
 *freeze(c,p,e){yield*frz.call(this,p,L(this,e,k=>k.rest))},
 *gamble(c,p){const t=this.p[p].deck.slice(-3).reverse(),n=t.reduce((s,k)=>s+CARDS[k.no].pw,0);this.bottom(p,t);c.mod+=n;this.say(p,`公開：${t.map(k=>this.nm(k)).join(' ')}。このカードを+${n}`)},
 *logDebuff(c,p,e){if(this.p[p].log.length>=20){const t=yield*this.pick(p,'debuff','-4000する相手ライバーを選ぶ',L(this,e));if(t){t.mod-=4000;this.say(p,`${this.nm(t)}を-4000`)}}
  const r=yield*this.ask(p,'recycle','デッキの下に戻すLv2以下のライバーを2枚まで選ぶ',this.p[p].log.filter(k=>CARDS[k.no].type==='L'&&CARDS[k.no].lv<=2).map(k=>({card:k.id,c:k})),0,2);if(r.length){this.bottom(p,r.map(k=>k.c));this.say(p,`ログの${r.length}枚をデッキの下に戻した`)}},
 *logSummon(c,p){const up=this.p[p].niji.length>=5;yield*this.revive(p,`ログから登場させるLv1以下のライバーを選ぶ（${up?'タテ':'ヨコ'}）`,d=>d.lv<=1&&d.tags.some(z=>CARDS[c.no].tags.includes(z)),!up)},
 *lateDraw(c,p){if(this.p[p].niji.length>=5){this.draw(p);this.say(p,'1枚引いた')}},
 *bothFlip(c,p,e){const a=this.p[e].line.map((k,i)=>({color:i,p:e,c:k})).filter(k=>!k.c.up),b=this.p[p].line.map((k,i)=>({color:i,p,c:k})).filter(k=>!k.c.up);
  const x=yield*this.ask(p,'flip','めくる相手の色を選ぶ',a),y=yield*this.ask(e,'flip','めくる相手の色を選ぶ',b);if(x[0])this.up(e,x[0].c);if(y[0])this.up(p,y[0].c)}};
function*frz(p,cs){const t=yield*this.pick(p,'freeze','次のスタートでタテにならない相手ライバーを選ぶ',cs);if(t){t.frz=true;this.say(p,`${this.nm(t)}は次のスタートでタテにならない`)}}
const WIN={
 *winSP(c,p){yield*this.judge(c,p,true)},
 *winRevive(c,p){const g=c.no==='SD01-009'?'JK':'ゲーマー';yield*this.revive(p,'ログから登場させるLv0のライバーを選ぶ（ヨコ）',d=>!d.lv&&d.tags.includes(g),true)},
 *winUp(c,p){if(c.born===this.turn&&this.p[p].field.includes(c)){this.untap(c);this.say(p,`${this.nm(c)}がタテになった`)}},
 *winPay(c,p){if(c.born!==this.turn||c.once.w||!this.p[p].field.includes(c))return;const t=yield*this.pick(p,'pay','手札1枚をログに置いて、このカードをタテにする？',this.p[p].hand,0);if(t){c.once.w=1;this.toLog(t);this.untap(c);this.say(p,`${this.nm(c)}がタテになった`)}}};
const EVENT={
 *evBuff(p){const t=yield*this.pick(p,'buff','+5000するライバーを選ぶ',L(this,p));if(t){t.mod+=5000;this.say(p,`${this.nm(t)}を+5000`)}},
 *evCrush(p,e){const t=yield*this.pick(p,'kill','ログに置く相手ライバーを選ぶ',L(this,e,c=>c.rest&&CARDS[c.no].lv<=6));if(t&&this.efLog(t,p))this.say(p,`${this.nm(t)}をログに置いた`)},
 *evMinus10(p,e){const t=yield*this.pick(p,'kill','-10000する相手ライバーを選ぶ',L(this,e,c=>CARDS[c.no].lv<=5));if(t){t.mod-=10000;this.say(p,`${this.nm(t)}を-10000`);if(this.pw(t)<=0&&this.efLog(t,p))this.say(p,'0以下になったのでログへ')}},
 *evHero(p,e){const t=yield*this.pick(p,'debuff','-3000する相手ライバーを選ぶ',L(this,e));if(t){t.mod-=3000;this.say(p,`${this.nm(t)}を-3000`)}yield*this.revive(p,'ログから登場させる「エクス・アルビオ」を選ぶ',d=>d.lv<=2&&d.name==='エクス・アルビオ')},
 *evBaa(p,e){const t=yield*this.pick(p,'kill','セットエリアに送る相手ライバーを選ぶ',L(this,e,c=>CARDS[c.no].lv<=5));if(t){if(this.p[e].set){if(this.efLog(t,p))this.say(p,`${this.nm(t)}をログに置いた`)}else{this.out(t);this.clean(t);this.p[e].set=t;this.say(p,`${this.nm(t)}をセットエリアに置いた`)}}},
 *evWipe(p){for(const x of this.p)for(const c of[...x.field])this.efLog(c,p);this.say(p,'ライバーがすべてログに置かれた')},
 *evSleeve(p,e,c){yield*this.flip(e,p);if(this.allUp(e))yield*this.revive(p,'ログから登場させるLv1以下のライバーを選ぶ（ヨコ）',d=>d.lv<=1&&d.tags.some(z=>CARDS[c.no].tags.includes(z)),true)},
 *evBounce(p,e){const t=yield*this.pick(p,'kill','手札に戻す相手ライバーを選ぶ',L(this,e,c=>CARDS[c.no].lv<=5));if(t){this.bounce(t);this.say(p,`${this.nm(t)}を手札に戻した`)}}};
