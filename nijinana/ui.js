{const $=i=>document.getElementById(i),ks=Object.keys(DECKS);
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
let my=store.get('nn-set')?.my||'SD04',decks=store.get('nn-decks')||[],g=null,o=null,rec=[],notes=[],sel=[],focus=null,tm=0,hint=false,lvl=2,img={},one=null,me=0,net=null,d3=!!store.get('nn-3d'),focusP=0,zs=null,srcR=new Map,hid=new Map,ovS=false,fxR=[],phK=null,banT=0,banP=null,cinT=0,trayR=null,fxOn=!store.get('nn-nofx'),fxQ=[],fxT=0,fxNow=null,fxL=false; // focusP＝詳しく見ているカードの持ち主、zs＝前に描いた時の全カードの置き場所、srcR＝動いたカードの元の位置、hid＝移動が終わるまで隠すカード、ovS＝決着の音を鳴らしたか、fxOn＝演出を出す、fxQ＝効果テロップの順番待ち、fxL＝最後の1枚を少し長く出している間、banP＝演出の後に出すお知らせ、d3＝3D表示、fxR＝直前の演出、phK＝最後に知らせたフェーズ、net＝オンライン対戦中の通信窓口（online.js）
// 同梱のカード画像（cards/NJ-番号.jpg）を初期表示にする。手元で読み込んだ画像があればそちらが優先される
for(const k in CARDS)img[k]='cards/NJ-'+k+'.jpg';
const ex={};for(const k in CARDS)if(CARDS[k].type==='C'&&k.startsWith('BP'))ex['ex:'+k]={ch:k,name:CARDS[k].name,m:autoBuild(k)};
const T3=v=>v>1e11?'3兆':v,mainOf=m=>listOf(m),deckOf=id=>{if(DECKS[id])return id;const d=ex[id]||decks.find(x=>'my:'+x.id===id);return d&&!deckErrors(d.ch,d.m).length?{ch:d.ch,name:d.name,main:mainOf(d.m)}:null};
const raw=id=>DECKS[id]?{ch:id+'-001',name:DECKS[id].name,m:countOf(DECKS[id].main)}:ex[id]||decks.find(x=>'my:'+x.id===id);
const TY={L:'ライバー',E:'イベント',S:'ステージ',C:'チャンネル'},dots=c=>`<span class="dots">${[...c].map(k=>`<i style="background:var(--${k})"></i>`).join('')}</span>`;
const SH={blocker:'ブロッカー',guard:'身代わり',b013:'味方を守る',b015:'攻撃を中止',b108:'身代わり',b052:'起動メイン',b041:'コスト2枚分',b048:'デッキ内Lv3',b085:'コールを中止',b100:'味方を強化',b106:'味方を強化',b101:'条件で強化',b021:'剣持を復活',b023:'色をめくる',b035:'倒された時',callUp:'コール成功時',callEvent:'コール成功時',deathKuzu:'倒された時',deathLook:'倒された時',upDraw:'タテになった時',upFlip:'タテになった時'};
const short=d=>SH[d.fx]||(ENTER[d.fx]?'登場時':WIN[d.fx]?'勝利時':UP[d.fx]?'タテになった時':CALLOK[d.fx]?'コール成功時':DEATH[d.fx]?'倒された時':END[d.fx]?'ターン終了時':OWNLOG[d.fx]?'自分でログに':d.type==='E'?'イベント':d.type==='S'?'ステージ':'');
// bd＝ログ条件のバッジ {t:文字,ok:満たしている}
const face=(no,cls='',at='',pw,bd)=>{const d=CARDS[no],im=img[no];return`<button class="c ${d.type} ${cls} ${im?'img':''}" ${im?`style="background-image:url(${im})"`:''} ${at} aria-label="${d.name} ${d.type==='C'?'チャンネル':'Lv'+d.lv}${d.type==='L'?' パワー'+(pw??d.pw):''}${bd?`。${bd.t}${bd.ok?'・条件を満たしています':''}`:''}"><span class="t"><span>${d.lv===''?'CH':d.lv}</span>${dots(d.col)}</span><span class="n">${d.name}</span><span class="f">${short(d)}</span>${d.type==='L'?`<span class="p">${T3(pw??d.pw)}</span>`:''}${bd?`<span class="lcb ${bd.ok?'ok':''}">${bd.t}</span>`:''}</button>`};
// ---- ログ条件（logcond.js）。nos＝持ち主のログのカード番号。ログは公開情報なので、相手側や観戦でもそのまま出せる
const lbdg=(no,nos)=>{const c=logNeed(no,nos)[0];return c&&{t:'ログ'+(c.need>1?c.n+'/'+c.need:c.n+'枚'),ok:c.ok}};
const lcT=c=>`<span class="lci ${c.ok?'ok':''}">${c.t} <b>${c.need>1?`${c.n}/${c.need}枚`:`${c.n}枚`}</b> ${c.ok?'✓ OK':c.need>1?`あと${c.left}枚`:'まだなし'}${c.names?`<small>${c.names.map(x=>`${x.ok?'✓':'・'}${x.name}`).join('　')}</small>`:''}${c.note?`<small>${c.note}</small>`:''}</span>`;
const lcH=(no,nos,p,why)=>{const a=logNeed(no,nos,why);return a.length?`<div class="lcd"><b>${esc(who(p))}のログ（${nos.length}枚）</b>${a.map(lcT).join('')}</div>`:''};
const nosOf=x=>x.log.map(c=>c.no);
// ---- 開始画面
const arc=m=>{const n=[...COLS].map(k=>Object.entries(m).reduce((s,[c,v])=>s+(CARDS[c].type==='L'&&CARDS[c].col.includes(k)?v:0),0)),x=Math.max(1,...n);return`<svg class="arc" viewBox="0 0 200 104" role="img" aria-label="色ごとの枚数 ${n.map((v,i)=>CN[COLS[i]]+v).join(' ')}">${n.map((v,i)=>{const r=94-i*11,l=Math.PI*r,p=`M${100-r} 100A${r} ${r} 0 0 1 ${100+r} 100`;return`<path d="${p}" fill="none" stroke="var(--line)" stroke-width="8"/><path d="${p}" fill="none" stroke="var(--${COLS[i]})" stroke-width="8" stroke-dasharray="${l*v/x} 999"/>`}).join('')}</svg>`};
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// チャンネル画像。画像を読み込み直した時は redraw() が data-im を見て差し替える
const imIn=no=>img[no]||COLC[no]?`<img src="${img[no]||COLC[no].im}" alt="" loading="lazy" onerror="this.remove()">`:'',chIm=(no,at='')=>`<span class="chi" data-im="${no}" ${at}>${imIn(no)}</span>`;
const tin=(id,sub)=>{const d=raw(id),c=CARDS[d.ch];return`${chIm(d.ch)}<b>${esc(d.name)}</b><span class="tp"><span>${d.name===c.name?'':`<span>${c.name}</span>`}<strong>${c.cls}</strong></span>${arc(d.m)}</span>${sub?`<span>${sub}</span>`:''}`};
const view=v=>{for(const i of['start','game','build','lobby','own'])$(i).hidden=i!==v;$('act').hidden=v!=='game';const rt=document.documentElement.classList;rt.toggle('play',v==='game');rt.remove('lgo','mno');fxOff();$('undo').hidden=$('hint').hidden=v!=='game'||!!net?.spec;scrollTo(0,0);window.NNsync?.flush()};
function start(){clearTimeout(tm);me=0;net=null;view('start');window.NN?.home?.();if(!raw(my)||!deckOf(my))my='SD04';
 const tile=(id,sub)=>{const bad=!deckOf(id);return`<div class="dk" data-on="${id===my}"><button data-d="${id}" aria-pressed="${id===my}" ${bad?'disabled':''}>${tin(id,bad?'未完成のデッキです':sub)}</button><button class="ed" data-e="${id}">${id.startsWith('my:')?'編集する':'コピーして編集'}</button></div>`};
 $('mydeck').innerHTML=decks.map(d=>tile('my:'+d.id)).join('')+`<div class="dk add"><button data-new="1"><b>新しいデッキを作る</b><span>チャンネルカードを選んで組みます</span></button></div>`;
 $('stdeck').innerHTML=ks.map(d=>tile(d,DECKS[d].tip)).join('');$('exdeck').innerHTML=Object.keys(ex).map(d=>tile(d)).join('');
 const v=$('opd').value||store.get('nn-set')?.op||'r',g=(l,a)=>`<optgroup label="${l}">${a.map(id=>`<option value="${id}">${esc(raw(id).name)}</option>`).join('')}</optgroup>`;
 $('opd').innerHTML='<option value="r">ランダム</option>'+g('スターター',ks)+g('ブースターの見本',Object.keys(ex))+(decks.some(d=>deckOf('my:'+d.id))?g('自分のデッキ',decks.map(d=>'my:'+d.id).filter(deckOf)):'');$('opd').value=v;if(!$('opd').value)$('opd').value='r';
 // 使うデッキは下のタイルとドロップダウンの両方から選べる
 $('myd').innerHTML=(decks.length?`<optgroup label="自分のデッキ">${decks.map(d=>{const id='my:'+d.id,bad=!deckOf(id);return`<option value="${id}" ${bad?'disabled':''}>${esc(d.name)}${bad?'（未完成）':''}</option>`}).join('')}</optgroup>`:'')+g('スターター',ks)+g('ブースターの見本',Object.keys(ex));$('myd').value=my;
 imst();$('resume').hidden=!store.get('nn-game2')}
const pickMy=id=>{my=id;store.set('nn-set',{...store.get('nn-set'),my});const y=scrollY;start();scrollTo(0,y)};
$('myd').onchange=e=>pickMy(e.target.value);
$('start').onclick=e=>{const b=e.target.closest('[data-d],[data-e],[data-new]');if(!b)return;if(b.dataset.d)pickMy(b.dataset.d);else if(b.dataset.new)edit(null);else edit(b.dataset.e)};
{const s=store.get('nn-set');if(s){$('lv').value=s.lv;$('fst').value=s.f}}
$('go').onclick=()=>{const op=$('opd').value,f=$('fst').value;store.set('nn-set',{my,op,lv:$('lv').value,f});
 begin({seed:Math.random()*2**32>>>0,decks:[deckOf(my)||'SD04',deckOf(op==='r'?(a=>a[Math.random()*a.length|0])([...ks,...Object.keys(ex)]):op)||'SD01'],first:f==='r'?Math.random()*2|0:+f},+$('lv').value,[])};
$('resume').onclick=()=>{const s=store.get('nn-game2');try{begin(s.o,s.lvl,s.rec)}catch{store.set('nn-game2',null);start()}};
function begin(oo,l,r){me=0;net=null;o=oo;lvl=l;notes=[];focus=null;replay(r);view('game');loop()}
function replay(r){lopen='';llen=-1;g=new Game(o);g.rndAI=n=>Math.random()*n|0;for(const a of r)g.answer(a);rec=r.slice();g.fxEv=[];fxR=[];phK=null;zs=null;ovS=!!g.over;fxOff();sel=[];notes=notes.filter(n=>n.at<=g.log.length)}
function put(a){if(net){net.put(a);return}g.answer(a);rec.push(a);sel=[];store.set('nn-game2',g.over?null:{o,lvl,rec});loop()}
function loop(){clearTimeout(tm);draw();if(net||!g.req||g.req.p===me)return;
 const slow=['main','action','color','react','target'].includes(g.req.kind);tm=setTimeout(()=>{const r=g.req;let t=think(g,r);
  if(lvl===1&&Math.random()<.35&&['main','action','color','target','react'].includes(r.kind)){const n=Math.random()*r.opts.length|0;t={a:r.min?[n]:[],why:'やさしいCPUの気まぐれです'}}
  if(['main','action','react'].includes(r.kind)&&t.why&&r.opts[t.a[0]]?.v!=='end')notes.push({at:g.log.length,t:t.why});put(t.a)},slow?800:200)}
function lastMine(){const t=new Game(o),who=[];for(const a of rec){who.push(t.req.p);t.answer(a)}return who.lastIndexOf(me)}
function undo(){if(net){net.undo();return}clearTimeout(tm);const i=lastMine();if(i<0)return;replay(rec.slice(0,i));store.set('nn-game2',{o,lvl,rec});focus=null;loop()}
// ---- 描画。観戦中（net.spec）は、手札とセットを伏せた写し（spec.js）だけを描く
function draw(){const sp=net?.spec?pubView(g):null,P=sp?sp.p:g.p,pw=c=>sp?c.pw:g.pw(c),foe=1-me,opn=net?net.foe():'CPU',r=g.req&&g.req.p===me&&!(net&&net.busy())?g.req:null,h=r&&(hint||one===rec.length)?think(g,r):null,now=Date.now(),nev=g.fxEv.splice(0),mv=moves(!!sp),/* オンラインは続けて2回描くので、演出を150ms残す */ev=(fxR=[...fxR.filter(e=>now-e.at<150),...nev.map(e=>({...e,at:now}))]),pop=new Map(ev.filter(e=>e.id&&fxOn).map(e=>[e.id,e.t==='enter'?'land':'pop'])),pk=ev.filter(e=>fxOn&&(e.t==='flip'||e.t==='hit'));
 srcR=new Map(mv.map(m=>[m.id,m]).filter(([id,m])=>m.from=zoneAt(m.a,id,!!sp)));sounds(nev,mv);
 const idx={};r?.opts.forEach((x,i)=>{const k=x.card?'c'+x.card:x.color!=null?'k'+x.p+x.color:x.ch!=null?'ch'+x.ch:'b'+i;(idx[k]??=[]).push(i)});
 const mark=k=>{const a=idx[k];return a?`can ${a.some(i=>sel.includes(i))?'sel':''} ${h&&a.some(i=>h.a.includes(i))?'hint':''}`:''};
 // 選択中の目印。並べ替えは順番、ほかは✓。src＝今コストを払うカード・攻撃しているカード
 const selAt=id=>{const n=r?sel.findIndex(i=>r.opts[i]?.card===id):-1;return n<0?'':`aria-pressed="true" data-s="${r.kind==='order'?n+1:'✓'}"`};
 const card=(c,p)=>face(c.no,`${c.rest?'rest':''} ${mark('c'+c.id)} ${pop.get(c.id)||''} ${r&&(r.src===c.id||r.att===c.id)?'src':''}`,`data-c="${c.id}" ${selAt(c.id)}`,pw(c),p==null?null:lbdg(c.no,nosOf(P[p])));
 const slot=(c,p)=>c?`<div class="slot">${card(c,p)}<span class="${c.mod?'up':''}">${T3(pw(c))}</span>${c.frz||c.mute||c.noBlk||c.allc?`<br><small>${c.allc?'全色':c.frz?'起きない':c.noAtk?'動けない':c.mute?'コール不可':'ブロック不可'}</small>`:''}</div>`:'<div class="slot e"></div>';
 // 盤面は公式プレイマットの配置。奥（#op）は手前（#me）を180度回した並びで、置き場所はCSSの grid-area と row-reverse で決める
 const whose=p=>esc(sp||p!==me?who(p):'自分'),lb=t=>`<small class="zl">${t}</small>`,ez='<div class="c ez"></div>',un=x=>x?.under.length?`<small class="un">下${x.under.length}枚</small>`:'',cnt=n=>`<b class="cn">${n}</b>`;
 // 自分のセットも裏向きで置き、名前だけ添える。相手と観戦では、カードを特定できるものは何も出さない
 const setC=(x,p)=>!x.set?ez:sp||p===foe?'<div class="c back" role="img" aria-label="裏向きのセットカード"></div>':`<button class="c back own ${mark('c'+x.set.id)} ${pop.get(x.set.id)||''}" data-c="${x.set.id}" ${selAt(x.set.id)} aria-label="セット中の${CARDS[x.set.no].name}（裏向き）"><span class="sn">${CARDS[x.set.no].name}</span></button>`;
 const low=(x,p)=>`<div class="low"><div class="zc">${setC(x,p)}${lb('SET AREA')}</div><div class="zc">${face(x.ch,mark('ch'+p),`data-ch="${p}" data-s="✓"`,null,lbdg(x.ch,nosOf(x)))}${un(x)}</div><div class="zc">${x.stage?card(x.stage,p):ez}${un(x.stage)}${lb('STAGE AREA')}</div></div>`;
 // 山札は枚数しか使わない。--t＝枚数に合わせた山の厚み
 const thick=n=>`--t:${Math.min(6,Math.ceil(n/8))}px`,dkp=(x,p,n=x.deck.length)=>`<div class="zc dkp" role="img" aria-label="${whose(p)}のデッキ 残り${n}枚"><div class="pl" style="${thick(n)}">${n?'<div class="c db"><i>にじ<br>なな</i></div>':ez}${cnt(n)}</div>${lb('DECK')}</div>`;
 const lgp=(x,p,n=x.log.length)=>`<div class="zc lgp"><div class="pl" style="${thick(n)}">${n?face(x.log[n-1].no,'',`data-log="${p}" aria-label="${whose(p)}のログ ${n}枚。一番上は${CARDS[x.log[n-1].no].name}。押すと一覧"`)+cnt(n):ez}</div>${lb('LOG')}</div>`;
 const line=(x,p)=>`<div class="clr" role="group" aria-label="${whose(p)}のカラーライン">${x.line.map((c,i)=>`<button class="k ${c.up?'':'kb'} ${mark('k'+p+i)} ${pk.some(e=>e.p===p&&e.c===c.c)?'pop':''}" data-k="${p}${i}" style="${c.up?`background:var(--${c.c})`:''}" aria-label="上から${i+1}枚目 ${c.up?CN[c.c]:'裏の色'}">${c.up?CN[c.c]:'？'}</button>`).join('')}${lb('COLOR<br>LINE')}</div>`;
 const niji=(x,p)=>`<div class="niji" role="img" aria-label="${whose(p)}のにじエリア ${x.niji.length}/7 ${x.niji.map(k=>CN[k]).join(' ')}">${[...COLS].map(k=>`<i class="${x.niji.includes(k)?'on':''}" style="--k:var(--${k})">${x.niji.includes(k)?CN[k]:''}</i>`).join('')}</div>`;
 const bar=(x,p)=>`<div class="bar"><b>${sp?esc(who(p)):p===foe?esc(opn):'あなた'}：${esc(x.name)}</b>${sp||p===foe?`<span>手札 ${x.hand.length}</span>`:''}<span>にじエリア ${x.niji.length}/7</span>${g.act===p&&!g.over&&g.turn?`<span class="up">▶ ターン${g.turn}</span>`:''}</div>`;
 const fld=(x,p)=>`<div class="fld"><span class="fl">FIELD</span><div class="row">${[0,1,2,3,4].map(i=>slot(x.field[i],p)).join('')}</div></div>`,mat=(x,p)=>line(x,p)+fld(x,p)+dkp(x,p)+low(x,p)+lgp(x,p)+niji(x,p);
 const backs=x=>`<div class="hb" role="img" aria-label="手札 ${x.hand.length}枚（裏向き）">${[...x.hand].map((_,i,{length:n})=>{const k=i-(n-1)/2;/* 扇の角度・高さ・間隔は枚数だけで決める */return`<i class="c back" style="--r:${(k*Math.min(5,36/n)).toFixed(1)}deg;--y:${(k*k*Math.min(.9,40/n/n)).toFixed(1)}px;--p:${Math.min(20,220/n).toFixed(1)}px"></i>`}).join('')}</div>`,a=P[me],b=P[foe],sc=$('hand')?.scrollLeft||0;
 $('op').setAttribute('aria-label',sp?who(foe):'相手');$('me').setAttribute('aria-label',sp?who(me):'自分');
 // 手札と名前の行は、3D表示で傾ける卓（#tbl）の外に平らなまま出す。3Dの有無で変わるのは見た目（CSSの .t3）だけ
 $('game').classList.toggle('t3',d3);$('game').classList.toggle('sp',!!sp);$('fxb').setAttribute('aria-pressed',fxOn);$('d3').setAttribute('aria-pressed',d3);$('snb').setAttribute('aria-pressed',SFX.on);
 $('ob').innerHTML=bar(b,foe)+backs(b);$('op').innerHTML=mat(b,foe);$('me').innerHTML=mat(a,me);
 $('mb').innerHTML=(sp?backs(a):`<div id="hand">${a.hand.map(c=>card(c,me)).join('')}</div>`)+bar(a,me);if(!sp)$('hand').scrollLeft=sc;veil();
 // 行動欄
 const wn=net?.watch()||0;/* 新しい出来事を先頭に大きく、1つ前は小さく添える */const lg=(sp||g).log,l1=l=>esc((l.g?`${CARDS[l.g.no].name}［${l.g.why}］`:'')+ltxt(l.t)),n1=lg.at(-1),n2=lg.at(-2);$('last').innerHTML=(n1?`<b class="lt ${n1.p===me?'my':''}">${esc(who(n1.p))}</b><b>${l1(n1)}</b>`:'')+(n2?` <span class="lp">← ${l1(n2)}</span>`:'')+(wn?` <span class="lp">｜ 観戦中 ${wn}人</span>`:'');const vis=new Set([...a.hand,...a.field,...b.field,a.stage,a.set].filter(Boolean).map(c=>c.id)),B=$('btns');B.innerHTML='';
 const btn=(t,f,go,dis)=>{const e=document.createElement('button');e.className='b'+(go?' go':'');e.textContent=t;e.disabled=!!dis;e.onclick=f;B.append(e);return e};
 // ログから選ぶ時は新しい順。今払ったコストのカードが先頭に来る
 const inLog=c=>g.p[c.o].log.includes(c),tcs=cs=>cs.length&&cs.every(inLog)?cs.sort((a,b)=>g.p[b.o].log.indexOf(b)-g.p[a.o].log.indexOf(a)):cs;
 $('tray').innerHTML=r?(r.show?(u=>r.show.map(no=>{const q=r.opts.findIndex((x,i)=>x.c?.no===no&&!u.has(i));if(q>=0)u.add(q);return q>=0?card(r.opts[q].c):face(no,'',`data-no="${no}" style="opacity:.55"`)}))(new Set).join(''):tcs(r.opts.filter(x=>x.card&&!vis.has(x.card)).map(x=>x.c)).map(c=>inLog(c)&&g.paid.includes(c.id)?`<div class="tc">${card(c)}<small>今のコスト</small></div>`:card(c)).join('')):'';if(trayR!==r){trayR=r;$('tray').scrollLeft=$('tray').scrollTop=$('inf').scrollTop=0}
 // 選ぶカードがフィールドにしかない時は bd を付ける。横向きスマホでは、ボタンを盤面の下端に重ねる
 const onF=new Set([...a.field,...b.field].map(c=>c.id)),oc=r?.opts.filter(x=>x.card)||[];$('dock').classList.toggle('bd',!!oc.length&&r.kind!=='main'&&oc.every(x=>onF.has(x.card)));
 // 横向きスマホだけに出す、色を選ぶボタン（盤面のカラーラインが細いため）。番号は盤面の上から。裏の色は？のまま
 $('kx').innerHTML=r?r.opts.map((x,i)=>x.color==null?'':`<button class="b ${h?.a.includes(i)?'hint':''}" data-k="${x.p}${x.color}" ${x.c.up?`style="background:var(--${x.c.c})"`:''} aria-label="上から${x.color+1}枚目 ${x.c.up?CN[x.c.c]:'裏の色'}"><small>${x.color+1}</small>${x.c.up?CN[x.c.c]:'？'}</button>`).join(''):'';
 $('why').textContent=h?`おすすめ：${h.a.map(i=>lab(r,i)).join('、')||'選ばない'}。${h.why}`:'';
 if(g.over){$('msg').textContent=(sp?who(g.over.w)+'の勝ち！ ':g.over.w===me?'あなたの勝ち！ ':opn+'の勝ち。')+g.over.why;if(net)net.end(btn);else{btn('同じ配りでもう一度',()=>begin(o,lvl,[]),1);btn('新しい対戦',start);btn('最後の1手を戻す',undo)}}
 else if(!r)$('msg').textContent=net?net.wait():'CPUが考えています…';
 else{const s0=g.src;$('msg').textContent=(s0&&(s0.ev||s0.lazy)?`【${CARDS[s0.no].name}・${s0.why}】`:'')+r.prompt+(r.max>1?`（${r.kind==='cost'?sel.reduce((s,i)=>s+r.w[i],0)+'/'+r.need:sel.length+'/'+r.max}）${r.kind==='order'?sel.map((i,n)=>`${n+1}.${CARDS[r.opts[i].c.no].name}`).join(' '):''}`:'');
  if(r.kind==='main'||r.kind==='action'){const s=r.opts[sel[0]];if(s)for(const i of idx[s.card?'c'+s.card:'ch'+s.ch]){const x=r.opts[i];btn(x.v==='play'?`使う（コスト${CARDS[x.c.no].lv}枚）`:x.v==='call'?`カラーコール（当たる確率${Math.round(hitP(g,x.c,me)*100)}%）`:x.label,()=>put([i]),1)}}
  else if(r.opts.some(x=>x.card)){if(r.max>1){const bad=r.ok?!r.ok(sel):sel.length<r.min,left=r.kind==='cost'?r.need-sel.reduce((s,i)=>s+r.w[i],0):r.min-sel.length;btn(!bad?(sel.length?'決定':'選ばずに決定'):left>0?`決定（あと${left}枚${r.ok&&r.kind==='cost'?'分':''}）`:'決定（選びすぎ）',()=>put(sel),1,bad);if(r.kind==='cost')btn('おまかせで選ぶ',()=>{sel=think(g,r).a;draw()})}else if(sel.length)btn(r.opts[sel[0]].label||'これにする',()=>put(sel),1);
   if(r.cancel)btn('使うのをやめる',()=>net?net.cancel():undo());if(!r.min&&r.max===1)btn(r.kind==='react'?'止めない':r.kind==='set'?'セットしない':'選ばない',()=>put([]))}
  r.opts.forEach((x,i)=>{if(!x.card&&x.color==null&&x.ch==null)btn(x.label,()=>put([i]),['mull','kagami','yes','where'].includes(r.kind))})}
 if(net)net.bar(btn);$('undo').disabled=!rec.length||!!(net&&net.busy());$('hint').setAttribute('aria-pressed',hint);$('hint').textContent=hint?'おすすめ：表示中':'おすすめ';
 // ボタンの上に添える短い案内と、今かかわっているログ条件。コストを選んでいる間は、選んだ札もログに入れて数える
 $('dmsg').textContent=r?['main','action'].includes(r.kind)?'':r.prompt:B.querySelector('.go')?$('msg').textContent:'';
 {const s=r&&(r.kind==='main'?(c=>c&&{no:c.no,p:me})(r.opts[sel[0]]?.c||(r.opts[sel[0]]?.ch!=null?{no:a.ch}:null)):g.src),ad=r?.kind==='cost'?sel.map(i=>r.opts[i].c.no):[];
  $('lcn').innerHTML=s?lcH(s.no,[...nosOf(P[s.p]),...ad],s.p,r.kind==='main'?'':s.why)+(ad.length&&logOf(s.no)?'<small>選んだコストも含めた枚数です</small>':''):''}
 $('dock').hidden=!$('tray').childElementCount&&!$('kx').childElementCount&&!B.childElementCount;
 detail();drawLog();steps(nev);fly(mv,fxOn?cineOf(nev):null,!!sp)}
// ---- カードの移動。前に描いた時と今とで、置き場所が変わったカードを探して、元の位置から滑らせる
function zones(){const m=new Map;for(const x of g.p){const add=(cs,z,h)=>{for(const c of cs)if(c){m.set(c.id,{p:x.i,z,no:c.no,h});add(c.under||[],'under',c.id)}};
  add(x.hand,'hand');add(x.field,'field');add(x.log,'log');add(x.deck,'deck');add([x.set],'set');add([x.stage],'stage');add(x.under,'under')}return m}
const mvOrd={log:0,deck:1,under:1,set:1,field:2,stage:2,hand:3};
// s・e＝動き始めと終わりに表を見せてよいか。相手や観戦で見えない場所へ行くカードは、最初から最後まで裏にする
function moves(sp){const old=zs,now=zs=zones(),out=[];if(!old)return out;const mine=v=>!sp&&v.p===me,vis=v=>['field','stage','log'].includes(v.z)||v.z==='hand'&&mine(v);
 for(const[id,b]of now){const a=old.get(id);if(!a||a.z===b.z&&a.p===b.p)continue;const e=vis(b);out.push({id,a,b,s:vis(a)&&(e||mine(b)),e})}
 return out.sort((x,y)=>mvOrd[x.b.z]-mvOrd[y.b.z])}
// 置き場所の画面上の中心と幅。ヨコのカードや3D表示でも、短い辺をカードの幅とみなす
function zoneAt(v,id,sp){const s=$(v.p===me?'me':'op'),bx=$(v.p===me?'mb':'ob'),q=(e,x)=>e?.querySelector(x),own=v.p===me&&!sp;
 const c={hand:()=>own?[q($('hand'),`[data-c="${id}"]`),$('hand')]:[q(bx,'.hb'),bx],field:()=>[q(s,`[data-c="${id}"]`),q(s,'.fld')],stage:()=>[q(s,`[data-c="${id}"]`),q(s,'.low .zc:nth-child(3) .c')],
  set:()=>[q(s,'.low .zc:nth-child(1) .c')],deck:()=>[q(s,'.dkp .pl')],log:()=>[q(s,'.lgp .pl')],under:()=>[v.h?q(s,`[data-c="${v.h}"]`)||q(s,'.low .zc:nth-child(3) .c'):q(s,'[data-ch]')]}[v.z]();
 for(const e of c){const r=e?.getBoundingClientRect();if(r?.width&&r.height)return{x:Math.max(-30,Math.min(innerWidth+30,r.left+r.width/2)),y:Math.max(-40,Math.min(innerHeight+40,r.top+r.height/2)),w:Math.max(24,Math.min(r.width,r.height,200))}}return null}
const calm=()=>!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
// 移動が終わるまで、行き先のカードを透明にする（押すことはできる）。描き直しても続くように、描くたびに呼ぶ
function veil(){const t=Date.now();for(const[id,u]of hid){const e=u>t&&$('game').querySelector(`[data-c="${id}"]`);if(e)e.animate?.([{opacity:0},{opacity:0}],{duration:u-t});else if(u<=t)hid.delete(id)}}
// cn＝同時に出る演出。その主役のカードは、演出（cine）の方が元の位置から飛んでくるので、ここでは動かさない
function fly(mv,cn,sp){if(!fxOn||calm()||!mv.length)return;const T=400,now=Date.now(),skip=cn&&bigC(cn)?cn.to??cn.id:null;let i=0;
 for(const m of mv){const a=m.from,b=zoneAt(m.b,m.id,sp),k=m.b.z!=='log'&&m.b.z!=='deck'&&m.b.z!=='under';if(m.id===skip){if(k)hid.set(m.id,now+760);continue}if(!a||!b||i>=12)continue;
  const d=i++*55,el=document.createElement('div');if(!el.animate)return;el.className='fy';el.style.cssText=`--w:${b.w|0}px`;
  // 番号を入れるのは、表を見せてよい時だけ
  const up=m.s||m.e?face(m.b.no,'fu','tabindex="-1"'):'',bk=m.s&&m.e?'':'<div class="c back"></div>';el.innerHTML=m.s?up+bk:bk+up;$('fly').append(el);
  el.animate([{transform:`translate(${a.x|0}px,${a.y|0}px) scale(${(a.w/b.w).toFixed(2)})`},{transform:`translate(${b.x|0}px,${b.y|0}px) scale(1)`}],{duration:T,delay:d,easing:'cubic-bezier(.35,.1,.25,1)',fill:'both'});
  if(m.s!==m.e){const o={duration:T,delay:d,fill:'both'};el.children[0].animate([{transform:'scaleX(1)'},{transform:'scaleX(1)',offset:.45},{transform:'scaleX(0)',offset:.65},{transform:'scaleX(0)'}],o);el.children[1].animate([{transform:'scaleX(0)'},{transform:'scaleX(0)',offset:.65},{transform:'scaleX(1)',offset:.85},{transform:'scaleX(1)'}],o)}
  if(k)hid.set(m.id,now+d+T);setTimeout(()=>el.remove(),d+T+30)}
 veil()}
// ---- 効果音（sfx.js）。公開された出来事と、カードが動いたことだけを使う
function sounds(nev,mv){const has=t=>nev.some(e=>e.t===t),j=nev.find(e=>e.t==='judge');let i=0;
 for(const m of mv.slice(0,8))SFX.play(m.b.z==='hand'?'draw':m.a.z==='deck'&&m.e?'flip':'place',i++*.055+(m.b.z==='hand'?0:.25));
 if(has('call'))SFX.play('call');if(has('atk'))SFX.play('atk',.1);if(has('flip'))SFX.play('flip',.05);if(j)SFX.play(j.ok?'ok':'ng',.2);if(has('fx'))SFX.play('fx',.15);
 if(g.over&&!ovS){ovS=true;SFX.play(net?.spec||g.over.w===me?'win':'lose',.5)}}
SFX.on=!store.get('nn-mute');$('snb').onclick=()=>{SFX.on=!SFX.on;store.set('nn-mute',!SFX.on);$('snb').setAttribute('aria-pressed',SFX.on);setTimeout(()=>SFX.play('fx'),80)};
// ---- フェーズのステップ表示と、ターン・フェーズの短いお知らせ（操作は遮らず、自動で消える）
const PH=['スタート','メイン','アクション','セット','エンド'];
function steps(nev){const n=PH.indexOf(g.phase),k=g.turn+'|'+g.phase,old=phK,t=g.turn?`${who(g.act)}のターン`:'対戦の準備';phK=k;
 $('phb').classList.toggle('foe',!!g.turn&&g.act!==me);$('pht').textContent=g.over?'対戦終了':t;$('phl').innerHTML=PH.map((x,i)=>`<li ${g.over||n<0?'':i===n?'class="now" aria-current="step"':i<n?'class="done"':''}>${x}</li>`).join('');
 const c=fxOn?cineOf(nev):null;if(c)cine(c);if(fxOn)fxPush(nev.filter(e=>e.t==='fx'));if(!g.over&&old!==null&&old!==k&&g.turn)SFX.play('phase',.05);
 if(g.over){clearTimeout(banT);banP=null;$('ban').classList.remove('on');return}
 if(!fxOn)return;
 if(old!==null&&old!==k&&g.turn){const nt=old.split('|')[0]!==''+g.turn;banner(nt?`<b>${esc(t)}</b><span>${g.phase} フェーズ</span>`:`<b>${g.phase} フェーズ</b>`,c?1050:0);return}
 if(c&&banP)banner(banP,1050);else if(c)$('ban').classList.remove('on')}
// wait＝演出が終わるまで待ってから出す
function banner(h,wait){const b=$('ban');clearTimeout(banT);b.classList.remove('on');banP=wait?h:null;if(wait){banT=setTimeout(()=>banner(h),wait);return}b.innerHTML=h;void b.offsetWidth;b.classList.add('on');banT=setTimeout(()=>b.classList.remove('on'),1400)}
function fxOff(){clearTimeout(banT);clearTimeout(cinT);banP=null;$('ban').classList.remove('on');$('cine').className='';clearTimeout(fxT);fxQ=[];fxNow=null;fxL=false;$('fxt').className='';$('fly').innerHTML='';hid.clear()}
// 操作欄をよけた範囲。横向きスマホでは操作欄が右側にある。ab＝下の余白、rt＝右の余白
function area(){const a=$('act').getBoundingClientRect();return a.left>innerWidth*.3?{ab:0,rt:innerWidth-a.left}:{ab:Math.min(a.height,innerHeight*.65),rt:0}}
// ---- 効果のテロップ。どのカードの、どんな効果かを1枚ずつ順番に出す。engine.js の fx（公開カードだけ）と、カードの効果文しか使わない
const fxTx=(no,why)=>{if(why==='ブロッカー')return'相手の攻撃やカラーコールを止め、代わりにバトルする。';const l=CARDS[no].text.split('\n'),tr=why.startsWith('トリガー'),x=(l.find(t=>t.startsWith('トリガー')===tr)||l[0]).replace(/^[^：。]+：/,'');return x.length>70?x.slice(0,69)+'…':x};
function fxPush(a){if(!a.length)return;fxQ.push(...a);if(fxQ.length>8)fxQ.splice(0,fxQ.length-8);if(!fxNow||fxL)fxShow()}
function fxShow(){clearTimeout(fxT);fxL=false;const e=fxNow=fxQ.shift()||null,b=$('fxt');if(!e){b.className='';return}
 // 自分が選ぶ番の間は、上の端に小さく出す
 const{ab,rt}=area(),mine=e.p===me,cho=!net?.spec&&!g.over&&g.req?.p===me,low=mine&&!cho,d=CARDS[e.no],im=img[e.no];
 b.innerHTML=`<div class="fxc"><i class="${d.type}" ${im?`style="background-image:url(${im})"`:''}></i><div><b><small>${esc(who(e.p))}</small>${cnm(e.no)}</b><span>${e.why}・${e.none?'何も起きず':'効果発動'}</span><p>${fxTx(e.no,e.why)}</p>${e.log?logNeed(e.no,e.log,e.why).slice(0,2).map(c=>`<em class="${c.ok?'ok':''}">ログ：${c.t} ${c.need>1?c.n+'/'+c.need:c.n}枚${c.ok?' ✓':c.need>1?` あと${c.left}枚`:''}</em>`).join(''):''}</div></div>`;
 b.style.right=rt+'px';b.style.bottom=low?ab+66+'px':'auto';b.className=`on ${mine?'my':'foe'} ${cho?'cho':''} ${low?'':'tp'}`;
 // 続きがあれば0.9秒で次へ。最後の1枚は、次が来るまで少し長く残す
 fxT=setTimeout(()=>{if(fxQ.length)fxShow();else{fxL=true;fxT=setTimeout(fxShow,700)}},900)}
$('fxb').onclick=()=>{fxOn=!fxOn;store.set('nn-nofx',!fxOn);if(!fxOn)fxOff();if(g)draw()};
// 横向きスマホ用：たたんだメニューと、盤面に重ねる対戦の記録
{const rt=document.documentElement.classList;$('lgb').onclick=()=>{rt.toggle('lgo');if(rt.contains('lgo'))$('log').scrollTop=1e7};
 document.addEventListener('click',e=>{if(e.target.closest?.('#hm'))rt.toggle('mno');else rt.remove('mno');$('hm').setAttribute('aria-expanded',rt.contains('mno'));$('lgb').setAttribute('aria-pressed',rt.contains('lgo'))})}
// ---- 行動の演出。使うのは engine.js の fxEv（公開カードだけ）で、手札やセットの中身は見ない。新しい演出が前の演出を置き換える
const cineOf=nev=>nev.filter(e=>['use','call','judge','atk'].includes(e.t)).pop()||nev.filter(e=>e.t==='enter'&&e.ef).pop();
const bigC=e=>e.t==='use'||e.t==='enter';
function cine(e){const el=$('cine'),nm=`『${CARDS[e.no].name}』`,ty=CARDS[e.no].type,{ab,rt}=area(),H=innerHeight-ab,q=$('persp').getBoundingClientRect(),w=Math.max(64,Math.min(q.width*.3,200,H*.4)),y=H*.42,mid=q.left+q.width/2,big=bigC(e),x=big?mid:q.left+Math.max(w*.62,q.width*.2),
  cl=(v,a,b)=>Math.max(a,Math.min(b,v)),cd=(no,x,w,cls,v='')=>`<div class="cc ${cls}" style="--w:${w|0}px;left:${x|0}px;top:${y|0}px;${v}">${face(no,'','tabindex="-1"')}${cls.includes('rv')?'<div class="c back cb"></div>':''}</div>`;let h,t;
 if(big){ // 場に出たカードの位置へ縮みながら収まる。画面の外なら端で止める
  // 元の位置（手札など）から飛んでくる。見えない場所にあったカードは、裏向きで出てきて途中でめくれる
  const m=srcR.get(e.to??e.id),f=m?.from,r=($('persp').querySelector(`[data-c="${e.to??e.id}"]`)||$(e.p===me?'me':'op').querySelector('.lgp .pl'))?.getBoundingClientRect(),dx=r?cl(r.left+r.width/2,0,innerWidth)-x:0,dy=r?cl(r.top+r.height/2,0,H)-y:0;
  h=cd(e.no,x,w,m&&!m.s?'in rv':'in',`--dx:${dx|0}px;--dy:${dy|0}px;--sc:${r?.4:.8};${f?`--sx:${f.x-x|0}px;--sy:${f.y-y|0}px;--ss:${(f.w/w).toFixed(2)};--so:1`:''}`);t=e.t==='enter'?`${nm}が効果で登場！`:ty==='L'?`${nm}を登場！`:`${TY[ty]}${nm}を使用！`}
 else if(e.t==='call'){const r=$(e.p===me?'op':'me').querySelector('.clr')?.getBoundingClientRect(),ax=x+w*.4,tx=r?r.left+r.width/2:mid,ry=r?cl(r.top+r.height/2,24,Math.max(24,H-60)):y,L=Math.max(110,Math.hypot(tx-ax,ry-y));
  h=`<div class="ar" style="left:${ax|0}px;top:${y|0}px;width:${L|0}px;rotate:${Math.atan2(ry-y,tx-ax).toFixed(3)}rad"><i></i></div>`+cd(e.no,x,w,'lf');t=`アクションフェイズ、${nm}でカラーコール！`}
 else if(e.t==='judge'){h=cd(e.no,x,w,'lf')+`<div class="big ${e.ok?'ok':'ng'}" style="left:${mid|0}px;top:${y|0}px">${e.ok?'成功！':'失敗…'}<i class="chip" style="background:var(--${e.c})">${CN[e.c]}</i></div>`;t=`${nm}の${e.sp?'SPコール':'カラーコール'}${e.ok?`成功！ ${CN[e.c]}をにじエリアへ`:`失敗… めくれた色は${CN[e.c]}`}`}
 else{h=cd(e.no,x,w,'lf')+cd(e.d,q.right-Math.max(w*.45,q.width*.16),w*.66,'tg')+`<div class="big at" style="left:${mid|0}px;top:${y|0}px">アタック！</div>`;t=`${nm}で『${CARDS[e.d].name}』を攻撃！`}
 clearTimeout(cinT);el.style.bottom=ab+'px';el.style.right=rt+'px';el.innerHTML=h+`<div class="tel"><small>${esc(who(e.p))}</small>${t}</div>`;el.className='on';cinT=setTimeout(()=>{el.className=''},1100)}
$('d3').onclick=()=>{d3=!d3;store.set('nn-3d',d3);if(g)draw()};
// ---- 対戦の記録：カードと効果ごとにまとめる
let lopen='',llen=-1;const who=p=>net?.spec?net.name(p):p===me?'あなた':net?net.foe():'相手';
const cnm=no=>{const d=CARDS[no];return d.name+(d.lv===''?'':` Lv${d.lv}`)};
const ltxt=t=>t.replace(/\{\{P:(\d)\}\}/g,(m,p)=>who(+p)).replace(/\{\{c:(\w)\}\}/g,(m,c)=>CN[c]).replace(/\{\{([\w-]+)\}\}/g,(m,n)=>CARDS[n]?cnm(n):m);
const lhtm=(t,key)=>{let k=0;return esc(t).replace(/\{\{P:(\d)\}\}/g,(m,p)=>`<b>${esc(who(+p))}</b>`).replace(/\{\{c:(\w)\}\}/g,(m,c)=>`<i class="chip" style="background:var(--${c})">${CN[c]}</i>`).replace(/\{\{([\w-]+)\}\}/g,(m,n)=>CARDS[n]?lchip(n,key+'.'+k++):m)};
const lchip=(no,id)=>`<button class="lc" data-l="${id}" data-n="${no}" aria-expanded="${lopen===id+':'+no}">${cnm(no)}</button>`;
const lcard=id=>lopen.startsWith(id+'.')||lopen.startsWith(id+':')?(d=>`<div class="lk"><b>${d.name}</b>${stH(d)}${fxH(d)}</div>`)(CARDS[lopen.split(':')[1]]):'';
function drawLog(){let h='',cur=null,n=0;const seen=new Set,box=$('log'),end=box.scrollHeight-box.scrollTop-box.clientHeight<40,close=()=>{if(cur)h+='</div>';cur=null};
 (net?.spec?pubLog(g.log):g.log).forEach((l,i)=>{const id=l.g?.id;let why='';while(notes[n]&&notes[n].at<=i)why+=`<div class="why">CPUの理由：${esc(notes[n++].t)}</div>`;
  if(!id){close();h+=why+`<div class="${l.k==='turn'||l.k==='over'?l.k:'ln '+(l.p===me?'my':'')}">${l.k==='turn'||l.k==='over'?'':`<span class="wh2">${esc(who(l.p))}</span>`}${lhtm(l.t,i)}</div>${lcard(i)}`;return}
  if(cur!==id){close();cur=id;const f=!seen.has(id);seen.add(id);h+=`<div class="lg ${l.g.p===me?'my':''}"><div class="lh"><span class="wh2">${esc(who(l.g.p))}</span>${lchip(l.g.no,'g'+i)}<span class="tm">${l.g.why}${f?'':'（続き）'}</span></div>${lcard('g'+i)}`}
  h+=why+`<div class="ls ${l.k}">${lhtm(l.t,i)}</div>${lcard(i)}`});close();
 const y=box.scrollTop;box.innerHTML=h||'';if(g.log.length!==llen){if(end||llen<0||g.log.length<llen)box.scrollTop=1e7;else box.scrollTop=y}else box.scrollTop=y;llen=g.log.length}
$('log').onclick=e=>{const b=e.target.closest('.lc');if(!b)return;e.stopPropagation();const k=b.dataset.l+':'+b.dataset.n;lopen=lopen===k?'':k;const box=$('log');drawLog();const o=box.querySelector('.lk');if(o){const a=o.getBoundingClientRect(),z=box.getBoundingClientRect();if(a.bottom>z.bottom)box.scrollTop+=Math.min(a.bottom-z.bottom+8,a.top-z.top-40)}box.querySelector(`[data-l="${b.dataset.l}"]`)?.focus({preventScroll:true})};
const lab=(r,i)=>{const x=r.opts[i];return x.c?.no?CARDS[x.c.no].name+(x.v==='call'?'でカラーコール':x.v==='atk'?'で攻撃':''):x.color!=null?`カラーラインの上から${x.color+1}枚目`:x.label};
const limT=l=>l==='IO'?'IRIS ONE：デッキに合計1枚まで':l==='同じ#'?'限定：チャンネルと同じ#がある時だけ':l[0]==='#'?`限定：チャンネルが${l}の時だけ`:`限定：チャンネルが「${l.slice(2)}」の時だけ`;
// 効果文：タイミングを札にして、本文と分ける
const chips=c=>[...c].map(k=>`<i class="chip" style="background:var(--${k})">${CN[k]}</i>`).join(''),
fxH=d=>!d.text?'<p class="fx none">効果なし</p>':d.text.split('\n').map(l=>{if(l==='ブロッカー')return'<p class="fx"><b class="tm">ブロッカー</b>相手の攻撃かカラーコールの時、このカードをヨコにして止め、代わりにバトルする。</p>';
 const m=l.match(/^([^：。]+)：(.+)$/);if(!m)return`<p class="fx">${l}</p>`;const h=m[1].split('・').length>1&&/ターン1回|起動メイン|中・|時・/.test(m[1])?m[1].split(/・(?=ターン1回|自分|相手|バトル)/):[m[1]];return`<p class="fx">${h.map(t=>t.length<=14?`<b class="tm">${t}</b>`:`<b class="wh">${t}：</b>`).join('')}${m[2]}</p>`}).join(''),
stH=d=>`<div class="sth">${d.type==='C'?'<b class="lvb">チャンネル</b>':`<b class="lvb">Lv${d.lv}</b>`}${d.type==='L'?`<b class="pwb">${T3(d.pw)}</b>${chips(d.col)||'<span>色なし</span>'}`:d.type==='C'?`<span>${d.cls}</span>`:`<span>${TY[d.type]}</span>`}</div>`,
subH=(no,d)=>`<p class="sbt">${no}　レアリティ ${d.rar}${d.tags.length?'　#'+d.tags.join(' #'):''}</p>${d.lim?`<p class="sbt lm">${limT(d.lim)}</p>`:''}`,
info=(no,lh='')=>{const d=CARDS[no];return`<h3>${d.name}</h3>${stH(d)}${lh}${fxH(d)}${subH(no,d)}`};
function detail(){const V=net?.spec?pubView(g):g,at=typeof focus==='number'&&focus?/* 公開の場所と、自分の手札・セット・今選ぶカードだけから探す */[...V.p.flatMap(x=>[...x.field,...x.log,x.stage,...(!net?.spec&&x.i===me?[...x.hand,x.set]:[])].map(c=>[c,x.i])),...(!net?.spec&&g.req?.p===me?g.req.opts.map(x=>[x.c,x.c?.o]):[])].find(([c])=>c?.id===focus):null,no=typeof focus==='string'?focus:focus?at?.[0].no:g.p[me].ch,op=at?at[1]:focus?focusP:me,lh=no?lcH(no,nosOf(V.p[op]),op):'';$('sel').innerHTML=focus&&no?`<b>${CARDS[no].name}</b>${stH(CARDS[no])}${lh}${fxH(CARDS[no])}`:'';if(!no)return;$('det').innerHTML=(img[no]?`<img src="${img[no]}" alt="" onerror="this.remove()" class="${CARDS[no].type==='C'?'wide':''}">`:'')+info(no,lh)+(net?.spec?'':`<button class="b" data-img="${no}" style="background:var(--bg);font-size:14px">${img[no]?'画像を変える':'手元の写真をつける'}</button>`)}
function tap(e){const b=e.target.closest('[data-c],[data-k],[data-ch],[data-log],[data-img],[data-no]');if(!b)return;const d=b.dataset,r=g?.req?.p===me&&!(net&&net.busy())?g.req:null;
 if(d.img){pickNo=d.img;$('file').multiple=false;$('file').accept='image/*';$('file').click();return}
 if(d.log!=null){const x=g.p[+d.log];show(`${net?.spec?who(+d.log):+d.log!==me?(net?net.foe():'CPU'):'あなた'}のログ（${x.log.length}枚）`,[...x.log].reverse().map(c=>c.no));return}
 if(d.no){focus=d.no;focusP=me;detail();return}
 if(d.k){const i=r?.opts.findIndex(x=>x.color!=null&&d.k===''+x.p+x.color);if(i>=0)put([i]);return}
 if(d.c&&g.p[1-me].set?.id===+d.c)return;focusP=d.ch!=null?+d.ch:me;focus=d.ch!=null?g.p[+d.ch].ch:+d.c;const i=r?r.opts.findIndex(x=>d.ch!=null?x.ch===+d.ch:x.card===+d.c):-1;
 if(i>=0){if(r.max>1)sel=sel.includes(i)?sel.filter(z=>z!==i):sel.length<r.max?[...sel,i]:sel;else sel=[i]}draw()}
$('game').onclick=$('tray').onclick=$('kx').onclick=tap;
// ---- 一覧・遊び方
function show(t,nos,top=''){$('dt').textContent=t;$('db').innerHTML=top+(nos.length?nos.map(no=>`<div class="li"><div>${face(no,'',`data-img="${no}"`)}</div><div>${info(no)}</div></div>`).join(''):top?'':'<p>まだありません。</p>');if(!$('dlg').open)$('dlg').showModal();$('dlg').scrollTop=0}
let cat='SD01',cc='',inList=false;function list(){inList=true;const all=cat==='BP01'?Object.keys(CARDS).filter(k=>k.startsWith('BP01')&&(!cc||CARDS[k].cls.includes(cc))):[cat+'-001',...new Set(DECKS[cat].main)],n=Object.keys(img).length,ch=(on,at,t)=>`<button class="b" ${at} ${on?'style="background:var(--hot);color:var(--onhot)"':''}>${t}</button>`;
 show('カード一覧',all,`<div style="display:flex;flex-wrap:wrap;gap:8px">${ks.map(d=>ch(d===cat,`data-cat="${d}"`,DECKS[d].name)).join('')}${ch(cat==='BP01','data-cat="BP01"','ブースター第1弾')}</div>${cat==='BP01'?`<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px">${['','ソル','ルナ','コメット','ステラ'].map(c=>ch(cc===c,`data-cc="${c}"`,c||'全クラス')).join('')}</div>`:''}
 <p><button class="b" id="imp">画像をまとめて読み込む（ZIPも可）</button>${n?' <button class="b" id="noimg">画像をすべて外す</button>':''}　<a href="https://www.takaratomy.co.jp/products/nijisanji-7colors/card-search/" target="_blank" rel="noopener">公式カード検索で絵柄を見る</a></p><p style="font-size:14px;color:var(--sub)">今${n}枚に画像がついています。ZIPファイルはそのまま選べます。画像のファイル名に「BP01-044」「SD01-002」のようなカード番号を入れてください。カードを押すと1枚ずつつけることもできます。最初から同梱のカード画像が表示されます。自分で読み込んだ画像はこの端末の中だけに保存され、同梱画像より優先されます。</p>`)}
$('cards').onclick=list;$('dx').onclick=()=>$('dlg').close();$('dlg').onclose=()=>{inList=false};
$('db').onclick=e=>{const c=e.target.closest('[data-cat]'),k=e.target.closest('[data-cc]'),i=e.target.closest('[data-img]');if(c){cat=c.dataset.cat;list()}else if(k){cc=k.dataset.cc;list()}else if(e.target.id==='imp')bulk();else if(e.target.id==='noimg'){img={};db?.transaction('img','readwrite').objectStore('img').clear();list();redraw()}else if(i&&inList){pickNo=i.dataset.img;$('file').multiple=false;$('file').accept='image/*';$('file').click()}};
$('rules').onclick=()=>{inList=false;show('遊び方',[],`<p><b>勝ち方：</b>相手のにじエリアに7色すべてを送ると勝ち。デッキ切れになったら、自分のにじエリアの枚数が少ない方の勝ちです（同数なら、デッキが0枚の側の負け）。</p><p><b>1. スタート：</b>手札が5枚になるまで引き（5枚以上なら1枚）、ヨコのカードをタテに戻します。お互い最初のターンは飛ばします。</p><p><b>2. メイン：</b>Lvと同じ枚数を手札かフィールドからログに置いて、カードを使います。ライバーは5枚まで。出したターンから動けます。</p><p><b>3. アクション：</b>タテのライバーをヨコにして、どちらかを行います。先攻の最初のターンは飛ばします。</p><ul><li><b>カラーコール：</b>相手の色を1枚選び、ライバーの色と同じならにじエリアへ送ります。違えば表のまま残るので、次はねらって当てられます。</li><li><b>攻撃：</b>相手のヨコのライバーとパワーを比べます。低い方がログへ。同じなら両方ログへ。</li></ul><p><b>4. セット：</b>手札1枚を伏せられます。次の自分のメインフェイズから使えます。</p><p><b>ブロッカー：</b>相手の攻撃やカラーコールの時、タテのこのライバーをヨコにして、代わりにバトルします。</p><p><b>SPコール：</b>効果で行う色当て。ブロックされません。</p><p><b>トリガー：</b>相手のターン中に、指定の色がめくられると発動します。</p>`)};
$('undo').onclick=undo;$('hint').onclick=()=>{hint=!hint;draw()};$('new').onclick=()=>{if(net)net.leave();start()};$('mk').onclick=()=>{if(net)net.leave();mylist()};
// ---- 画像（この端末のIndexedDBだけに保存）
let pickNo=null,db=null;const idb=new Promise(r=>{try{const q=indexedDB.open('nijinana',1);q.onupgradeneeded=()=>q.result.createObjectStore('img');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch{r(null)}});
idb.then(d=>{db=d;if(!d)return;const s=d.transaction('img').objectStore('img').openCursor();s.onsuccess=()=>{const c=s.result;if(c){if(CARDS[c.key])img[c.key]=c.value;c.continue()}else redraw()}});
async function shrink(f){const b=await createImageBitmap(f),k=Math.min(1,520/b.width),c=document.createElement('canvas');c.width=b.width*k;c.height=b.height*k;c.getContext('2d').drawImage(b,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.86)}
const bulk=()=>{pickNo=null;$('file').multiple=true;$('file').accept='image/*,.zip,application/zip,application/x-zip-compressed';$('file').click()},redraw=()=>{if(g&&!$('game').hidden)draw();if(!$('build').hidden&&D)pool();for(const e of document.querySelectorAll('[data-im]'))e.innerHTML=imIn(e.dataset.im);imst()};
const imst=t=>{const n=Object.keys(img).length;$('imst').textContent=t||(n?`${n}/${Object.keys(CARDS).length}枚のカードに画像がついています。`:'ZIPか画像ファイルを選ぶと、カード番号を見て自動でつけます。この端末の中だけに保存されます。')};
// ZIPを端末の中で展開する（どこにも送らない）
async function unzip(f){const a=await f.arrayBuffer(),v=new DataView(a),out=[];let e=a.byteLength-22;while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw Error('ZIPとして読めません');
 let p=v.getUint32(e+16,true);for(let i=v.getUint16(e+10,true);i>0&&v.getUint32(p,true)===0x02014b50;i--){const m=v.getUint16(p+10,true),z=v.getUint32(p+20,true),nl=v.getUint16(p+28,true),o=v.getUint32(p+42,true),name=new TextDecoder().decode(new Uint8Array(a,p+46,nl));p+=46+nl+v.getUint16(p+30,true)+v.getUint16(p+32,true);
  if(!/\.(jpe?g|png|webp)$/i.test(name)||/__MACOSX/.test(name)||!numOf(name)||(m!==0&&m!==8))continue;const s=o+30+v.getUint16(o+26,true)+v.getUint16(o+28,true),b=new Blob([new Uint8Array(a,s,z)]);
  out.push({name,get:()=>m?new Response(b.stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob():b})}return out}
const numOf=n=>{const m=n.split('/').pop().match(/(SD0[1-4]|BP01)[-_ ]?(\d{3})(?!\d)/i),no=m&&`${m[1].toUpperCase()}-${m[2]}`;return CARDS[no]?no:null};
$('file').onchange=async e=>{const fs=[...e.target.files],one=pickNo;e.target.value='';if(!fs.length)return;let jobs=[],n=0,bad=0,msg='';const say=t=>{imst(t);const q=$('imp');if(inList&&q)q.textContent=t};say('読み込み中…');
 for(const f of fs){if(/\.zip$/i.test(f.name)){try{jobs.push(...(await unzip(f)).map(z=>({no:numOf(z.name),get:z.get})))}catch{msg='ZIPを読み込めませんでした。壊れていないか、パスワード付きでないか確認してください。'}}else{const no=one||numOf(f.name);if(no)jobs.push({no,get:()=>f})}}
 for(const j of jobs){try{const d=await shrink(await j.get());img[j.no]=d;n++;db?.transaction('img','readwrite').objectStore('img').put(d,j.no)}catch{bad++}if(n%20===0)say(`読み込み中… ${n}/${jobs.length}`)}
 if(!one)msg=n?`${n}枚の画像を反映しました。${bad?`${bad}枚は読み込めませんでした。`:''}${db?'':'このブラウザでは保存できないため、閉じると消えます。'}`:msg||'カード番号の入った画像が見つかりませんでした。';
 redraw();if(msg)imst(msg);if(inList){list();if(msg){const p=document.createElement('p');p.style.fontWeight=700;p.textContent=msg;$('db').prepend(p)}}};
$('imgs').onclick=bulk;
// ---- デッキ編集
let D=null,flt={q:'',inn:false,f:newF()},last=null,busy=0,del=0;
const saveD=()=>{store.set('nn-decks',decks);window.NNsync?.changed()},uid=()=>Date.now().toString(36)+(Math.random()*1e4|0).toString(36);
const ownCh=()=>Object.keys(CARDS).filter(k=>CARDS[k].type==='C'&&own[k]).sort(),capD=()=>D.own?own:null;
const chLi=(k,o,mark)=>`<div class="li2">${chIm(k,`data-ch="${k}" ${o?'data-own="1"':''}`)}<div><button class="b" data-ch="${k}" ${o?'data-own="1"':''}>${CARDS[k].name}<small>${CARDS[k].cls}・${k}</small></button>${mark?'<span class="ownd">✓ 所持しています</span>':''}${fxH(CARDS[k])}</div></div>`;
// マイデッキ一覧。lst＝一覧を表示中（同期の内容を差し替えてよい画面かの判定にも使う）
let lst=false;const backH='<p class="bk"><button class="b" data-a="list">← マイデッキに戻る</button></p>';
function mylist(){clearTimeout(tm);lst=true;D=null;del=0;view('build');$('bt').textContent='マイデッキ';
 $('bd').innerHTML=`<p class="ld">${decks.length?'デッキを押すと編集できます。':'まだデッキがありません。「＋」を押して、最初のデッキを作りましょう。'}</p><div class="decks">${decks.map(d=>{const n=nOf(d.m),ok=!deckErrors(d.ch,d.m).length;return`<div class="dk"><button data-e="my:${d.id}">${tin('my:'+d.id,`${n}/50枚・<strong class="${ok?'dok':'dng'}">${ok?'完成':'未完成'}</strong>${d.own?'<br>所持カードだけ':''}`)}</button><span class="ops"><button class="ed" data-dup="${d.id}" aria-label="${esc(d.name)}を複製">複製</button><button class="ed delb" data-del="${d.id}" aria-label="${esc(d.name)}を削除">削除</button></span></div>`}).join('')}<div class="dk add nw ${decks.length?'':'first'}"><button data-a="new"><i aria-hidden="true">＋</i><b>新しいデッキ</b></button></div></div>`}
function dup(id){const i=decks.findIndex(d=>d.id===id);if(i<0)return;const s=decks[i],t=' のコピー',c={...s,id:uid(),name:s.name.slice(0,30-t.length)+t,m:{...s.m}};decks.splice(i+1,0,c);saveD();const y=scrollY;mylist();scrollTo(0,y);document.querySelector(`[data-e="my:${c.id}"]`)?.focus()}
// only＝所持カードのタブから来た時。所持チャンネルだけを出す
function edit(id,only){lst=false;last=null;del=0;flt={q:'',inn:false,f:newF()};view('build');
 if(!id){D=null;$('bt').textContent=only?'所持カードからデッキを作る':'チャンネルカードを選ぶ';const oc=ownCh(),from=(ids,sub)=>`<div class="decks">${ids.map(id=>`<div class="dk"><button data-e="${id}">${tin(id,sub(id))}</button></div>`).join('')}</div>`;
  const os=`${only?'':'<h3>所持カードから作る</h3>'}${oc.length?`<p class="ld">持っているチャンネルを選ぶと、所持枚数の範囲でデッキを組めます。</p><div class="chs">${oc.map(k=>chLi(k,1)).join('')}</div>`:`<p class="ld">所持しているチャンネルカードがまだ登録されていません。「所持カード」で登録すると、ここから選べます。</p><p><button class="b go" data-a="own">所持カードを登録する</button></p>`}`;
  if(only){$('bd').innerHTML=backH+os+'<button class="b" data-a="all">ほかの作り方を見る</button>';return}
  $('bd').innerHTML=backH+`<p class="ld">選んだチャンネルで、空の新しいデッキを作ります。</p><div class="chs">${Object.keys(CARDS).filter(k=>CARDS[k].type==='C').map(k=>chLi(k,0,own[k])).join('')}</div><h2 class="oth">ほかの作り方</h2>${os}<h3>スターターデッキから作る</h3><p class="ld">50枚入った状態から、好きなカードに入れ替えられます。元のスターターは変わりません。</p>${from(ks,d=>DECKS[d].tip)}<h3>ブースターの見本から作る</h3>${from(Object.keys(ex),()=>'')}<h3>デッキコードから読み込む</h3><textarea id="code" rows="3" aria-label="デッキコード" placeholder="コピーしたデッキコードを貼り付け"></textarea><button class="b" data-a="imp">読み込む</button><p id="cmsg"></p>`;return}
 if(id.startsWith('my:'))D=decks.find(d=>'my:'+d.id===id);else{const s=raw(id);D={id:uid(),name:s.name+' 改',ch:s.ch,m:{...s.m}};decks.push(D);saveD()}bdraw()}
const code=d=>`NN1|${d.name.replace(/\|/g,' ')}|${d.ch}|${Object.entries(d.m).map(([k,n])=>k+'x'+n).join(',')}`;
function uncode(t){const[v,name,ch,l]=t.trim().split('|');if(v!=='NN1'||CARDS[ch]?.type!=='C')return null;const m={};for(const x of(l||'').split(',')){const z=x.match(/^([A-Z0-9]+-\d{3})x([1-4])$/);if(z&&CARDS[z[1]]&&CARDS[z[1]].type!=='C')m[z[1]]=+z[2]}return{id:uid(),name:(name||CARDS[ch].name).slice(0,30),ch,m}}
const nOf=m=>Object.values(m).reduce((a,b)=>a+b,0),ord={L:0,E:1,S:2};
const sameCls=c=>Object.keys(CARDS).filter(k=>k!==c&&CARDS[k].type==='C'&&CARDS[k].cls.split('/').some(x=>CARDS[c].cls.split('/').includes(x)));
const badOf=()=>Object.keys(D.m).filter(k=>!legal(k,D.ch));
function setCh(k){const a=CARDS[D.ch].name,b=CARDS[k].name;for(const t of['デッキ',' 改'])if(D.name===a+t)D.name=b+t;D.ch=k;last=null;saveD();bdraw();const n=badOf().reduce((s,x)=>s+D.m[x],0);$('out').textContent=`チャンネルを${b}（${k}）に変えました。${n?`使えないカードが${n}枚あります。`:'カードは全部そのまま使えます。'}`}
function bdraw(){const m=D.m,n=nOf(m),err=deckErrors(D.ch,m);$('bt').textContent='デッキ編集';
 $('bd').innerHTML=backH+`<div class="bg"><section class="sum"><label for="dn">デッキ名<input id="dn" maxlength="30" value="${esc(D.name)}"></label><div class="chn">${face(D.ch,'','tabindex="-1"')}${info(D.ch)}</div>${sameCls(D.ch).length?`<details class="cc"><summary>チャンネルを変える</summary><label for="chs">同じ${CARDS[D.ch].cls}のチャンネル<select id="chs"><option value="">選んでください</option>${sameCls(D.ch).map(k=>`<option value="${k}">${CARDS[k].name}（${k}${CARDS[k].cls.includes('/')?'・'+CARDS[k].cls:''}）</option>`).join('')}</select></label><p>カードはそのまま残ります。新しいチャンネルで使えないカードがあれば、下に表示します。</p></details>`:''}<div id="stat"></div>
 <div class="act2"><button class="b go" data-a="play">このデッキで対戦</button><button class="b" data-a="jump" id="jump">カードを探す</button><button class="b" data-a="auto">残りをおまかせで埋める</button><button class="b" data-a="sim">CPU同士で試す</button><button class="b" data-a="hand">初手を引いてみる</button><button class="b" data-a="copy">デッキコードをコピー</button><button class="b" data-a="clear">空にする</button><button class="b" data-a="del">デッキを削除</button></div><p id="out" aria-live="polite"></p><div id="hd"></div><h3>助言</h3><div id="adv"></div></section>
 <section><div class="flt"><input id="fq" type="search" placeholder="名前・#・効果で探す" aria-label="カードを探す" value="${esc(flt.q)}">${fsortH(flt.f,'ff')}${fbtnH(flt.f,'ff')}<label class="ck" for="fi"><input type="checkbox" id="fi" ${flt.inn?'checked':''}>入れたカードだけ</label><label class="ck" for="fo"><input type="checkbox" id="fo" ${D.own?'checked':''}>所持カードだけ</label>${fpanelH(flt.f,'ff')}</div><div id="pool"></div></section></div>`;
 if($('chs'))$('chs').onchange=e=>{if(e.target.value)setCh(e.target.value)};$('dn').oninput=e=>{D.name=e.target.value||'名前なし';saveD()};$('fq').oninput=e=>{flt.q=e.target.value;pool()};$('fi').onchange=e=>{flt.inn=e.target.checked;pool()};$('fo').onchange=e=>{if(e.target.checked)D.own=1;else delete D.own;saveD();stat();pool()};stat();pool();fwire(flt.f,'ff','pool',pool)}
const shortOf=()=>D.own?Object.keys(D.m).filter(k=>D.m[k]>(own[k]||0)):[];
const shortH=()=>{const s=shortOf(),c=D.own&&!own[D.ch];return s.length||c?`<div class="sho"><b>所持カードの不足${s.length?`：合計${s.reduce((a,k)=>a+D.m[k]-(own[k]||0),0)}枚`:''}</b><ul>${c?`<li>チャンネル ${CARDS[D.ch].name}（${D.ch}）を所持していません</li>`:''}${s.map(k=>`<li>${cnm(k)}（${k}）：${D.m[k]}枚中、所持${own[k]||0}枚</li>`).join('')}</ul>${s.length?'<button class="b" data-a="trim">所持枚数まで減らす</button>':''}</div>`:''};
function stat(){const m=D.m,n=nOf(m),err=deckErrors(D.ch,m),E=Object.entries(m),lv=[0,1,2,3,4,5].map(l=>E.reduce((s,[k,v])=>s+(CARDS[k].lv===l||l===5&&CARDS[k].lv>5?v:0),0)),mx=Math.max(1,...lv),cn=[...COLS].map(c=>E.reduce((s,[k,v])=>s+(CARDS[k].type==='L'&&CARDS[k].col.includes(c)?v:0),0)),ty=t=>E.reduce((s,[k,v])=>s+(CARDS[k].type===t?v:0),0);
 $('stat').innerHTML=`<p class="cnt ${err.length?'':'okk'}"><b>${n}</b>/50枚　<span>ライバー${ty('L')}・イベント${ty('E')}・ステージ${ty('S')}</span></p>${err.map(e=>`<p class="er">${e}</p>`).join('')}${badOf().length?'<button class="b" data-a="fix">使えないカードを外す</button>':''}${shortH()}<div class="lvs">${lv.map((v,i)=>`<div><span>${v}</span><i style="height:${v/mx*56+2}px"></i><b>Lv${i}${i===5?'〜':''}</b></div>`).join('')}</div><div class="cols">${cn.map((v,i)=>`<div><b style="background:var(--${COLS[i]})">${CN[COLS[i]]}</b>${v}</div>`).join('')}</div>`;
 $('adv').innerHTML=advise(D.ch,m,capD()).map(a=>`<div class="ad"><p>${a.t}</p>${a.add.map(k=>`<button class="b" data-add="${k}">＋ ${CARDS[k].name} Lv${CARDS[k].lv}<small>${[...CARDS[k].col].map(c=>CN[c]).join('')||TY[CARDS[k].type]}</small></button>`).join('')}</div>`).join('');document.querySelector('[data-a=play]').disabled=!!err.length;document.querySelector('[data-a=sim]').disabled=!!err.length||busy}
function pool(){const q=flt.q.trim().replace('＃','#'),l=Object.keys(CARDS).filter(k=>{const d=CARDS[k];return(legal(k,D.ch)||D.m[k])&&(!D.own||own[k])&&fmatch(d,flt.f)&&(!flt.inn||D.m[k])&&(!q||(k+d.name+d.text+d.tags.map(t=>'#'+t).join('')).includes(q))}).sort((a,b)=>flt.f.sort!=='std'?FSORT[flt.f.sort](CARDS[a],CARDS[b]):ord[CARDS[a].type]-ord[CARDS[b].type]||CARDS[a].lv-CARDS[b].lv||a.localeCompare(b));
 $('pool').innerHTML=`<p>${l.length}種${D.own?'（所持カードだけを表示中）':''}${l.length?'':'　条件に合うカードがありません。'}</p>`+l.map(k=>{const d=CARDS[k],n=D.m[k]||0,mx=maxOf(k,capD());return`<div class="pc ${n?'in':''}">${face(k,'',`data-img="${k}" tabindex="-1"`)}<div>${info(k)}<div class="st"><button class="b" data-dec="${k}" aria-label="${d.name}を減らす" ${n?'':'disabled'}>−</button><b>${n}</b><button class="b" data-add="${k}" aria-label="${d.name}を増やす" ${n>=mx?'disabled':''}>＋</button>${D.own?`<small>所持${own[k]}枚</small>`:''}</div></div></div>`}).join('')}
function chg(){saveD();$('hd').innerHTML='';stat();pool()}
async function sim(){if(busy)return;const d={ch:D.ch,name:D.name,main:mainOf(D.m)},id=D.id;busy=1;stat();const res=[];for(const k of ks){let w=0;for(let i=0;i<5;i++){w+=simulate(d,k,40,i*4001+17)*40;await new Promise(r=>setTimeout(r));if(D?.id!==id||$('build').hidden){busy=0;if(D&&!$('build').hidden)stat();return}$('out').textContent=`対戦中… ${res.length*200+i*40+40}/800`}res.push(w/200)}
 const a=res.reduce((x,y)=>x+y,0)/4;busy=0;stat();$('out').textContent=`スターター4種に800戦：勝率 約${Math.round(a*100)}%（誤差±4%くらい）。${ks.map((k,i)=>`${DECKS[k].name} ${Math.round(res[i]*100)}%`).join('、')}。${last?.id===id?`前回は${Math.round(last.a*100)}%でした。`:''}CPUの腕前での目安です。`;last={id,a}}
let delId=null,delTm=0;
$('build').onclick=e=>{const b=e.target.closest('[data-e],[data-dup],[data-del],[data-ch],[data-a],[data-add],[data-dec]');if(!b)return;const d=b.dataset;
 if(d.del){if(delId!==d.del){delId=d.del;for(const x of document.querySelectorAll('[data-del]'))x.textContent='削除';b.textContent='本当に削除？';clearTimeout(delTm);delTm=setTimeout(()=>{delId=null;if(b.isConnected)b.textContent='削除'},5000);return}
  decks=decks.filter(x=>x.id!==d.del);saveD();if(my==='my:'+d.del)my='SD04';delId=null;mylist();return}
 if(delId){delId=null;for(const x of document.querySelectorAll('[data-del]'))x.textContent='削除'}
 if(d.e){edit(d.e);return}if(d.dup){dup(d.dup);return}
 if(d.ch){D={id:uid(),name:CARDS[d.ch].name+'デッキ',ch:d.ch,m:{},...(d.own?{own:1}:{})};decks.push(D);saveD();bdraw();scrollTo(0,0);return}
 if(d.add){if((D.m[d.add]||0)<maxOf(d.add,capD()))D.m[d.add]=(D.m[d.add]||0)+1;chg();return}
 if(d.dec){if(--D.m[d.dec]<=0)delete D.m[d.dec];chg();return}
 if(d.a!=='del'&&del){del=0;const x=document.querySelector('[data-a=del]');if(x)x.textContent='デッキを削除'}
 switch(d.a){case'own':oview();break;case'all':case'new':edit(null);break;case'list':mylist();break;case'trim':for(const k of shortOf()){if(own[k])D.m[k]=own[k];else delete D.m[k]}chg();$('out').textContent='所持枚数を超えていた分を外しました。';break;
 case'imp':{const x=uncode($('code').value);if(!x){$('cmsg').textContent='デッキコードを読み取れませんでした。全体をコピーできているか確認してください。';return}D=x;decks.push(D);saveD();bdraw();scrollTo(0,0);break}
 case'play':my='my:'+D.id;start();break;case'jump':document.querySelector('.flt').scrollIntoView();break;case'auto':D.m=autoBuild(D.ch,D.m,capD());chg();$('out').textContent=D.own&&nOf(D.m)<50?`所持カードで使える分をすべて入れて、${nOf(D.m)}枚です。あと${50-nOf(D.m)}枚足りません。`:'足りない分を、チャンネルと色のバランスを見て埋めました。';break;case'sim':sim();break;
 case'hand':{const l=mainOf(D.m).sort(()=>Math.random()-.5).slice(0,7);$('hd').innerHTML=l.map(k=>face(k,'','tabindex="-1"')).join('');$('out').textContent=l.length<7?'カードが7枚以上あると引けます。':'後攻の最初の手札（7枚）の例です。';break}
 case'copy':navigator.clipboard.writeText(code(D)).then(()=>$('out').textContent='デッキコードをコピーしました。友達に送れます。',()=>{$('out').textContent=code(D)});break;
 case'fix':for(const k of badOf())delete D.m[k];chg();$('out').textContent='使えないカードを外しました。';break;case'clear':last=null;D.m={};chg();break;case'del':if(!del){del=1;b.textContent='本当に削除する';return}decks=decks.filter(x=>x!==D);saveD();if(my==='my:'+D.id)my='SD04';mylist()}};
// ---- 所持カード。ov＝レアリティ違いごとの枚数（nn-own、形式は own.js）、own＝番号ごとの合計
let ov={},own={},ofl={q:'',o:false,f:newF()},ocl=0;{const s=store.get('nn-own')||{};ov=ownNorm(s);own=totals(ov);if(Object.values(s).some(v=>typeof v==='number')){store.set('nn-own-old',s);store.set('nn-own',ov)}}
// sets＝スターターの追加回数、slast＝直前の追加（取り消し用）、arm＝追加の確認待ち
let sets=setNorm(store.get('nn-sets')),slast=lastNorm(store.get('nn-set-last'),sets),arm=null;
const saveS=()=>{store.set('nn-sets',sets);store.set('nn-set-last',slast)},disarm=()=>{clearTimeout(arm?.t);arm=null};
const saveO=()=>{store.set('nn-own',ov);saveS();window.NNsync?.changed()},setO=(k,r,n)=>{const v=ov[k]??={};n=cntOk(n);if(n)v[r]=n;else delete v[r];own[k]=sumV(v);if(!own[k]){delete ov[k];delete own[k]}},TO=['C','L','E','S','K'],TYO={...TY,K:'カラー'};
function oview(){clearTimeout(tm);ocl=0;disarm();view('own');
 $('od').innerHTML=`<div id="osync"></div><div id="osum"></div><div class="act2"><button class="b go" data-o="mk">所持カードからデッキを作る</button><button class="b" data-o="clr">所持をすべて消す</button></div><details class="osd"><summary>スターターを1セット分まとめて追加<small id="osn"></small></summary><div id="osets"></div><p class="ld">スターターの1セット分は、チャンネル1枚、メイン50枚（Nは各4枚、SDRは通常1枚と★1枚）、カラー7色を各1枚です。プロモパックのランダム1枚は含めていないので、手で登録してください。追加回数は、回数の記録を始めてからの分です。</p></details><p id="omsg" aria-live="polite"></p>
 <div class="oflt"><input id="oq" type="search" placeholder="名前・#・番号で探す" aria-label="所持カードを探す" value="${esc(ofl.q)}">${fsortH(ofl.f,'of')}${fbtnH(ofl.f,'of')}<label class="ck" for="oo"><input type="checkbox" id="oo" ${ofl.o?'checked':''}>所持だけ</label>${fpanelH(ofl.f,'of',1)}</div><div id="olist"></div>`;
 $('oq').oninput=e=>{ofl.q=e.target.value;olist()};$('oo').onchange=e=>{ofl.o=e.target.checked;olist()};osum();osetsD();olist();fwire(ofl.f,'of','olist',()=>{osum();olist()});window.NNsync?.draw()}
// スターターの追加ボタンと回数。描き直してもフォーカスを保つ
function osetsD(){const e=$('osets'),f=e.contains(document.activeElement)&&document.activeElement.dataset.set,n=Object.values(sets).reduce((a,b)=>a+b,0);$('osn').textContent=n?`追加済み 計${n}回`:'';
 e.innerHTML=ks.map(d=>{const a=arm?.d===d;return`<div class="osr"><button class="b ${a?'go':''}" data-set="${d}">${a?`${DECKS[d].name}：本当に1セット分（58枚）を追加する？`:`＋ ${DECKS[d].name}（${d}）1セット分を追加`}</button><span>追加済み ${sets[d]||0}回</span></div>`}).join('')+(slast?`<button class="b" data-o="unset">直前の追加を取り消す（${DECKS[slast.d].name} 1セット分）</button>`:'');
 if(f)e.querySelector(`[data-set="${f}"]`).focus({preventScroll:true})}
// 種類とレアリティの集計。押すと絞り込みパネルの同じ条件が切り替わる（選択状態は共通）
function osum(){const all=OKEYS,prs=(k,v)=>v?ofl.f[k].includes(v):!ofl.f[k].length,chip=(a,v,t,f)=>{const l=all.filter(f),h=l.filter(k=>own[k]);return`<button class="osc" data-${a}="${v}" aria-pressed="${prs('type',v)}"><b>${t}</b><span>${h.length}/${l.length}種</span><span>${h.reduce((s,k)=>s+own[k],0)}枚</span></button>`},vs=all.flatMap(k=>varsOf(k).map(r=>[r,ov[k]?.[r]||0])),rchip=(v,t)=>{const l=vs.filter(x=>!v||x[0]===v);return`<button class="osc" data-or="${v}" aria-pressed="${prs('rar',v)}"><b>${t}</b><span>${l.filter(x=>x[1]).length}/${l.length}種</span><span>${l.reduce((s,x)=>s+x[1],0)}枚</span></button>`};
 $('osum').innerHTML=`<h3>種類</h3><div class="oss">${chip('oy','','すべて',()=>true)}${TO.map(t=>chip('oy',t,TYO[t],k=>OCARD(k).type===t)).join('')}</div><h3>レアリティ</h3><div class="oss">${rchip('','すべて')}${VORD.map(r=>rchip(r,r)).join('')}</div>`}
function olist(){const q=ofl.q.trim().replace('＃','#'),l=OKEYS.filter(k=>{const d=OCARD(k);return fmatch(d,ofl.f,1)&&(!ofl.o||(ofl.f.rar.length?ofl.f.rar.some(r=>ov[k]?.[r]):own[k]))&&(!q||(k+d.name+d.tags.map(t=>'#'+t).join('')).includes(q))}),nm=d=>d.type==='K'?d.name:cnm(d.no),row=k=>{const d=OCARD(k),n=own[k]||0;return`<div class="oc ${n?'in':''}"><button class="oi" data-v="${k}" aria-label="${d.name}の効果を見る"><span data-im="${k}">${imIn(k)}</span></button><div><b>${nm(d)}</b><small>${k}・${d.cls}・合計<span class="ot">${n}</span>枚</small>${varsOf(k).map(r=>{const c=ov[k]?.[r]||0;return`<div class="st"><span>${r}</span><button class="b" data-om="${k}" data-r="${r}" aria-label="${d.name}（${k}）${r}の所持を減らす" ${c?'':'disabled'}>−</button><b>${c}</b><button class="b" data-op="${k}" data-r="${r}" aria-label="${d.name}（${k}）${r}の所持を増やす" ${c>98?'disabled':''}>＋</button></div>`}).join('')}</div></div>`};
 $('olist').innerHTML=`<p>${l.length}種を表示中${l.length?'':'　条件に合うカードがありません。'}</p>`+(ofl.f.sort!=='std'?`<div class="ogr">${l.sort((a,b)=>FSORT[ofl.f.sort](OCARD(a),OCARD(b))).map(row).join('')}</div>`:TO.map(t=>VORD.map(r=>{const a=l.filter(k=>OCARD(k).type===t&&OCARD(k).rar===r).sort();return a.length?`<h3>${TYO[t]}・${r}（${a.length}種）</h3><div class="ogr">${a.map(row).join('')}</div>`:''}).join('')).join(''))}
$('own').onclick=e=>{const b=e.target.closest('[data-oy],[data-or],[data-o],[data-set],[data-om],[data-op],[data-v]');if(!b)return;const d=b.dataset;
 if(arm&&d.set!==arm.d){disarm();osetsD()}
 if(d.o==='clr'){if(!ocl){ocl=1;b.textContent='本当にすべて消す';return}ov={};own={};sets={};slast=null;saveO();oview();$('omsg').textContent='所持カードをすべて消しました。';return}
 if(ocl){ocl=0;document.querySelector('[data-o=clr]').textContent='所持をすべて消す'}
 if(d.v){inList=false;const c=COLC[d.v];if(c)show(`カラーカード（${c.name}）`,[],`<img src="${c.im}" alt="" style="display:block;max-width:100%;border-radius:12px"><p class="sbt">${c.no}　レアリティ ${c.rar}</p>`);else show(CARDS[d.v].name,[d.v]);return}
 if(d.o==='mk'){edit(null,1);return}
 // 1回目で確認に変わり、5秒以内にもう1回押すと追加する。素早い2度押しは誤操作とみなして無視する
 if(d.set){if(!arm){arm={d:d.set,at:Date.now(),t:setTimeout(()=>{arm=null;if($('osets'))osetsD()},5000)};osetsD();return}if(Date.now()-arm.at<500)return;disarm();
  const r=addStarter(ov,sets,d.set);ov=r.own;own=totals(ov);sets=r.sets;slast=r.last;saveO();osum();osetsD();olist();$('omsg').textContent=`${DECKS[d.set].name}（${d.set}）のスターター1セット分を追加しました。`;return}
 if(d.o==='unset'){if(!slast)return;const l=slast,r=undoStarter(ov,sets,l);ov=r.own;own=totals(ov);sets=r.sets;slast=null;saveO();osum();osetsD();olist();$('omsg').textContent=`${DECKS[l.d].name}（${l.d}）の直前の1セット分を取り消しました。`;return}
 const k=d.om||d.op;if(k){setO(k,d.r,(ov[k]?.[d.r]||0)+(d.op?1:-1));saveO();osum();const n=ov[k]?.[d.r]||0,r=b.closest('.st'),c=b.closest('.oc');c.classList.toggle('in',!!own[k]);c.querySelector('.ot').textContent=own[k]||0;r.querySelector('b').textContent=n;r.querySelector('[data-om]').disabled=!n;r.querySelector('[data-op]').disabled=n>98;return}
 const a=d.oy!=null?'oy':'or',fk=a==='oy'?'type':'rar';if(d[a])ftoggle(ofl.f,fk,d[a]);else ofl.f[fk]=[];fsync(ofl.f,'of');osum();olist();document.querySelector(`[data-${a}="${d[a]}"]`)?.focus({preventScroll:true})};
$('ownb').onclick=()=>{if(net)net.leave();oview()};
// オンライン対戦（online.js）に渡す窓口
window.NN={$,store,esc,view,start,deckOf,raw,CARDS,ids:()=>[...decks.map(d=>'my:'+d.id).filter(deckOf),...ks,...Object.keys(ex)],get my(){return my},set my(v){my=v},group:id=>DECKS[id]?'スターター':id.startsWith('ex:')?'ブースターの見本':'自分のデッキ',
 // 記録を画面に反映する。続きなら差分だけ進める
 sync(n,seat,oo,r){const same=g&&net===n&&o&&o.seed===oo.seed&&rec.length<=r.length&&rec.every((a,i)=>a.join()===r[i].join());me=seat;net=n;
  if(same){for(const a of r.slice(rec.length)){g.answer(a);rec.push(a)}}else{o=oo;notes=[];focus=null;replay(r)}sel=[];if($('game').hidden)view('game');loop()},
 check(a){const t=new Game(o);for(const x of rec)t.answer(x);t.answer(a)},get g(){return g},get rec(){return rec},lastMine,redraw(){if(g&&!$('game').hidden)draw()},drop(){net=null;g=null;me=0},
 // 同期（sync.js）用。apply は開始画面・所持カード・マイデッキ一覧にいる時だけ呼ばれる
 get listing(){return lst&&!$('build').hidden},
 data:()=>({own:ov,decks,sets}),persist(){store.set('nn-own',ov);saveS();store.set('nn-decks',decks)},
 apply(x){const y=scrollY;ov=ownNorm(x.own);own=totals(ov);decks=deckNorm(x.decks);sets=setNorm(x.sets);slast=lastNorm(slast,sets);D=null;this.persist();if(!$('own').hidden){osum();osetsD();olist()}else if(!$('start').hidden){start();scrollTo(0,y)}else if(this.listing){mylist();scrollTo(0,y)}}};
start();
window.__nn={get g(){return g},get me(){return me},put,think};
}
