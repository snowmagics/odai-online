// カードの絞り込みと並び替え（デッキ編集と所持カードで共用）。判定は画面なしで動く
// 項目どうしは AND、同じ項目の中は OR。タグだけは選んだ全部を含むカード（AND）
const FKEYS=['cls','col','type','lv','rar','set','tag','pw'],SETS=['SD01','SD02','SD03','SD04','BP01'];
const newF=()=>({...Object.fromEntries(FKEYS.map(k=>[k,[]])),sort:'std',open:false,tags:false});
const fcount=F=>FKEYS.reduce((s,k)=>s+F[k].length,0),fclear=F=>{for(const k of FKEYS)F[k]=[]};
const ftoggle=(F,k,v)=>{F[k]=F[k].includes(v)?F[k].filter(x=>x!==v):[...F[k],v]};
// カードごとの値。チャンネルとカラーカードは lv が空文字なので、数にする前に外す
const fLv=d=>d.lv===''?null:+d.lv,fPw=d=>d.type==='L'?d.pw:null;
const fCol=d=>d.type==='K'?'ROYGBIV'[d.no.slice(-1)-1]:d.col||'';
const PWB=[['0','〜3999',0,4000],['4000','4000〜7999',4000,8000],['8000','8000〜11999',8000,12000],['12000','12000〜',12000,Infinity]];
// SD-C01 などのカラーカードは、どのスターターにも入っているので SD01〜SD04 の全部に一致
const inSet=(no,s)=>no.startsWith(s+'-')||no.startsWith('SD-')&&s.startsWith('SD');
// all＝レアリティの★違いも見る（所持カード用）
function fmatch(d,F,all){const some=(k,f)=>!F[k].length||F[k].some(f),lv=fLv(d),pw=fPw(d),rs=F.rar.length?all?varsOf(d.no):[d.rar]:[];
 return some('cls',c=>d.cls.split('/').includes(c))&&some('col',c=>fCol(d).includes(c))&&some('type',t=>d.type===t)&&some('lv',v=>lv!==null&&(v==='6'?lv>=6:lv===+v))
  &&some('rar',r=>rs.includes(r))&&some('set',s=>inSet(d.no,s))&&F.tag.every(t=>d.tags.includes(t))&&some('pw',v=>{const b=PWB.find(x=>x[0]===v);return pw!==null&&pw>=b[2]&&pw<b[3]})}
// 並び替え。値の無いカードは後ろ、同じ値なら番号順。カラーカードは番号順でも最後
const byNo=(a,b)=>(a.type==='K')-(b.type==='K')||(a.no<b.no?-1:a.no>b.no?1:0);
const nullLast=(x,y,s)=>x===null||y===null?(x===null)-(y===null):(x-y)*s;
const FSORT={no:byNo,lv:(a,b)=>nullLast(fLv(a),fLv(b),1)||byNo(a,b),pw:(a,b)=>nullLast(fPw(a),fPw(b),-1)||byNo(a,b),name:(a,b)=>a.name.localeCompare(b.name,'ja')||byNo(a,b)};
const SORTS=[['std','標準の並び'],['no','番号順'],['lv','Lv順'],['pw','パワー順'],['name','名前順']];
// タグは枚数の多い順
const FTAGS=(()=>{const n={};for(const k in CARDS)for(const t of CARDS[k].tags)n[t]=(n[t]||0)+1;return Object.keys(n).sort((a,b)=>n[b]-n[a]||a.localeCompare(b,'ja'))})();
// ---- 画面の部品
const fgroups=all=>[['cls','クラス',['ソル','ルナ','コメット','ステラ'].map(c=>[c,c])],['col','色',[...'ROYGBIV'].map(c=>[c,CN[c]])],
 ['type','種類',[['L','ライバー'],['E','イベント'],['S','ステージ'],...(all?[['C','チャンネル'],['K','カラー']]:[])]],['lv','Lv',['0','1','2','3','4','5','6'].map(v=>[v,v==='6'?'6以上':v])],
 ['rar','レアリティ',(all?VORD:RORD.filter(r=>r!=='CH')).map(r=>[r,r])],['set','収録',SETS.map(s=>[s,s])],['pw','パワー（ライバーのみ）',PWB.map(b=>[b[0],b[1]])]];
