// デッキの自動作成・診断・試し対戦
const depNames=d=>[...(d.text||'').matchAll(/「([^」]+)」(以外)?/g)].filter(m=>!m[2]&&m[1]!==d.name).map(m=>m[1]);
const TRIO=['家長むぎ','伏見ガク','夕陽リリ','篠宮ゆの','城瀬いすみ','花籠つばさ'];
const cardScore=(no,ch)=>{const d=CARDS[no],h=CARDS[ch];let s=d.type==='L'?d.pw/3500+d.col.length*.5+(d.fx?1.2:0):1.5;s+=d.tags.filter(t=>h.tags.includes(t)).length?1.6:0;
 for(const t of h.text.matchAll(/#([^\\sライのカ]+)/g))if(d.tags.some(x=>t[1].startsWith(x)))s+=1.5;if([...h.text.matchAll(/「([^」]+)」/g)].some(m=>m[1]===d.name))s+=2.2;if(d.lim&&d.lim!=='IO')s+=1.2;if(d.lim==='IO')s+=3;if(d.fx==='blocker')s+=.8;if(d.type==='E'&&d.tags.includes('ゲーマー')&&['BP01-032','BP01-122'].includes(ch))s+=d.lv>5?.5:2.5;if(ch==='BP01-031'&&d.fx==='b048')s+=4;return s};
// cap（{番号:枚数}）を渡すと、その枚数以内で埋める。足りなければ3巡目で、種類やLvの目安を外し、入れたカードの追加もする
const maxOf=(n,cap)=>Math.min(CARDS[n].lim==='IO'?1:4,cap?cap[n]||0:4);
function autoBuild(ch,base={},cap=null){const m={...base},pool=Object.keys(CARDS).filter(n=>legal(n,ch)),total=()=>Object.values(m).reduce((a,b)=>a+b,0);
 const cat=n=>{const d=CARDS[n];return d.type!=='L'?'x':d.lv>=4?'4':''+d.lv},q={'BP01-031':{0:4,1:6,2:4,3:24,4:4,x:8},'BP01-032':{0:0,1:14,2:8,3:8,4:6,x:14},'BP01-122':{0:4,1:14,2:13,3:9,4:5,x:5}}[ch]||{0:4,1:14,2:13,3:9,4:4,x:6},cnt=k=>Object.keys(m).reduce((s,n)=>s+(cat(n)===k?m[n]:0),0),io=()=>Object.keys(m).some(n=>CARDS[n].lim==='IO');
 for(const pass of cap?[1,2,3]:[1,2])for(const k of['1','2','3','0','x','4'])for(;;){const room=Math.min(50-total(),pass===1?q[k]-cnt(k):50);if(room<=0)break;
   const lineC=Object.fromEntries([...COLS].map(c=>[c,Object.keys(m).reduce((s,n)=>s+(CARDS[n].col.includes(c)?m[n]:0),0)]));
   const c=pool.filter(n=>(pass===3?(m[n]||0)<maxOf(n,cap):!m[n]&&maxOf(n,cap)>0)&&(pass===3||(pass===2?cat(n)!=='x'&&CARDS[n].lv<=3:cat(n)===k))&&!(CARDS[n].lim==='IO'&&io())).map(n=>{const d=CARDS[n];let s=cardScore(n,ch);const dep=depNames(d).filter(x=>x!==CARDS[ch].name||d.type!=='C');for(const x of dep)s+=Object.keys(m).some(z=>CARDS[z].name===x)?1:-1.4;
     for(const z in m)if(depNames(CARDS[z]).includes(d.name))s+=1.3;s+=[...d.col].reduce((a,c)=>a+(lineC[c]<5?.5:0),0);return[s,n]}).sort((a,b)=>b[0]-a[0])[0];if(!c)break;const had=m[c[1]]||0;m[c[1]]=had+Math.min(maxOf(c[1],cap)-had,room)}
 return m}
function simulate(A,B,n,seed=1){let w=0;for(let i=0;i<n;i++){const g=new Game({seed:seed+i*7919,decks:[A,B],first:i%2});let k=0;while(g.req&&k++<4000)g.answer(think(g,g.req).a);if(g.over?.w===0)w++}return w/n}
const hyper=(N,K,n,k)=>{const C=(a,b)=>{if(b<0||b>a)return 0;let r=1;for(let i=0;i<b;i++)r=r*(a-i)/(i+1);return r};let s=0;for(let i=k;i<=n;i++)s+=C(K,i)*C(N-K,n-i);return s/C(N,n)};
function advise(ch,m,cap=null){const E=Object.entries(m),sum=f=>E.reduce((s,[n,c])=>s+(f(CARDS[n])?c:0),0),out=[],pool=Object.keys(CARDS).filter(n=>legal(n,ch)&&(m[n]||0)<maxOf(n,cap)&&CARDS[n].lim!=='IO'),best=(f,k=2)=>pool.filter(n=>f(CARDS[n])).sort((a,b)=>cardScore(b,ch)-cardScore(a,ch)).slice(0,k);
 const N=sum(()=>1);if(N<20)return[{t:'カードを20枚以上入れると、助言が出ます。',add:[]}];
 const lite=sum(d=>d.type==='L'&&d.lv<=1),p2=N>=7?hyper(N,sum(d=>d.type==='L'&&d.lv<=2),7,2):0;
 if(lite<12)out.push({t:`Lv0〜1のライバーが${lite}枚と少なめです。12〜18枚あると、序盤から並べやすくなります。`,add:best(d=>d.type==='L'&&d.lv<=1)});else if(lite>24)out.push({t:`Lv0〜1のライバーが${lite}枚と多めです。攻撃で負けやすくなるので、Lv2〜3を増やす手もあります。`,add:best(d=>d.type==='L'&&(d.lv===2||d.lv===3))});
 const hv=sum(d=>d.lv>=4);if(hv>10)out.push({t:`Lv4以上が${hv}枚あります。コストが重く、手札をほとんど使い切ることになります。6枚前後が目安です。`,add:best(d=>d.type==='L'&&d.lv===2)});
 for(const c of COLS){const n=sum(d=>d.type==='L'&&d.col.includes(c));if(n<8)out.push({t:`${CN[c]}を当てられるライバーが${n}枚だけです。最後に${CN[c]}が残ると、勝ちきれないことがあります。`,add:best(d=>d.type==='L'&&d.col.includes(c)&&d.lv<=3)})}
 const bl=sum(d=>['blocker','guard'].includes(d.fx));if(bl<3)out.push({t:`相手を止めるカード（ブロッカーなど）が${bl}枚です。4枚ほどあると、負けを1ターン遅らせやすくなります。`,add:best(d=>['blocker','guard'].includes(d.fx))});
 const ev=sum(d=>d.type!=='L');if(ev>16)out.push({t:`イベントとステージが${ev}枚です。ライバーが足りないターンが増えます。`,add:[]});
 const lv0=sum(d=>d.type==='L'&&!d.lv&&!d.col);if(lv0>8)out.push({t:`色を持たないLv0が${lv0}枚あります。カラーコールで勝ちに近づけないので、4〜6枚が目安です。`,add:[]});
 for(const[n]of E){const miss=[...new Set(depNames(CARDS[n]))].filter(x=>!E.some(([z])=>CARDS[z].name===x));const any=n==='BP01-079'||n==='BP01-086'||n==='BP01-028';if(miss.length&&!(any&&miss.length<depNames(CARDS[n]).length)&&n!=='BP01-079')out.push({t:`${CARDS[n].name}(Lv${CARDS[n].lv})の効果に必要な「${miss.join('」「')}」が、デッキに入っていません。`,add:best(d=>miss.includes(d.name))})}
 const rv=E.filter(([n])=>/すべて同じLv|Lv3でない|すべてLv3/.test(CARDS[n].text));if(rv.length){const by={};for(const[n,c]of E){const l=CARDS[n].fx==='b048'?3:CARDS[n].lv;by[l]=(by[l]||0)+c}let p=0;for(const l in by)if(by[l]>2)p+=by[l]*(by[l]-1)*(by[l]-2)/(N*(N-1)*(N-2));if(p<.25)out.push({t:`公開した3枚が「すべて同じLv」になる確率は約${Math.round(p*100)}%です。${CARDS[ch].name==='イブラヒム'?'Lv3に寄せると':'同じLvに寄せると'}上がります。`,add:best(d=>d.lv===3||d.fx==='b048')})}
 out.push({t:`最初の7枚に、Lv2以下のライバーが2枚以上ある確率：${Math.round(p2*100)}%`,add:[],ok:p2>=.9});return out}
