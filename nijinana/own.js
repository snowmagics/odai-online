// 所持カードのデータ処理（画面なし）。レアリティ違い・カラーカード・旧形式からの移行・端末間の合体
// 所持の形式（nn-own）：{カード番号:{レアリティ:枚数}}　例 {"BP01-008":{"SR":2,"SR★":1}}
// カラーカード。対戦やデッキには使わないので CARDS には入れず、所持タブだけで扱う
const COLC={};
for(const[p,im,rar]of[['BP01','NJ-BP01','C★'],['SD','NJSD','C']])[...'ROYGBIV'].forEach((c,i)=>{const n='-C0'+(i+1);COLC[p+n]={no:p+n,name:CN[c],type:'K',lv:'',rar,cls:'カラー',tags:[],im:`cards/${im+n}.jpg`}});
const OCARD=no=>CARDS[no]||COLC[no],OKEYS=[...Object.keys(CARDS),...Object.keys(COLC)];
// レアリティ違い。基本のレアリティごとに★の数の上限
const VAR={BP:{CH:2,IO:1,SR:2,R:1,N:1},SD:{CH:1,SDR:2,N:1}},VORD=['CH','CH★','CH★★','IO','IO★','SR','SR★','SR★★','R','R★','SDR','SDR★','SDR★★','N','N★','C','C★'];
const varsOf=no=>{const r=OCARD(no).rar;return COLC[no]?[r]:Array.from({length:VAR[no.slice(0,2)][r]+1},(_,i)=>r+'★'.repeat(i))};
const sumV=v=>Object.values(v||{}).reduce((a,b)=>a+b,0),totals=own=>Object.fromEntries(Object.entries(own).map(([k,v])=>[k,sumV(v)]));
const cntOk=n=>Number.isFinite(+n)?Math.max(0,Math.min(99,Math.floor(+n))):0;
// 旧形式（{番号:枚数}）は通常レアリティの枚数として読む。知らない番号・レアリティは捨てる
function ownNorm(s){const o={};if(!s||typeof s!=='object')return o;for(const k of OKEYS){const v=s[k];if(!v)continue;const vs=varsOf(k),x=typeof v==='object'?v:{[vs[0]]:v},y={};for(const r of vs){const n=cntOk(x[r]);if(n)y[r]=n}if(sumV(y))o[k]=y}return o}
// スターター1セット分：CH1枚、Nは各4枚、SDRは通常1枚と★1枚、カラー7色を各1枚
function starterSet(d){const m={[d+'-001']:{CH:1}};for(const[k,n]of Object.entries(countOf(DECKS[d].main)))m[k]=CARDS[k].rar==='SDR'?{SDR:n-1,'SDR★':1}:{N:n};for(const k in COLC)if(k.startsWith('SD'))m[k]={C:1};return m}
// スターターの追加回数（nn-sets）：{デッキ番号:回数}。この記録を付け始める前の追加は含まない
const setNorm=s=>{const o={};for(const d in DECKS){const n=cntOk(s?.[d]);if(n)o[d]=n}return o};
// 1セット分の追加と取り消し。last＝直前の追加 {d:デッキ番号, m:実際に増えた枚数, n:追加後の回数}（この端末だけの記録）
function addStarter(own,sets,d){const o=ownNorm(own),s=setNorm(sets),m={},add=starterSet(d);for(const k in add)for(const r in add[k]){const a=o[k]?.[r]||0,b=cntOk(a+add[k][r]);if(b>a){(o[k]??={})[r]=b;(m[k]??={})[r]=b-a}}s[d]=cntOk((s[d]||0)+1);return{own:o,sets:s,last:{d,m,n:s[d]}}}
function undoStarter(own,sets,last){const o=ownNorm(own),s=setNorm(sets);for(const k in last.m)for(const r in last.m[k])if(o[k]?.[r])o[k][r]=Math.max(0,o[k][r]-last.m[k][r]);s[last.d]=Math.max(0,(s[last.d]||0)-1);return{own:ownNorm(o),sets:setNorm(s)}}
// 同期などで回数が追加後より減っていたら、その追加はもう残っていないので取り消せない
const lastNorm=(l,sets)=>l&&DECKS[l.d]&&l.n>0&&(sets[l.d]||0)>=l.n?{d:l.d,m:ownNorm(l.m),n:l.n}:null;
// ---- 同期用
const deckNorm=a=>{const seen=new Set;return(Array.isArray(a)?a:[]).filter(d=>d&&typeof d.id==='string'&&/^[\w-]{1,40}$/.test(d.id)&&!seen.has(d.id)&&CARDS[d.ch]?.type==='C'&&seen.add(d.id)).map(d=>{const m={};for(const k in d.m||{})if(CARDS[k]&&Number.isInteger(d.m[k])&&d.m[k]>0)m[k]=d.m[k];return{id:d.id,name:String(d.name??''),ch:d.ch,m,...(d.own?{own:1}:{})}})};
const dataNorm=x=>({own:ownNorm(x?.own),decks:deckNorm(x?.decks),sets:setNorm(x?.sets)});
const deckKey=d=>JSON.stringify([d.name,d.ch,d.own?1:0,Object.entries(d.m).sort(([a],[b])=>a<b?-1:1)]);
const flatOwn=o=>{const f={};for(const k in o)for(const r in o[k])f[k+'|'+r]=o[k][r];return f},unflat=f=>{const o={};for(const z in f)if(f[z]){const[k,r]=z.split('|');(o[k]??={})[r]=f[z]}return ownNorm(o)};
// 並び順の違いは無視して、中身が同じかを見る
const dataKey=x=>JSON.stringify([Object.entries(flatOwn(x.own)).sort(([a],[b])=>a<b?-1:1),x.decks.map(d=>d.id+deckKey(d)).sort(),Object.entries(setNorm(x.sets))]),sameData=(a,b)=>dataKey(a)===dataKey(b);
const emptyData=()=>({own:{},decks:[],sets:{}});
// 3つを比べる合体。base（前回そろった内容）から mine が変えた所だけ mine、ほかは theirs を採る
// 追加回数も所持枚数と同じ決め方にして、枚数と回数がずれないようにする
function merge3(base,mine,theirs){const b=flatOwn(base.own),m=flatOwn(mine.own),t=flatOwn(theirs.own),f={};for(const k of new Set([...Object.keys(m),...Object.keys(t)]))f[k]=(m[k]||0)!==(b[k]||0)?m[k]||0:t[k]||0;
 const by=x=>new Map(x.decks.map(d=>[d.id,d])),B=by(base),M=by(mine),T=by(theirs),key=d=>d?deckKey(d):'',decks=[];for(const id of new Set([...T.keys(),...M.keys()])){const d=key(M.get(id))!==key(B.get(id))?M.get(id):T.get(id);if(d)decks.push(d)}
 const sb=setNorm(base.sets),sm=setNorm(mine.sets),st=setNorm(theirs.sets),sets={};for(const d in DECKS)sets[d]=(sm[d]||0)!==(sb[d]||0)?sm[d]:st[d];
 return dataNorm({own:unflat(f),decks,sets})}
// 初回ログインの「合体する」：所持と追加回数は多い方、デッキは両方残す（同じidで中身が違えば、この端末の方を別デッキにする）
function mergeBoth(mine,server,newId){const a=flatOwn(mine.own),f=flatOwn(server.own),decks=[...server.decks],T=new Map(decks.map(d=>[d.id,d]));for(const k in a)f[k]=Math.max(a[k],f[k]||0);
 for(const d of mine.decks){const s=T.get(d.id);if(!s)decks.push(d);else if(deckKey(s)!==deckKey(d))decks.push({...d,id:newId(),name:d.name+'（この端末）'})}
 const sm=setNorm(mine.sets),sets=setNorm(server.sets);for(const d in sm)sets[d]=Math.max(sm[d],sets[d]||0);return dataNorm({own:unflat(f),decks,sets})}
