// CPUとヒント。伏せられた色・相手の手札・デッキの中身は見ずに判断する。
const hitP=(g,c,p)=>{const l=g.p[1-p].line,cc=g.col(c);if(l.some(k=>k.up&&cc.includes(k.c)))return 1;const d=l.filter(k=>!k.up);return d.length?d.filter(k=>cc.includes(k.c)).length/d.length:0};
const worth=c=>{const d=CARDS[c.no];return d.type==='L'?1.2+d.pw/2600+d.col.length*.7+(d.fx?1:0)+(d.lv===9?-3:0):d.type==='E'?2.4+d.lv*.8:2};
const need=(g,c,p)=>[...g.col(c)].filter(k=>!g.p[1-p].niji.includes(k)).length;
function think(g,r){const p=r.p,e=1-p,me=g.p[p],op=g.p[e],B=(f)=>{let b=-1e9,j=0;r.opts.forEach((o,i)=>{const v=f(o,i);if(v>b){b=v;j=i}});return[j,b]};
 const one=(f,why='',th=-1e8)=>{const[j,b]=B(f);return b<th&&!r.min?{a:[],why:'今は使わない方が得です'}:{a:[j],why}};
 const w=o=>worth(o.c),ev=(o)=>w(o)+g.pw(o.c)/4000;
 switch(r.kind){
 case'mull':{const ok=me.hand.filter(c=>{const d=CARDS[c.no];return d.type==='L'&&d.lv<=2}).length>=2;return{a:[ok?0:1],why:ok?'序盤に出せるLv2以下のライバーが2枚以上あります':'序盤に出せる軽いライバーが足りません'}}
 case'main':{const lineN=op.line.length;const[j,b]=B(o=>{if(o.v==='end')return 0;if(o.v==='ch')return chVal(g,p);if(o.v==='lv')return op.field.some(c=>CARDS[c.no].fx==='blocker'&&!c.rest)?1.5:-1;
   if(o.v==='st'){const f=CARDS[o.c.no].fx;return f==='b119'||f==='b120'?1:f==='stReload'?1:f==='stNight'?(me.deck.length>12?1.2:-1):.8}
   const d=CARDS[o.c.no],used=new Set([o.c]),pool=[...me.hand.filter(c=>c!==o.c).map(c=>worth(c)*(c.id===o.c.id?0:.42)),...me.field.map(c=>worth(c)*1.25+1)].sort((a,b)=>a-b);let cost=0;for(let i=0;i<d.lv;i++)cost+=pool[i];
   let v;if(d.type==='L'){const n=need(g,o.c,p);v=1.6+g.pw(o.c)/2400+n*.75+hitP(g,o.c,p)*2.2+(d.fx?.8:0);if(d.fx==='gamble')v+=3;if(d.fx==='b036')v-=2.5;if(d.fx==='b109')v=op.field.reduce((s,c)=>s+worth(c),0)+3;if(me.field.length>=5)v-=worth(me.field.reduce((a,b)=>worth(a)<worth(b)?a:b))*1.2+1;
     if(g.turn===1&&d.fx!=='blocker')v-=.3}
   else if(d.type==='S')v=me.stage?-3:d.fx==='stNight'?4.5:d.fx==='stReload'?2.5:d.fx==='stBuff'?1.2:d.fx==='b060'?(me.hand.some(c=>CARDS[c.no].lv===5)?2:-1):d.fx==='b030'?4:3;
   else{const t=op.field.filter(c=>({evCrush:c.rest&&CARDS[c.no].lv<=6,evMinus10:CARDS[c.no].lv<=5&&g.pw(c)<=10000,evBaa:CARDS[c.no].lv<=5,evBounce:CARDS[c.no].lv<=5,evHero:1})[d.fx]).map(worth).sort((a,b)=>b-a)[0]||0;
     v=EVV[d.fx]?EVV[d.fx](g,p,me,op):d.fx==='evSleeve'?(op.line.some(c=>!c.up)?2.4:me.log.some(c=>CARDS[c.no].lv<=1&&CARDS[c.no].type==='L')?1.5:-9):d.fx==='evBuff'?(op.field.some(x=>x.rest&&me.field.some(m=>!m.rest&&g.pw(m)<=g.pw(x)&&g.pw(m)+5000>g.pw(x)))?4.2:-9):d.fx==='evWipe'?(op.field.reduce((s,c)=>s+worth(c),0)-me.field.reduce((s,c)=>s+worth(c),0)-1):t?t*(d.fx==='evHero'?.45:1)+.6:-9;if(d.fx==='evHero'&&me.log.some(c=>CARDS[c.no].name==='エクス・アルビオ'&&CARDS[c.no].lv<=2))v+=3.5}
   return v-cost});
   const o=r.opts[j];return{a:[j],why:o.v==='end'?'これ以上使うと、残したいカードまでコストになります':o.v==='play'?(CARDS[o.c.no].type==='L'?`${CARDS[o.c.no].name}は、まだ取っていない色を${need(g,o.c,p)}色ねらえます`:`${CARDS[o.c.no].name}が今の盤面で効果的です`):'使っても損の少ない効果です'}}
 case'cost':{const a=[];let t=0;for(const[,i]of r.opts.map((o,i)=>[(me.field.includes(o.c)?worth(o.c)*1.25+3:worth(o.c))/r.w[i],i]).sort((a,b)=>a[0]-b[0])){if(t>=r.need)break;a.push(i);t+=r.w[i]}
  for(const i of[...a])if(t-r.w[i]>=r.need){a.splice(a.indexOf(i),1);t-=r.w[i]}return{a,why:'今後の役割が小さいカードから払います'}}
 case'action':{const left=7-op.niji.length,blk=op.field.filter(c=>!c.rest&&CARDS[c.no].fx==='blocker').length;const[j]=B(o=>{if(o.v==='end')return .2;const c=o.c,d=CARDS[c.no];
   if(o.v==='call'){const h=hitP(g,c,p);let v=h*7*(left<=2?2:1)+(op.line.some(k=>!k.up)?1:0)-d.col.length*.12;if(blk)v-=worth(c)*.18;if(d.fx==='blocker'&&me.niji.length>=4&&h<1)v-=3;if(!h&&!op.line.some(k=>!k.up))v=-5;return v}
   const t=op.field.filter(x=>x.rest&&g.pw(x)<g.pw(c)).map(worth).sort((a,b)=>b-a)[0];if(!t)return-5;return t*.95+(WIN[d.fx]?3:0)+(me.dk==='SD01'&&!me.once.ch?1.2:0)-(blk?.4:0)});
   const o=r.opts[j];return{a:[j],why:o.v==='end'?'有効な行動が残っていません':o.v==='call'?`当たる確率は${Math.round(hitP(g,o.c,p)*100)}%です`:'パワーで勝てる相手がいます'}}
 case'target':{const s=me.field.find(c=>c.id===r.src);return one(o=>(g.pw(s)>g.pw(o.c)?10:g.pw(s)===g.pw(o.c)?2:-10)+w(o),'勝てる相手の中で、いちばん価値の高いライバーです')}
 case'color':{const s=me.field.find(c=>c.id===r.src)||{no:'SD01-006'},cc=r.cc||g.col(s);return one(o=>o.c.up?(cc.includes(o.c.c)?5:-5):0,r.opts.some(o=>o.c.up&&cc.includes(o.c.c))?'表の色と一致するので、必ず成功します':'裏の色から選びます')}
 case'react':{const a=op.field.find(c=>c.id===r.att),d=me.field.find(c=>c.id===r.def);const[j,b]=B(o=>{const gu=CARDS[o.c.no].fx==='guard';if(r.call){const h=hitP(g,a,e);if(o.v==='liz')return h*4-1.6+me.niji.length*.3;if(o.v==='dev')return h*4+me.niji.length*.7-w(o)*.7;return h*4+(me.niji.length>=6&&h?20:me.niji.length*.7)+(g.pw(o.c)>=g.pw(a)?3:0)-4.4}
   if(!d||g.pw(a)<g.pw(d))return-5;if(o.v==='sac')return w({c:d})-Math.min(...me.field.filter(c=>c!==d).map(worth))-.5;return w({c:d})-w(o)*(gu?1:.9)-(gu?.6:.4)+(g.pw(o.c)>=g.pw(a)?3:0)});return b>0?{a:[j],why:r.call?'ここで通すと危険です':'攻撃されたライバーの方が大事です'}:{a:[],why:'ブロッカーを残す方が得です'}}
 case'revive':return{...one(w,'出せる中で、いちばん働くライバーです'),...(me.field.length>=5&&!r.min?{a:[],why:'フィールドがいっぱいです'}:{})};
 case'kill':case'debuff':case'freeze':return one(ev,'相手のいちばん強いライバーを狙います');
 case'mute':return one(o=>(o.c.rest?0:5)+hitP(g,o.c,e)*4+w(o),'いちばんカラーコールが当たりそうな相手です');
 case'buff':return one(o=>(o.c.rest?0:5)+(op.field.some(x=>x.rest&&g.pw(x)>=g.pw(o.c))?2:0)+g.pw(o.c)/5000,'これから攻撃できるライバーを強化します');
 case'untap':return one(o=>w(o)+(CARDS[o.c.no].fx==='blocker'?4:0)+(CARDS[o.c.no].fx==='upFlip'?1:0),'次に働けるライバーを起こします');
 case'over5':case'give':return one(o=>-w(o),'いちばん役割の小さいカードです');
 case'pay':return op.field.some(c=>c.rest)||hitP(g,{no:'SD02-009'},p)>.4?one(o=>-w(o),'もう一度動けます'):{a:[],why:'起こしても動く先がありません'};
 case'set':return one(o=>CARDS[o.c.no].type==='L'?w(o):w(o)+.5,'セットしておくと、次のターンに引ける枚数が増えます');
 case'recycle':return{a:me.deck.length<12?r.opts.map((o,i)=>i).slice(-2):[],why:me.deck.length<12?'デッキ切れを防ぎます':'ログの枚数を保ちます'};
 case'reuse':return one(w,'もう一度使えます');
 case'yes':return{a:[r.val>0?1:0],why:r.val>0?'使う得の方が大きいです':'今は使わない方が得です'};
 case'sac':{const[j,b]=B(o=>r.val-w(o)*(o.c.o===p&&me.field.includes(o.c)?1:.55));return b>0||r.min?{a:[j],why:'払う価値があります'}:{a:[],why:'払うほどの得がありません'}}
 case'swap':return one(o=>r.ok1.includes(o.card)?(o.c.rest?3:1.2)+w(o)*.1:-5,'より強いライバーに入れ替えます',0);
 case'take':return one(o=>w(o)+(CARDS[o.c.no].lv>5?-1:0),'いちばん役に立ちそうなカードです');
 case'setm':return one(w,'次のターンに使いたいカードです');
 case'restown':return one(o=>-w(o)-(CARDS[o.c.no].fx==='blocker'?3:0),'失っても痛くないライバーです');
 case'color7':return one(o=>(o.c.rest?-9:0)+(7-g.col(o.c).length)-(o.c.mute?9:0),'これから動ける、色の少ないライバーが向いています');
 case'declare':{const l=op.line.filter(k=>!k.up).map(k=>k.c),n=l.length?l[Math.floor((g.rndAI||(()=>0))(l.length))]:'R';const unk=[...COLS].filter(k=>!op.niji.includes(k)&&!op.line.some(z=>z.up&&z.c===k));const c=unk[(g.rndAI||(()=>0))(unk.length||1)]||'R';return{a:[COLS.indexOf(c)],why:'まだ見えていない色から選びます'}}
 case'kill3':return{a:r.opts.map((o,i)=>[ev(o),i]).sort((a,b)=>b[0]-a[0]).slice(0,r.min).map(x=>x[1]),why:'強いライバーから順に選びます'};
 case'duelA':return one(o=>o.c.o===e&&op.field.some(k=>g.pw(k)>g.pw(o.c))||o.c.o===e&&me.field.some(k=>g.pw(k)>g.pw(o.c))?w(o)+5:0,'自分側を失わずに落とせる相手です');
 case'duelB':{const a=[...me.field,...op.field].find(c=>c.id===r.a);return one(o=>{const t=g.pw(o.c)<g.pw(a)?o.c:a;return t.o===e?worth(t):-worth(t)},'相手側のライバーが落ちる組み合わせです')}
 case'order':return{a:r.back?r.opts.map((o,i)=>[w(o),i]).sort((a,b)=>a[0]-b[0]).slice(0,r.min).map(x=>x[1]).reverse():r.opts.map((o,i)=>[w(o),i]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]),why:'先に引きたい順です'};
 case'where':{const v=r.cs.reduce((s,c)=>s+worth(c),0)/r.cs.length;return{a:[v>4.4?0:1],why:v>4.4?'次に引きたいカードです':'もっと良いカードを引きに行きます'}}
 case'sweep':return one(o=>(r.n[CARDS[o.c.no].lv]||0)*3-w(o)*.4,'いちばん多く戻せるLvです',0);
 case'kagami':{const b=me.field.some(c=>c.rest&&CARDS[c.no].lv<=1&&['blocker','upFlip'].includes(CARDS[c.no].fx));return{a:[b?1:0],why:b?'起こして次の相手ターンに備えます':'色の情報を渡すほどの得がありません'}}
 case'flip':return{a:[g.rndAI?g.rndAI(r.opts.length):0],why:'裏の色はどれも同じ条件です'}}
 return{a:r.opts.map((_,i)=>i).slice(0,r.min),why:''}}
