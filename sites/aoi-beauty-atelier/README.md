# aoi beauty atelier

[元サイト EVER](https://www.ever.co.id/) · [日本向け公開版](https://aoi-beauty-atelier.kkoheikosehira.chatgpt.site/) · [構成と動作の確認](docs/design-qa.md)

EVER 再現版のトップページを使った、東京の架空のビューティーアトリエ。元の Webflow テンプレート、アニメーション用属性、JS を使い、日本語の文言と写真、ロゴ、動画、配色を差し替えた。

## 起動

Node.js 20 以上と Python 3。依存パッケージのインストールは不要。

```sh
npm run build
python3 -m http.server 4223 --directory dist
```

`http://127.0.0.1:4223/` を開く。トップにはローディング演出がある。施術リンクから、メニューを受け取る日本時間の予約デモを開ける。内容は送信されない。

## 差し替え箇所

- `theme/index.source.html` は元のトップページ。元店舗のトラッキングと店舗情報の構造化データを除外している。
- `theme/build.py` に、日本語、画像・動画パス、ロゴ、配色、サイト内リンクの対応がある。
- `theme/typography.css` にヒーローとアクセス欄の和文見出し・位置・行間を指定する。見出し用の Noto Serif CJK JP のサブセットとライセンスは `site/assets/fonts/` にある。
- `site/assets/` は今回の写真・イラスト・ロゴ・動画。背景動画は生成写真に緩やかなカメラ移動を加えた素材。
- `site/__assets/` はWebflow、GSAP、Flickity、Lenisの取得済み依存。ビルドでCSSの素材・配色と日本語のフォント候補を差し替える。演出用のJavaScriptは変更しない。
- `site/booking/` で日本時間の予約確認を試せる。

## 再公開

フォルダを `.openai/hosting.json` の Sites ソースに同期して `npm run build` を実行し、`tar -czf /tmp/aoi-beauty-atelier.tar.gz .openai/hosting.json dist` で配信用アーカイブを作る。
