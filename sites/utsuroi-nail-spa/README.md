# うつろい Nail & Spa

[公開版](https://utsuroi-nail-spa.kkoheikosehira.chatgpt.site/) · [検証記録](docs/design-qa.md) · [ページの対応と合格条件](docs/structure.md) · [参考にした Chillhouse Soho の保存版](../chillhouse-soho/README.md) · [ページ別の文章仕様](docs/current-page-specification.md) · [原版・再現版・アレンジ版の比較](https://utsuroi-nail-spa.kkoheikosehira.chatgpt.site/comparison/)

東京・代々木上原を舞台にしたネイル＆スパのコンセプトサイト。施術の絞り込みから、日本時間の予約内容確認まで試せる。現行の2ページ構成には、保存された再現版との未承認の構成差がある。

## 起動

Node.js 20 以上と Python 3。このフォルダから実行する。

```sh
npm run build
python3 -m http.server 4224 --directory dist
```

`http://127.0.0.1:4224/` を開く。トップと `/services/` のテンプレートは `templates/` にあり、共通のヘッダー、フッター、予約は `templates/shell.html` にある。写真・動画は `site/assets/` に収録した。配色と文字組みは `site/style.css`、施術の絞り込みと予約デモは `site/site.js` にある。

## 比較資料

`/comparison/` に原版・再現版・現行うつろいのテキスト比較表がある。更新するときは [比較データ](site/comparison/data.json) を編集し、ビルドで表を生成する。`scope` が `within` の行は素材の差し替え、`outside` の行は未承認の構成差。各セルの `evidence` と `note` に確認できた範囲を残す。未確認は `unverified`、対応が特定できない箇所は `ambiguous`、事実からの推測は `inferred` を使う。

## 再公開

`.openai/hosting.json` の Sites プロジェクトにこのフォルダを同期する。同期したコミットから `npm run build` を実行し、`tar -czf /tmp/utsuroi-nail-spa.tar.gz .openai/hosting.json dist` で成果物を作る。Sites に保存してデプロイする。
