# Belgrade Arbor 英語版の確認用実装

- 原版 [Belgrade Arbor](https://belgradearbor.rs/en)
- 公開確認版 [Urban Forms](https://urban-forms-arbor-review.kkoheikosehira.chatgpt.site/en)
- 実装名 Urban Forms
- 状態 再現工程の確認版。ユーザー承認前。アレンジ未着手。
- 言語 原版の英語ルートのみ。セルビア語は公式ページへ遷移。
- 検証記録 [トップの比較表](docs/comparison.md) · [下層ページの比較表](docs/subpages-comparison.md)

原版の公開HTML、公開クライアント側コード、英語サイトマップ、画面幅別の実画面を調査した。機能とセクションの構成を参照し、外観、文言、建築図版、3Dは独自に制作した。物件リストは公開時点の物件名、面積、階、区画、公開された売却状態などの事実データを使用する。現時点の売却状況と問い合わせの送信先は公式サイトで確認する。

## 起動と確認

Node.js 20 以降。サイトディレクトリで実行する。

```sh
npm ci
npm run dev
npm run build
npm run preview
npx playwright install chromium
npm test
```

トップは /en。ビルド成果物は dist/。各英語ルートに index.html を生成する。システムに導入済みの Chromium で試す場合は CHROMIUM_PATH=/usr/bin/chromium npm test、公開版を試す場合は SITE_TEST_URL に指定する。

## 構成

- home.mjs と style.css はトップの区画、操作、レスポンシブ、スクロール進行。
- architecture.mjs はトップ用の独自建物・室内と動くカメラ。
- secondary.mjs、secondary.css と catalog.json は、下層ページ、物件一覧、個別物件、操作用3D。
- tests/ は画面幅別の操作とスクロール、差分ピクセルの検証。
