// 観戦：許可の判定、観戦用リンク、公開情報だけの盤面づくり。画面にも通信にも触らない。
const okSpec=d=>d?.spec===1; // 項目のない古い部屋は観戦不可
// 観戦に入れない理由。入れるなら空文字
const specDeny=(d,uid)=>!okSpec(d)?'この部屋は観戦が許可されていません。':d.p.includes(uid)?'あなたはこの部屋の対戦者なので、観戦できません。「部屋に入る」から戻れます。':'';
// #XXXXX＝対戦の招待、#XXXXX-spec＝観戦
const roomHash=h=>{const m=String(h).replace(/^#/,'').toUpperCase().match(/^([A-Z0-9]{5})(-SPEC)?$/);return m&&{code:m[1],spec:!!m[2]}};
// 在室の印 on/<uid> は、対戦者が true、観戦者が false
const watchers=(on,p)=>Object.entries(on||{}).filter(([u,v])=>v===false&&!p.includes(u)).length;
// 手札・セットに入ったカードの名前を伏せる。記録の書き方は engine.js / effects.js の say に合わせている
const maskLog=t=>t.replace(/(?:\{\{[\w-]+\}\}|「[^」]+」)(?=を(?:手札に(?:加え|戻し)|セットした|セットエリアに置いた))/g,'カード1枚');
const pubLog=log=>log.map(l=>({...l,t:maskLog(l.t)}));
// 観戦画面の描画はこの写しだけを使う。手札・デッキは枚数、セットは有無、裏の色は不明にする
const pubCard=(g,c)=>c&&{id:c.id,no:c.no,rest:c.rest,mod:c.mod,frz:c.frz,mute:c.mute,noAtk:c.noAtk,noBlk:c.noBlk,allc:c.allc,pw:g.pw(c),under:Array(c.under.length).fill(null)};
const pubView=g=>({log:pubLog(g.log),p:g.p.map(x=>({i:x.i,ch:x.ch,name:x.name,hand:Array(x.hand.length).fill(null),deck:Array(x.deck.length).fill(null),set:x.set?true:null,
 stage:pubCard(g,x.stage),field:x.field.map(c=>pubCard(g,c)),log:x.log.map(c=>({id:c.id,no:c.no})),under:Array(x.under.length).fill(null),niji:x.niji.slice(),line:x.line.map(k=>({c:k.up?k.c:null,up:k.up}))}))});