const fchip=(F,k,v,t)=>`<button type="button" class="fc" data-fk="${k}" data-fv="${v}" aria-pressed="${F[k].includes(v)}">${k==='col'?`<i style="background:var(--${v})"></i>`:''}${t}</button>`;
const fbtnT=F=>{const n=fcount(F);return n?`絞り込み（${n}）`:'絞り込み'},ftagT=F=>`タグ（全${FTAGS.length}種）${F.tag.length?`：${F.tag.length}個選択中`:''}`;
// id は画面ごとに変える。ボタン・並び替えは検索バーの中、パネルは検索バーの最後に置く
const fbtnH=(F,id)=>`<button type="button" class="b fb" id="${id}b" aria-expanded="${F.open}" aria-controls="${id}p">${fbtnT(F)}</button>`;
const fsortH=(F,id)=>`<select class="fs" id="${id}s" aria-label="並び替え">${SORTS.map(([v,t])=>`<option value="${v}" ${F.sort===v?'selected':''}>${t}</option>`).join('')}</select>`;
const fpanelH=(F,id,all)=>`<div class="fp" id="${id}p" role="group" aria-label="絞り込みの条件" ${F.open?'':'hidden'}><div class="fh"><small>同じ項目の中は「どれか」、違う項目は「すべて」に一致</small><button type="button" class="b" data-fx="1">クリア</button></div>${fgroups(all).map(([k,t,o])=>`<div class="fg" data-g="${k}" role="group" aria-label="${t}"><b>${t}</b><div>${o.map(([v,l])=>fchip(F,k,v,l)).join('')}</div></div>`).join('')}<details class="fg" ${F.tags?'open':''}><summary>${ftagT(F)}</summary><small>タグは、選んだものを全部持つカードだけを表示します。</small><div>${FTAGS.map(t=>fchip(F,'tag',t,'#'+t)).join('')}</div></details></div>`;
// 選択状態を表示に反映する（作り直さないので、パネルのスクロール位置とフォーカスが残る）
function fsync(F,id){const p=document.getElementById(id+'p'),b=document.getElementById(id+'b');if(!p)return;b.textContent=fbtnT(F);b.classList.toggle('go',!!fcount(F));p.querySelector('[data-fx]').disabled=!fcount(F);p.querySelector('summary').textContent=ftagT(F);
 for(const c of p.querySelectorAll('[data-fk]'))c.setAttribute('aria-pressed',F[c.dataset.fk].includes(c.dataset.fv))}
// F は途中で作り直されないものを渡す。list は結果の一覧の id、done は一覧の描き直し
function fwire(F,id,list,done){const $=i=>document.getElementById(i),p=$(id+'p'),b=$(id+'b');
 // 下の方まで見ている時に件数が減っても、結果の先頭が検索バーのすぐ下に来るようにする
 const run=()=>{fsync(F,id);done();const y=$(list).getBoundingClientRect().top-p.parentElement.getBoundingClientRect().bottom;if(y<0)scrollBy(0,y)};
 b.onclick=()=>{F.open=!F.open;p.hidden=!F.open;b.setAttribute('aria-expanded',F.open)};$(id+'s').onchange=e=>{F.sort=e.target.value;run()};
 p.querySelector('details').ontoggle=e=>{F.tags=e.target.open};
 p.onclick=e=>{const c=e.target.closest('[data-fk],[data-fx]');if(!c)return;if(c.dataset.fx){fclear(F);b.focus({preventScroll:true})}else ftoggle(F,c.dataset.fk,c.dataset.fv);run()};fsync(F,id)}