const sumW=a=>a.map(worth).sort((x,y)=>y-x);
const EVV={b027:(g,p,m,o)=>o.field.some(c=>c.rest)?2.6:-9,b028:(g,p,m)=>m.log.length>=20&&m.log.some(c=>CARDS[c.no].type==='L'&&['でびでび・でびる','鷹宮リオン'].includes(CARDS[c.no].name)&&CARDS[c.no].lv>1)?10:-9,
b053:(g,p,m,o)=>o.field.length?1.4+(sumW(o.field)[0]||0)*.25:-9,b054:(g,p,m,o)=>{const a=[...m.field,...o.field];const t=o.field.filter(c=>a.some(k=>g.pw(k)>g.pw(c)));return t.length?sumW(t)[0]+.4:-9},b055:()=>3.2,b056:()=>4.4,b057:(g,p,m)=>2+(m.log.some(c=>CARDS[c.no].type==='L'&&CARDS[c.no].lv<=2&&CARDS[c.no].tags.includes('オカルト'))?4:0),
b058:(g,p,m,o)=>{const t=sumW(o.field.filter(c=>g.pw(c)<=6000))[0];return t?t+1:-9},b059:(g,p,m,o)=>o.field.length>=2?sumW(o.field).slice(0,3).reduce((a,b)=>a+b,0):-9,b086:(g,p,m)=>m.field.some(c=>['卯月コウ','魔界ノりりむ'].includes(CARDS[c.no].name))?1.6:-9,
b087:(g,p,m)=>g.turn>1&&m.field.some(c=>!c.rest&&!c.allc&&CARDS[c.no].tags.includes('学園')&&hitP(g,c,p)<.75)?4:-9,b088:(g,p,m)=>{const s=m.set;return s&&CARDS[s.no].type==='L'&&CARDS[s.no].lv<=5&&CARDS[s.no].tags.includes('カーニバル')&&CARDS[s.no].lv>=3?CARDS[s.no].lv+4:-9},b117:()=>1.4,
b118:(g,p,m,o)=>{const n=[0,1,2,3].map(v=>m.hand.some(c=>CARDS[c.no].lv===v)?sumW(o.field.filter(c=>CARDS[c.no].lv===v)).reduce((a,b)=>a+b,0):0);return Math.max(...n)-1.5}};
function chVal(g,p){const m=g.p[p],o=g.p[1-p];switch(m.ch){case'SD02-001':return m.deck.length>14&&m.log.length<20?.6:-1;
 case'BP01-001':return g.turn>1&&o.field.some(c=>c.rest&&g.pw(c)>=4000)&&m.field.some(k=>k.rest===false&&CARDS[k.no].name==='剣持刀也')?.7:-1;case'BP01-031':return 2;case'BP01-061':return o.line.some(c=>!c.up)&&m.hand.length>1?.9:-1;case'BP01-062':return-1;
 case'BP01-092':return m.deck.length>12&&m.field.some(c=>CARDS[c.no].name==='夜見れな'&&CARDS[c.no].lv<=1&&c.rest)?.5:-1}return-1}
