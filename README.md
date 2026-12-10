# みんなであそぼう お題あて卓

自分のお題だけ見えない当てっこゲームを、最大6人で遊べる3Dのオンライン卓です。ログインは不要で、部屋コードか招待リンクで集まります。

- モード：お題当て（プリセット／カスタム）、数字当て（範囲指定／完全ランダム）、ゲームマスター、ワードウルフ
- 通信：Firebase Realtime Database（匿名ログイン）
- 公開：GitHub Pages

## 設定
1. `firebase-config.js` に Firebase の `firebaseConfig` を入れる
2. Firebase コンソールの Realtime Database → ルール に `database.rules.json` の中身を貼って公開
3. Authentication で「匿名」を有効にし、承認済みドメインに GitHub Pages のドメインを追加
