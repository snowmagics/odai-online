// 効果音。音声ファイルは使わず、WebAudio でその場で合成する。
// ブラウザの自動再生制限に合わせて、最初の操作（タップ・キー）の後に初期化する。鳴らせない環境では何もしない。
const SFX=(()=>{const VOL=.2; // 全体の音量。大きくしすぎないこと（個々の音は最大でも .5 程度、最後にコンプレッサーを通す）
let on=true,c=null,out=null,buf=null;const last={};
function wake(){if(!on)return;try{
  if(!c){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;c=new A;out=c.createGain();out.gain.value=VOL;const k=c.createDynamicsCompressor();out.connect(k);k.connect(c.destination);
   buf=c.createBuffer(1,c.sampleRate*.5|0,c.sampleRate);const d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  if(c.state!=='running')c.resume()?.catch?.(()=>{})}catch{c=null}}
for(const e of['pointerdown','touchend','keydown','click'])document.addEventListener(e,wake,{capture:true,passive:true});
// 音量の山。急に切るとプツッと鳴るので、必ず0の近くから始めて0の近くで終える
const env=(t,dur,v)=>{const g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.012,dur/4));g.gain.exponentialRampToValueAtTime(.0001,t+dur);g.connect(out);return g};
// 音程のある音。f→f2 へなめらかに変わる
const tone=(t,f,f2,dur,v,type='sine')=>{const o=c.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+dur);o.connect(env(t,dur,v));o.start(t);o.stop(t+dur+.02)};
// こすれる音（紙・風）
const hiss=(t,f,f2,dur,v,type='bandpass',q=.9)=>{const s=c.createBufferSource(),b=c.createBiquadFilter();s.buffer=buf;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(f2,t+dur);s.connect(b);b.connect(env(t,dur,v));s.start(t,Math.random()*.1);s.stop(t+dur+.02)};
const S={
 flip:t=>{hiss(t,1800,4200,.06,.4);hiss(t+.055,3200,1500,.05,.3)}, // めくる
 draw:t=>hiss(t,1100,3400,.12,.32), // 引く
 place:t=>{hiss(t,900,350,.07,.45,'lowpass');tone(t,170,85,.09,.4)}, // 置く
 call:t=>{tone(t,420,840,.2,.22);hiss(t,900,2600,.2,.12)}, // カラーコール
 ok:t=>[523,659,784,1047].forEach((f,i)=>tone(t+i*.075,f,f,.24,.26,'triangle')), // 成功
 ng:t=>{tone(t,311,294,.18,.24,'triangle');tone(t+.16,233,196,.28,.24,'triangle')}, // 失敗
 atk:t=>{hiss(t,2400,300,.18,.42,'lowpass');tone(t+.03,190,55,.2,.45)}, // 攻撃
 fx:t=>{tone(t,880,880,.22,.14);tone(t+.07,1319,1319,.3,.12)}, // 効果発動
 phase:t=>{tone(t,587,587,.1,.13);tone(t+.08,784,784,.16,.13)}, // フェーズ切替
 win:t=>{[523,659,784].forEach((f,i)=>tone(t+i*.13,f,f,.2,.24,'triangle'));for(const f of[659,784,1047])tone(t+.4,f,f,.8,.16,'triangle')},
 lose:t=>[440,392,330].forEach((f,i)=>tone(t+i*.2,f,f,.32,.18,'triangle'))};
return{get on(){return on},set on(v){on=v;if(v)wake();else c?.suspend?.()?.catch?.(()=>{})},
 // wait＝鳴らすまでの秒数。同じ音が重なって大きくならないように、40ミリ秒以内の同じ音は1つにする
 play(k,wait=0){if(!on||!c||c.state!=='running'||document.hidden)return;const t=c.currentTime+.01+wait;if(Math.abs(t-(last[k]??-9))<.04)return;last[k]=t;try{S[k]?.(t)}catch{}}}})();
