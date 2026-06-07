# Landmark Quiz - 世界のランドマーク当てクイズ

iPhone / Mobile Safari で遊べる、世界の有名な観光地・ランドマークの位置当てクイズ。お題（例：「エッフェル塔」）が表示され、Google Maps 上の任意地点をタップ → 正解地点との距離で採点。

## セットアップ

### 1. Google Maps API キーを取得

1. [Google Cloud Console](https://console.cloud.google.com/) でプロジェクト作成
2. 「APIとサービス → ライブラリ」から **Maps JavaScript API** を有効化
3. 「APIとサービス → 認証情報 → APIキーを作成」
4. **アプリケーション制限**: 「HTTPリファラ」を選択し、以下を追加
   - `http://localhost:8000/*`
   - `http://<Macのローカル IP>:8000/*`（iPhone から動作確認する場合）
5. **API制限**: 「Maps JavaScript API」のみに制限
6. 課金アカウントを有効化（Google Maps Platform は $200/月の無料クレジットあり。個人利用は実質無料）

### 2. キーを設定

`config.js` に取得したキーを書き込む:

```js
const CONFIG = {
  GOOGLE_MAPS_API_KEY: "AIza...あなたのキー...",
};
```

※ `config.js` は `.gitignore` 対象（コミットされない）。`config.sample.js` をテンプレートとして配布用に使用。

### 3. ローカルサーバーで起動

```bash
cd ~/projects/landmark-quiz
python3 -m http.server 8000
```

- Mac で確認: `http://localhost:8000`
- iPhone で確認（同一Wi-Fi）: `http://<Macの IP>:8000`
  - Mac の IP は `ipconfig getifaddr en0` で取得

## 遊び方

1. 「問題数」を選択（5 / 10 / 15問）→ スタート
2. お題（ランドマーク名 + 国名）が表示される
3. 世界地図の任意地点をタップ
4. 正解地点・自分のタップ地点・距離が表示される
5. 「次へ」で次の問題、最後に合計スコア表示

スコアは距離による指数減衰: `5000 * exp(-km / 2000)`（0km → 5000点、500km → 約3894点、2000km → 約1839点）。

## ファイル構成

```
landmark-quiz/
├── index.html
├── styles.css
├── config.js          # APIキー（gitignore）
├── config.sample.js   # APIキーテンプレ
├── .gitignore
├── README.md
└── js/
    ├── data.js        # LANDMARKS + GAME_CONFIG
    ├── storage.js     # localStorage ベストスコア
    ├── map.js         # Google Maps ラッパー
    ├── quiz.js        # スコア計算
    └── main.js        # ゲームループ
```

## iPhone でのホーム画面追加

Safari で開く → 共有 → 「ホーム画面に追加」 → スタンドアロンアプリのように起動可能（ステータスバーが半透明黒、ノッチ対応済み）。
