# 爪日和

[公開確認版](https://tsumebiyori-nail-preview.kkoheikosehira.chatgpt.site/) · [三版比較](https://tsumebiyori-nail-preview.kkoheikosehira.chatgpt.site/comparison/) · [検証記録](docs/review.md)

Tenovertenの承認済み保存版 `29e0e54` を基準にした、日本語のネイルケアのトップ確認版。

## 起動

リポジトリのルートで、共通の文字組みツールの依存関係を入れる。

```sh
npm ci --prefix .agents/skills/localize-recreated-site/scripts/visual-audit
```

このフォルダで `npm run build` を実行し、`python3 -m http.server 4219 --directory dist` で開く。トップと確認資料の中身は `site/` にある。トップ内の下層リンクは Tenoverten の対応する公式ページへ進む。購入・決済・問い合わせはこのデモから送信しない。

## 日本語の改行を確認

[採用する語句](linebreaks.json)を管理する。Playwright の Chromium がある環境で `npm run linebreak:review` を実行すると、BudouX の候補、採用した語句を反映した通常ビルド、幅別の実測行とスクリーンショットを一括で取得できる。候補と実測の記録は `.linebreak-audit/` に出力される。システムの Chromium を使う場合は `CHROMIUM_PATH` に実行ファイルを指定する。
