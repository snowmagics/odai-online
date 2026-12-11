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
