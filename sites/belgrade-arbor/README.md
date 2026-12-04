# Canopy Quarter

[Belgrade Arbor 英語版](https://belgradearbor.rs/en) の公開導線を調べ、別の素材とデザインで作った確認版。レビュー範囲は英語版。

- [原版との差分と検証記録](docs/source-review.md)
- [生成した英語版ルート](docs/routes.txt)
- [公開確認版](https://canopy-quarter-review.kkoheikosehira.chatgpt.site/en/)

## 起動

Node.js 20 以上。このフォルダで `npm run build` を実行し、`python3 -m http.server 4226 --directory dist` で確認する。入口は `/en/`。ビルドはネット接続や外部依存ライブラリなしで実行できる。

住戸と店舗の掲載情報は元の公開情報の照合時点。画像と3Dの形状は独自のサンプル。フォームはブラウザ内で入力を検証する。
