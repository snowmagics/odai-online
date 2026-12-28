// 所持カードとデッキの端末間同期。保存先は nnown/<uid>（{v,ts,own,decks,sets} のJSON文字列）。ログイン処理は online.js
// base＝この端末とサーバーが最後にそろった時の内容。base から変えた所だけを送るので、別の端末の変更を消さない
// カードや保存する項目を追加したら V を上げる（古いページが、知らない内容を消して保存するのを防ぐ）。2＝sets（スターターの追加回数）を追加
(()=>{const V=2,MAX=200000,N=window.NN,$=N.$,esc=N.esc,wait=ms=>new Promise(r=>setTimeout(r,ms));
let s=null,api=null,off='サーバーにつないでいます…',msg='',working=false; // s＝ログイン中の同期の状態
const local=()=>dataNorm(N.data()),newId=()=>Date.now().toString(36)+(Math.random()*1e6|0).toString(36);
const parse=raw=>{if(raw===null||raw===undefined)return null;let d;try{d=JSON.parse(raw)}catch{throw Error('bad')}if(!d||typeof d!=='object')throw Error('bad');if(d.v>V)throw Error('ver');return{...dataNorm(d),ts:+d.ts||0}};
// 所持・デッキと base は必ず組で保存する（同じブラウザの別タブと食い違わないように）
const save=()=>{if(s?.mode!=='on')return;N.persist();N.store.set('nn-sync',{uid:s.uid,base:s.base,at:s.at})};
// 対戦中・部屋・デッキ編集中は画面の中身を差し替えない
const safe=()=>!$('start').hidden||!$('own').hidden||N.listing;
const at=t=>{const d=new Date(t),z=n=>String(n).padStart(2,'0');return`${d.getMonth()+1}/${d.getDate()} ${z(d.getHours())}:${z(d.getMinutes())}:${z(d.getSeconds())}`};
const say=x=>`所持${Object.values(totals(x.own)).reduce((a,b)=>a+b,0)}枚・デッキ${x.decks.length}個`;
function status(){if(s.err)return s.err;if(s.mode==='choose')return'同期する内容を選んでください。選ぶまで、どちらの内容も変わりません。';if(s.live===false)return'オフラインです。変更はこの端末に保存し、つながると自動で同期します。';if(s.mode!=='on')return'同期の準備をしています…';if(s.dirty)return'変更を保存しています…';return`同期済み（${at(s.at)}）`}
// ページ上部の1行表示。対戦中と部屋では、誤って抜けないように押せなくする
const hm=t=>{const d=new Date(t),z=n=>String(n).padStart(2,'0'),h=`${z(d.getHours())}:${z(d.getMinutes())}`;return d.toDateString()===new Date().toDateString()?h:`${d.getMonth()+1}/${d.getDate()} ${h}`};
function line(){const l=$('syline');l.hidden=!s;if(!s)return;l.disabled=!$('game').hidden||!$('lobby').hidden;l.classList.toggle('ng',!!s.err||s.mode==='choose');
 l.innerHTML=`<span>${esc(s.name)}</span><span>でログイン中・${s.err?'同期エラー':s.mode==='choose'?'同期する内容が未選択':s.live===false?'オフライン':s.mode!=='on'?'同期の準備中':s.dirty?'保存中':'同期済み '+hm(s.at)}</span>`}
$('syline').onclick=()=>$('ownb').click();
function draw(){line();const n=$('synote'),t=s?.later?'ほかの端末で変更がありました。対戦やデッキ編集を終えて、別の画面を開くと反映されます。':s?.mode==='choose'&&$('own').hidden?'同期はまだ始まっていません。「所持カード」で、使う内容を選んでください。':'';n.textContent=t;n.hidden=!t;
 const b=$('osync');if(!b)return;const m=msg?`<p class="sm">${esc(msg)}</p>`:'',dis=working?'disabled':'';
 // 選択やエラーがない時は1行に縮める
 const big=!!s&&(s.mode==='choose'||!!s.err);b.classList.toggle('min',!big);
 if(!s){b.innerHTML=`<div class="syr"><span>${off?esc(off):'ログインすると、ほかの端末と同期できます（任意）'}</span>${off?'':`<button class="syo go" data-sy="in" ${dis}>${working?'ログインしています…':'Googleでログイン'}</button>`}</div>${m}`;return}
 if(!big){b.innerHTML=`<div class="syr"><span aria-live="polite"><b>${esc(s.name)}</b>・${esc(status())}</span><button class="syo" data-sy="out" ${dis}>ログアウト</button></div>${m}`;return}
 b.innerHTML=`<h3>端末間の同期</h3><p><b>${esc(s.name)}</b> でログイン中</p><p aria-live="polite">${esc(status())}</p>${s.mode==='choose'&&s.srv?`<p>サーバーとこの端末で内容が違います。<br>サーバー：${say(s.srv)}${s.srv.ts?`（${at(s.srv.ts)} 保存）`:''}<br>この端末：${say(local())}</p><div class="act2"><button class="b go" data-sy="both">合体する（所持は多い方、デッキは両方残す）</button><button class="b" data-sy="srv">サーバーの内容を使う</button><button class="b" data-sy="mine">この端末の内容で上書き</button></div>`:''}<div class="act2"><button class="b" data-sy="out" ${dis}>ログアウト</button>${s.err&&s.retry?'<button class="b" data-sy="again">もう一度同期する</button>':''}</div>${m}`}
// ---- 同期の本体
function reconcile(){if(s?.mode!=='on')return;const L=local(),M=s.srv?merge3(s.base,L,s.srv):L,diff=!sameData(M,L);s.later=false;
 if(diff&&!safe())s.later=true;else{if(diff)N.apply(M);if(s.srv)s.base=dataNorm(s.srv)}
 s.dirty=!s.srv||!sameData(M,s.srv);save();if(s.dirty&&!s.err)plan();draw()}
function plan(ms=1500){const c=s;clearTimeout(c.tm);c.tm=setTimeout(()=>{if(c===s)push()},ms)}
function push(){const c=s;if(!c||c.mode!=='on')return Promise.resolve();if(c.busy)return c.busy;clearTimeout(c.tm);
 const L=local(),B=c.base;let out=null,why='';
 const p=c.ref.transaction(raw=>{why='';let cur;try{cur=parse(raw)}catch(e){why=e.message;return}const M=cur?merge3(B,L,cur):L;out={...M,ts:Date.now()};if(cur&&sameData(M,cur)){out=cur;return}const j=JSON.stringify({v:V,ts:out.ts,own:M.own,decks:M.decks,sets:M.sets});if(j.length>MAX){why='big';return}return j},undefined,false)
 .then(()=>{c.busy=null;if(c!==s)return;if(why){fail(why);return}c.srv=out;c.at=Date.now();c.err='';if(c.base===B)c.base=L;reconcile()},e=>{c.busy=null;if(c===s)fail(e?.code||e?.message)});
 return c.busy=p}
function fail(w){s.retry=w!=='ver';s.err=w==='ver'?'ページの版が古いため同期を止めました。再読み込みしてください。':w==='bad'?'サーバーのデータを読み取れないため、同期を止めました。この端末の内容はそのままです。':w==='big'?'データが大きすぎて保存できません。使わないデッキを減らしてください。':/permission/i.test(w||'')?'保存先を使う権限がありません。Firebaseコンソールで Realtime Database のルール（database.rules.json）を公開してください。':'同期できませんでした。通信環境を確かめてください。';draw()}
function got(raw){let x;try{x=parse(raw)}catch(e){fail(e.message);return}s.srv=x;s.err='';s.at=Date.now();
 if(s.mode!=='on'){const r=N.store.get('nn-sync'),L=local();if(r?.uid===s.uid&&r.base)s.base=dataNorm(r.base);else if(!x)s.base=emptyData();else if(sameData(x,L))s.base=L;else{s.mode='choose';draw();return}s.mode='on'}
 reconcile()}
function listen(c,n=0){const f=x=>{if(c===s)got(x.val())};c.ref.on('value',f,e=>{if(c!==s)return;
  // ログイン直後は認証が届く前に断られることがあるので、少し待ってやり直す
  if(n<2)setTimeout(()=>{if(c===s)listen(c,n+1)},1500);else fail(e?.code||e?.message)})}
function stop(){if(!s)return;const c=s;s=null;clearTimeout(c.tm);c.ref.off();c.con.off('value',c.onCon)}
// online.js から：ログイン中の利用者が変わった時に呼ばれる
function user(u,db){off='';if(!u||u.isAnonymous){stop();draw();return}if(s?.uid===u.uid){draw();return}stop();
 const p=u.providerData?.find(Boolean)||{},c={uid:u.uid,name:u.displayName||p.displayName||u.email||p.email||'Googleアカウント',ref:db.ref('nnown/'+u.uid),con:db.ref('.info/connected'),mode:'wait',srv:null,base:null,at:0,err:'',retry:false,dirty:false,later:false,busy:null,tm:0};
 c.onCon=x=>{c.live=!!x.val();if(c!==s)return;if(c.live&&c.mode==='on'&&c.err&&c.retry){c.err='';reconcile()}else draw()};s=c;c.con.on('value',c.onCon);listen(c);draw()}
const errs={'auth/operation-not-allowed':'Googleログインがまだ使えません。FirebaseコンソールでGoogleログインを有効化してください（Authentication → ログイン方法 → Google）。','auth/configuration-not-found':'Googleログインがまだ使えません。FirebaseコンソールでGoogleログインを有効化してください（Authentication → ログイン方法 → Google）。','auth/admin-restricted-operation':'この操作は許可されていません。Firebaseコンソールの Authentication の設定を確かめてください。','auth/popup-blocked':'ログイン画面のポップアップがブロックされました。ブラウザの設定でこのページのポップアップを許可して、もう一度押してください。','auth/popup-closed-by-user':'ログインを取りやめました。','auth/cancelled-popup-request':'ログインを取りやめました。','auth/user-cancelled':'ログインを取りやめました。','auth/unauthorized-domain':'このページのドメインが許可されていません。Firebaseコンソールの Authentication の「承認済みドメイン」に追加してください。','auth/network-request-failed':'通信できませんでした。通信環境を確かめて、もう一度お試しください。','auth/operation-not-supported-in-this-environment':'このブラウザではログインできません。SafariやChromeで開き直してください。','auth/web-storage-unsupported':'このブラウザではログインできません。Cookieとサイトデータの保存を許可してください。'};
async function login(){msg='';working=true;draw();try{await api.login()}catch(e){console.warn(e);msg=errs[e?.code]||`ログインできませんでした。もう一度お試しください。${e?.code?`（${e.code}）`:''}`}working=false;draw()}
async function logout(){msg='';working=true;draw();if(s?.mode==='on'&&s.dirty&&!s.err)await Promise.race([push(),wait(3000)]);const left=s?.mode==='on'&&s.dirty,old=N.store.get('nn-sync');N.store.set('nn-sync',null);
 try{await api.logout();msg='ログアウトしました。所持カードとデッキは、この端末に残っています。'+(left?'最後の変更は、サーバーに保存できていません。':'')}catch(e){console.warn(e);if(s)N.store.set('nn-sync',old);msg=s?'ログアウトできませんでした。もう一度お試しください。':'ログアウトしましたが、オンライン対戦につなぎ直せませんでした。再読み込みしてください。'}working=false;draw()}
function choose(k){if(s?.mode!=='choose'||!s.srv)return;const S=dataNorm(s.srv);if(k==='srv')N.apply(S);if(k==='both')N.apply(mergeBoth(local(),S,newId));s.base=S;s.mode='on';reconcile();if(s.dirty)plan(0)}
$('own').addEventListener('click',e=>{const k=e.target.closest('[data-sy]')?.dataset.sy;if(!k||working)return;if(k==='in')login();else if(k==='out')logout();else if(k==='again'){s.err='';if(s.mode==='on')reconcile();else{s.ref.off();listen(s)}draw()}else choose(k)});
window.NNsync={draw,user,off(t){off=t;draw()},set api(v){api=v},
 // 所持かデッキを保存した時
 changed(){if(s?.mode==='on'){if(s.err&&s.retry)s.err='';save();s.dirty=true;if(!s.err)plan();draw()}else if(s?.mode==='choose')draw()},
 // 画面を切り替えた時。待たせていた変更を反映する
 flush(){setTimeout(()=>{if(s?.later)reconcile();else draw()})}};
draw()})();
