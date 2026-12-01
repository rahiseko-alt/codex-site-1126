# うつろい Nail & Spa

[公開版](https://utsuroi-nail-spa.kkoheikosehira.chatgpt.site/) · [検証記録](docs/design-qa.md) · [ページの対応と合格条件](docs/structure.md) · [参考にした Chillhouse Soho の保存版](../chillhouse-soho/README.md) · [ページ別の文章仕様](docs/current-page-specification.md)

東京・代々木上原を舞台にしたネイル＆スパのコンセプトサイト。施術の絞り込みから、日本時間の予約内容確認まで試せる。

## 起動

Node.js 20 以上と Python 3。このフォルダから実行する。

```sh
npm run build
python3 -m http.server 4224 --directory dist
```

`http://127.0.0.1:4224/` を開く。トップと `/services/` のテンプレートは `templates/` にあり、共通のヘッダー、フッター、予約は `templates/shell.html` にある。写真・動画は `site/assets/` に収録した。配色と文字組みは `site/style.css`、施術の絞り込みと予約デモは `site/site.js` にある。

## 再公開

`.openai/hosting.json` の Sites プロジェクトにこのフォルダを同期する。同期したコミットから `npm run build` を実行し、`tar -czf /tmp/utsuroi-nail-spa.tar.gz .openai/hosting.json dist` で成果物を作る。Sites に保存してデプロイする。
