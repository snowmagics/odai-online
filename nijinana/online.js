// オンライン対戦。通信はふたり盤と同じ Firebase（futari/部屋番号）を使う。
// 部屋の中身は1つのJSON：{game,ver,p:[uid],n:[名前],dk:[デッキ],st:{seed,first,decks},rec:[選択],undo,spec:1なら観戦可}
// 盤面は送らず、乱数の種と選択の記録だけを共有して、両方の端末で同じ対戦を再生する。
(()=>{const VER=1,N=window.NN,$=N.$,esc=N.esc;let ME=null,FB=null,AU=null,cur=null,err='';
const say=t=>{$('onst').textContent=t||''},clean=(t,n)=>String(t||'').replace(/[\u0000-\u001f]/g,'').trim().slice(0,n);
const myName=()=>clean($('nm').value,12)||'ななし';$('nm').value=clean(N.store.get('nn-name'),12);$('nm').oninput=()=>N.store.set('nn-name',$('nm').value);
const ready=(async()=>{const cfg=window.FIREBASE_CONFIG;if(!cfg?.apiKey||!window.firebase)return false;
 try{const app=firebase.initializeApp(cfg,'nijinana');const auth=AU=app.auth();FB=app.database();await auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);
  const u=await new Promise(r=>{const un=auth.onAuthStateChanged(x=>{un();r(x)})})||(await auth.signInAnonymously()).user;ME=u.uid;return true}catch(e){console.warn(e);return false}})();
// ---- Googleログイン（所持カードとデッキの同期。画面と中身は sync.js）
// 利用者が変わったら、部屋で使う ME も合わせる。前のuidで入っていた部屋からは出る
function setUser(u){if(u&&u.uid!==ME){if(cur){const w=cur.spec;leave(true,true);N.start();say(w?'ログインの状態が変わったので、観戦を終えました。もう一度「観戦する」から入れます。':'ログインの状態が変わったので、部屋を出ました。「部屋に戻る」から入り直せます。')}ME=u.uid}window.NNsync?.user(u,FB)}
const quit=()=>{if(cur){leave();N.start()}};
if(window.NNsync)NNsync.api={async login(){const p=new firebase.auth.GoogleAuthProvider(),u=AU.currentUser;p.setCustomParameters({prompt:'select_account'});
  if(u?.isAnonymous)try{await u.linkWithPopup(p)}catch(e){if(!['auth/credential-already-in-use','auth/email-already-in-use'].includes(e.code)||!e.credential)throw e;quit();await AU.signInWithCredential(e.credential)}
  else await AU.signInWithPopup(p);setUser(AU.currentUser)},
 async logout(){quit();await AU.signOut();NNsync.user(null,FB);setUser((await AU.signInAnonymously()).user)}};
ready.then(ok=>{if(!ok){window.NNsync?.off('サーバーにつながらないため、今は同期できません。この端末の中では今までどおり使えます。');return}
 // 別のタブでのログイン・ログアウトもここに届く。ログアウトのまま残ったら匿名に戻す
 AU.onAuthStateChanged(u=>{setUser(u);if(!u)setTimeout(()=>{if(!AU.currentUser)AU.signInAnonymously().catch(e=>console.warn(e))},3000)})});
$('online').hidden=false;say('サーバーにつないでいます…');
ready.then(ok=>{say(ok?'つながりました。':'サーバーにつながりません。通信環境を確かめて、再読み込みしてください。');if(ok)route()});
// ---- 届いたデータの検査
const okDeck=d=>typeof d==='string'?!!(DECKS[d]):!!(d&&CARDS[d.ch]?.type==='C'&&Array.isArray(d.main)&&d.main.every(k=>CARDS[k]&&CARDS[k].type!=='C')&&!deckErrors(d.ch,countOf(d.main)).length);
// 送るデッキは枚数表に縮める。デッキ名は中身のヒントになるので送らず、画面にはチャンネル名を出す
const pack=d=>typeof d==='string'?d:{ch:d.ch,m:countOf(d.main)},open=d=>{if(typeof d==='string')return DECKS[d]?d:null;if(!d||typeof d.m!=='object'||!d.m)return null;const keys=Object.keys(d.m).sort();if(!keys.every(k=>CARDS[k]&&Number.isInteger(d.m[k])&&d.m[k]>0&&d.m[k]<5))return null;const x={ch:d.ch,name:CARDS[d.ch]?.name||'デッキ',main:keys.flatMap(k=>Array(d.m[k]).fill(k))};return okDeck(x)?x:null};
const parse=raw=>{try{const d=JSON.parse(raw);if(d?.game!=='nijinana'||!Array.isArray(d.p))return null;d.rec=(d.rec||[]).map(a=>Array.isArray(a)?a:[]);return d}catch{return null}};
const nameOf=(d,i)=>clean(d.n?.[i],12)||'ななし';
function tx(f){if(!cur)return Promise.resolve(false);const c=cur;let did=false;return new Promise(res=>c.ref.child('d').transaction(raw=>{did=false;const d=parse(raw);if(!d)return raw===null?null:undefined;const x=f(d);if(!x)return;did=true;x.seq=(x.seq||0)+1;return JSON.stringify(x)},(e,ok)=>{if(e){c.msg='送信できませんでした。通信を確かめてください。';N.redraw()}res(ok&&did)},true))}
// ---- 入室
const rid=()=>{const a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',b=crypto.getRandomValues(new Uint8Array(5));return[...b].map(x=>a[x%a.length]).join('')};
async function make(){if(!await ready)return;say('部屋を作っています…');for(let t=0;t<5;t++){const c=rid(),r=await FB.ref('futari/'+c+'/d').transaction(raw=>raw===null?JSON.stringify({game:'nijinana',ver:VER,p:[ME,''],n:[myName(),''],dk:[null,null],st:null,rec:[],undo:null,seq:1,...($('spc').checked?{spec:1}:{})}):undefined).catch(()=>null);
  if(r?.committed){FB.ref('futari/'+c+'/ts').set(firebase.database.ServerValue.TIMESTAMP).catch(()=>{});enter(c);return}}say('部屋を作れませんでした。もう一度お試しください。')}
function leave(back=true,moved=false){if(!cur)return;const c=cur;cur=null;for(const f of c.offs)f();
 // 観戦を断られた時は、在室の印をまだ付けていない。別のタブで同じ人が席に着いた時は、その印を消さない
 if(!c.spec||c.ok){if(!moved)c.on.onDisconnect().cancel().catch(()=>{});if(!c.spec||!c.d?.p.includes(ME))c.on.remove().catch(()=>{})}
 N.drop();if(location.hash)history.replaceState(null,'',location.pathname+location.search);if(!back&&!c.spec)N.store.set('nn-room',null)}
// spec＝観戦で入る。席は取らず、部屋のデータには何も書かない（在室の印だけ付ける）
async function enter(code,spec=false){code=code.toUpperCase();if(!/^[A-Z0-9]{5}$/.test(code)){say('部屋番号は、英数字5文字です。');return}if(!await ready)return;leave();say('');
 const ref=FB.ref('futari/'+code),c={code,ref,on:ref.child('on/'+ME),offs:[],online:new Set([ME]),d:null,msg:'',tried:false,spec,ok:!spec,on0:{}};cur=c;c.net=spec?specNet(c):netOf(c);
 const here=()=>{if(c.live&&c.ok){c.on.onDisconnect().remove();c.on.set(!spec).catch(()=>{})}};
 const sub=(r,f)=>{r.on('value',f,()=>{say('部屋を読み込めませんでした。');if(cur===c){leave();N.start()}});c.offs.push(()=>r.off('value',f))};
 sub(FB.ref('.info/connected'),s=>{c.live=!!s.val();here();if(c.d)render()});
 sub(ref.child('on'),s=>{c.on0=s.val()||{};c.online=new Set(Object.keys(c.on0));if(c.d)render()});
 sub(ref.child('d'),s=>{if(cur!==c)return;const d=parse(s.val());if(!d){if(!c.d){leave(false);N.start();say(`部屋「${code}」は見つかりませんでした。番号を確かめてください。`)}return}
  if(d.ver!==VER){leave();N.start();say('友達とページの版が違います。2人とも再読み込みしてください。');return}
  c.d=d;if(spec){const no=specDeny(d,ME);if(no){leave();N.start();say(no);return}if(!c.ok){c.ok=true;here()}}
  const h=code+(spec?'-spec':'');if(location.hash.slice(1)!==h)history.replaceState(null,'','#'+h);if(!spec)N.store.set('nn-room',code);
  if(!spec&&!c.tried&&!d.p.includes(ME)&&d.p.some(x=>!x)){c.tried=true;tx(x=>{const i=x.p.findIndex(v=>!v);if(i<0||x.p.includes(ME))return;x.p[i]=ME;x.n[i]=myName();return x})}
  render()})}
const seatOf=()=>cur?.d?.p.indexOf(ME)??-1;
// ---- 表示
function render(){const c=cur;if(!c?.d)return;const d=c.d,s=seatOf();
 if(d.st&&(s>=0||c.spec)){const dk=d.st.decks.map(open);if(!dk[0]||!dk[1]){c.bad='デッキのデータを読み取れませんでした。';lobby();return}
  try{N.sync(c.net,c.spec?0:s,{seed:d.st.seed,first:d.st.first,decks:dk},d.rec);c.msg=c.live===false?'通信が切れています。つなぎ直しています…':'';N.redraw()}catch(e){console.warn(e);c.bad=`対戦の記録を再生できませんでした。${c.spec?'':'2人とも'}再読み込みしてください。`;lobby()}return}
 lobby()}
function lobby(){const c=cur,d=c.d,s=seatOf();if($('lobby').hidden){N.view('lobby');const g={};for(const id of N.ids())(g[N.group(id)]??=[]).push(id);$('ldk').innerHTML=Object.entries(g).map(([k,a])=>`<optgroup label="${k}">${a.map(id=>`<option value="${id}">${esc(N.raw(id).name)}</option>`).join('')}</optgroup>`).join('');$('ldk').value=N.my;if(!$('ldk').value)$('ldk').value='SD04'}
 $('cplink').hidden=c.spec;$('cpspec').hidden=$('spn').hidden=!okSpec(d);$('spn').textContent=`観戦を許可しています（観戦中 ${watchers(c.on0,d.p)}人）`;$('outroom').textContent=c.spec?'観戦を終える':'部屋を出る';
 $('code2').textContent=c.code;const full=d.p[0]&&d.p[1];
 $('lst').textContent=c.bad||(c.spec?'観戦で入っています。対戦が始まると、自動で盤面に切り替わります。':s<0?(full?'この部屋は2人そろっています。':'入室しています…'):!full?'この番号か招待リンクを、友達に送ってください。':d.dk[s]?'友達の準備を待っています。そろうと自動で始まります。':'使うデッキを選んで、「準備完了」を押してください。');
 $('seats').innerHTML=[0,1].map(i=>{const u=d.p[i],on=u&&c.online.has(u);return`<div class="seat"><b>${u?esc(nameOf(d,i)):'空席'}</b><span>${u===ME?'あなた':u?(on?'オンライン':'オフライン'):c.spec?'対戦者を待っています':'友達を待っています'}</span>${u&&d.dk[i]?'<span class="ok">準備完了</span>':u&&c.spec?'<span>準備中</span>':''}${!c.spec&&s<0&&u&&!on?`<button class="b go" data-take="${i}">この席に入り直す</button>`:''}</div>`}).join('');
 $('mydk').hidden=s<0;$('ready').textContent=s>=0&&d.dk[s]?'準備を取り消す':'このデッキで準備完了';$('ldk').disabled=!!(s>=0&&d.dk[s])}
const newSt=(dks,first)=>({seed:crypto.getRandomValues(new Uint32Array(1))[0],first,decks:dks});
function setReady(){const s=seatOf(),d=cur?.d;if(s<0)return;const off=!!d.dk[s],id=$('ldk').value,my=pack(N.deckOf(id)||'SD04'),r=newSt(null,crypto.getRandomValues(new Uint8Array(1))[0]%2);N.my=id;
 tx(x=>{if(x.st||x.p[s]!==ME)return;x.dk[s]=off?null:my;if(x.dk[0]&&x.dk[1]){const f=typeof x.next==='number'?x.next:r.first;x.st={...r,first:f,decks:x.dk};x.rec=[];x.undo=null;x.dk=[null,null]}return x})}
// ---- 対戦画面（ui.js）から呼ばれる窓口
// 観戦用。busy が常に真なので選択肢は出ず、記録を書きかえる操作は何もしない
function specNet(c){const name=i=>nameOf(c.d,i)+(nameOf(c.d,0)===nameOf(c.d,1)?`（${i+1}）`:''),no=()=>{};return{spec:true,name,foe:()=>name(1),watch:()=>watchers(c.on0,c.d.p),busy:()=>true,put:no,cancel:no,undo:no,end:no,
 wait(){if(c.msg)return c.msg;if(c.d.undo)return`${name(c.d.undo.by)}さんが「1手戻す」をお願いしています…`;const off=[0,1].find(i=>!c.online.has(c.d.p[i]));if(off!=null)return`${name(off)}さんの接続が切れています。戻ってくるのを待っています…`;const r=N.g?.req;return r?`${name(r.p)}さんが考えています…`:'観戦中です。'},
 bar(btn){const o=!!N.g?.over;if(o)$('msg').textContent+='。再戦が始まると、続けて観戦できます。';btn('観戦を終える',()=>{leave();N.start()},o)},leave:()=>leave()}}
function netOf(c){const foe=()=>nameOf(c.d,1-seatOf()),off=()=>!c.online.has(c.d.p[1-seatOf()]);return{foe,watch:()=>okSpec(c.d)?watchers(c.on0,c.d.p):0,busy:()=>!!c.sending||!!c.d.undo,
 wait:()=>c.msg||(c.d.undo?'':off()?`${foe()}さんの接続が切れています。戻ってくるのを待っています…`:`${foe()}さんが考えています…`),
 async put(a){if(c.sending)return;const n=N.rec.length,s=seatOf();try{N.check(a)}catch{return}c.sending=true;N.redraw();const ok=await tx(d=>{if(!d.st||d.undo||d.rec.length!==n||d.p[s]!==ME)return;d.rec.push(a);return d});c.sending=false;if(cur===c)render();return ok},
 async cancel(){const n=N.rec.length;await tx(d=>{if(!d.st||d.undo||d.rec.length!==n)return;d.rec=d.rec.slice(0,-1);return d})},
 undo(){const to=N.lastMine(),n=N.rec.length,s=seatOf();if(to<0)return;tx(d=>{if(!d.st||d.undo||d.rec.length!==n)return;d.undo={by:s,to};return d})},
 bar(btn){const u=c.d.undo,s=seatOf();
  // 対戦中でも観戦リンクを渡せる。未許可なら部屋を作った人（席0）だけ、その場で許可してコピーできる
  if(okSpec(c.d)||s===0){const lab=()=>okSpec(c.d)?'観戦リンク':'観戦を許可';const e=btn(lab(),async()=>{if(!okSpec(c.d))await tx(d=>{d.spec=1;return d});
   const l=location.origin+location.pathname+'#'+c.code+'-spec';try{await navigator.clipboard.writeText(l);e.textContent='コピーしました'}catch{$('msg').textContent=l}
   setTimeout(()=>{if(e.isConnected)e.textContent=lab()},2500)});e.classList.add('mini');e.title=okSpec(c.d)?'観戦リンクをコピー':'観戦を許可してリンクをコピー'}
  if(!u)return;const clr=()=>tx(d=>{if(!d.undo)return;d.undo=null;return d});
  if(u.by===s){$('msg').textContent=`${foe()}さんに「1手戻す」をお願いしています…`;btn('お願いを取り消す',clr)}
  else{$('msg').textContent=`${foe()}さんが「1手戻したい」と言っています。`;btn('いいよ',()=>tx(d=>{if(!d.undo)return;d.rec=d.rec.slice(0,d.undo.to);d.undo=null;return d}),1);btn('このまま続ける',clr)}},
 end(btn){const s=seatOf(),again=()=>{const r=newSt(null,0);tx(d=>{if(!d.st||d.st.seed!==c.d.st.seed)return;d.st={...r,first:1-d.st.first,decks:d.st.decks};d.rec=[];d.undo=null;return d})};if(s<0)return;
  btn('もう一度（先攻・後攻を交代）',again,1);btn('デッキを変えて再戦',()=>tx(d=>{if(!d.st)return;d.next=1-d.st.first;d.st=null;d.rec=[];d.undo=null;d.dk=[null,null];return d}));btn('部屋を出る',()=>{leave(false);N.start()})},
 leave:()=>leave()}}
// ---- ボタン
$('mkroom').onclick=make;$('inroom').onclick=()=>enter($('rc').value.trim());$('rc').onkeydown=e=>{if(e.key==='Enter')enter($('rc').value.trim())};$('inspec').onclick=()=>enter($('rc').value.trim(),true);$('spc').checked=!!N.store.get('nn-spec');$('spc').onchange=()=>N.store.set('nn-spec',$('spc').checked);$('ready').onclick=setReady;$('outroom').onclick=()=>{leave(false);N.start()};
$('back').onclick=()=>enter(N.store.get('nn-room'));
const copy=(id,tail,t)=>{$(id).onclick=()=>{const l=location.origin+location.pathname+'#'+cur.code+tail;navigator.clipboard.writeText(l).then(()=>$(id).textContent='コピーしました',()=>{$('lst').textContent=l});setTimeout(()=>$(id).textContent=t,2500)}};copy('cplink','','招待リンクをコピー');copy('cpspec','-spec','観戦リンクをコピー');
$('seats').onclick=e=>{const b=e.target.closest('[data-take]');if(!b)return;const i=+b.dataset.take,old=cur.d.p[i];tx(d=>{if(d.p[i]!==old||d.p.includes(ME))return;d.p[i]=ME;d.n[i]=myName();return d})};
for(const i of['new','mk','ownb']){const f=$(i).onclick;$(i).onclick=()=>{leave();f()}}
N.home=()=>{const r=N.store.get('nn-room');$('back').hidden=!r||!!cur;if(r)$('back').textContent=`部屋 ${r} に戻る`};N.home();
function route(){const h=roomHash(location.hash);if(h&&(cur?.code!==h.code||cur.spec!==h.spec))enter(h.code,h.spec)}
addEventListener('hashchange',route);
window.__on={get cur(){return cur},ready};
})();
