# みんなであそぼう お題あて卓

自分のお題だけ見えない当てっこゲームを、最大6人で遊べる3Dのオンライン卓です。ログインは不要で、部屋コードか招待リンクで集まります。

- モード：お題当て（プリセット／カスタム）、数字当て（範囲指定／完全ランダム）、ゲームマスター、ワードウルフ
- 通信：Firebase Realtime Database（匿名ログイン）
- 公開：GitHub Pages

## 設定
1. `firebase-config.js` に Firebase の `firebaseConfig` を入れる
2. Firebase コンソールの Realtime Database → ルール に `database.rules.json` の中身を貼って公開
3. Authentication で「匿名」を有効にし、承認済みドメインに GitHub Pages のドメインを追加

---

# ふたり盤 オンライン（`futari/`）

2人用の盤ゲーム12種（オセロ、コネクトフォー、まるばつ、五目並べ、ヘックス、ドット＆ボックス、マンカラ、猟犬と兎、ヒットアンドブロー、ヨット、バックギャモン、花札こいこい）をオンラインで対戦できるページです。`https://snowmagics.github.io/odai-online/futari/` で開きます。

- 部屋番号（5文字）か招待リンク（`…/futari/#ABCDE`）で入室。部屋はいくつでも同時に作れます
- 通信：同じ Firebase プロジェクトの Realtime Database の `futari/` 以下（お題あて卓の `rooms/` とは別）
- 設定は `../firebase-config.js` を共用。`database.rules.json` に `futari` のルールを追加済みなので、コンソールのルールを貼り直して公開してください

---

# にじなな練習卓（`nijinana/`）

にじなな（NIJISANJI 7 Colors Card Game）の非公式の練習用ページです。`https://snowmagics.github.io/odai-online/nijinana/` で開きます。CPU戦、デッキ編集、友達とのオンライン対戦ができます。

- 部屋番号（5文字）か招待リンク（`…/nijinana/#ABCDE`）で入室。ログイン不要
- 部屋を作る時に「観戦を許可する」を付けると、「観戦する」ボタンか観戦リンク（`…/nijinana/#ABCDE-spec`）から観戦できる。手札とセットの中身は画面に出さない（`spec.js`）。ただし、盤面は端末側で再生するので、開発者ツールなどで部屋のデータを解析すれば中身を知ることはできる。効果や記録の文を変えて、手札・セットに入るカード名を新しい言い回しで書いた時は、`spec.js` の `maskLog` も合わせる
- 所持カードとデッキは、Googleでログインすると端末間で同期できる（任意）。保存先は `nnown/<uid>`。使うには、コンソールの Authentication で「Google」を有効にし、`database.rules.json` を貼り直して公開する
- 通信：Realtime Database の `futari/` 以下をふたり盤と共用（`game` が `nijinana` の部屋）
- 盤面は送らず、乱数の種と選択の記録を共有して両方の端末で再生する。記録の形やルール処理を変えたら、`online.js` の `VER` と `index.html` の `?v=` を上げる
- カード画像はリポジトリに入れない。読み込んだ人の端末（IndexedDB）にだけ保存する
- ANYCOLOR・タカラトミーとは関係ありません
