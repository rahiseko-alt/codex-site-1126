# sui nail atelier

[Townhouse 元サイト](https://townhouse.co.uk/) · [日本向け公開版](https://sui-nail-atelier.kkoheikosehira.chatgpt.site/) · [構成と確認](docs/design-qa.md)

Townhouse の再現版からトップページを独立させた、東京・神奈川を舞台にした架空のネイルサロン。元のHTML構造とテーマの演出を引き継ぎ、写真・ロゴ・イラスト・日本語文言・価格・配色を差し替えた。

## 起動

Node.js 20 以上と Python 3。依存パッケージのインストールは不要。

```sh
npm run build
python3 -m http.server 4222 --directory dist
```

`http://127.0.0.1:4222/` を開く。

## 差し替え箇所

- `theme/index.source.html` は取得済みの Townhouse のトップテンプレート。元店舗固有の外部連携は除外している。
- `theme/build.py` が画像、画面文言、価格、色、リンク先を差し替える。
- `site/assets/` の写真は生成した素材で、ロゴと色見本もこのサイト用。実店舗・製品・人物の写真は掲載していない。
- `site/cdn/shop/t/7/assets/` のテーマJavaScriptが演出を実行する。`site/reproduction.js` は検索、商品表示、バッグ、登録画面にデモ用のデータと応答を提供する。
- `site/booking/` は外部予約に代わる同一サイト内のデモ。希望日時を日本時間で確認できる。メールアドレスや予約内容の送信、購入や決済は行われない。

## 再公開

このフォルダを `.openai/hosting.json` にある Sites のソースへ同期し、同じコミットから `npm run build` を実行する。`tar -czf /tmp/sui-nail-atelier.tar.gz .openai/hosting.json dist` で配信用アーカイブを作る。
