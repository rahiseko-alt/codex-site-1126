# Stellar Management 英語版の確認用実装

- 元サイト [Stellar Management](https://www.stellarmanagement.com/)
- 公開確認版 [Borough & Block](https://borough-block-stellar-review.kkoheikosehira.chatgpt.site/)
- 状態 再現工程の確認版。ユーザー承認待ち。アレンジ未着手。
- [原版・確認版・アレンジの比較表](docs/comparison.md)

公開HTML・CSS・JavaScriptから、トップの区画順、媒体の切り替え、ナビ、物件情報に続く操作を確認した。独自の外観、文言、写真を採用した。物件・報道の事実データは確認時点の公開情報を使い、賃料、空き状況、申し込み、住民アカウントの手続きは公式ページへつなぐ。

## 起動方法

Node.js 20 以降。各コマンドはこのフォルダで実行。

```sh
npm ci
npm run dev
npm run build
npm run preview
npx playwright install chromium
npm test
```

トップは /. ビルドは dist に各ルートのHTMLを出力する。ブラウザを指定するには CHROMIUM_PATH、公開版を確認するには SITE_TEST_URL を設定する。

トップは home.mjs、共通のナビとドロワーは main.mjs、下層は secondary.mjs。素材は public/media にある。ホスティング設定はこのフォルダの .openai/hosting.json に保存。

## 素材

- 建物、インテリア、街並みの写真と静止ポスターはこの確認版用に生成したイメージ。特定の実在物件を撮った写真ではない。
- ヒーロー動画は Vincent Lim Show Chen の素材から12秒を切り出し、無音化、枠の除去、色調整をした。動画ファイルは原素材と同じ CC BY-SA 2.0。 [原動画](https://commons.wikimedia.org/wiki/File:Time-lapse_above_10th_Avenue,_New_York.ogv) · [ライセンス](https://creativecommons.org/licenses/by-sa/2.0/)
