# Northline Living

[Stellar Management](https://www.stellarmanagement.com/) の公開導線を調べ、別の素材とデザインで作った確認版。

- [原版との差分と検証記録](docs/source-review.md)
- [取得した原版URLと結果](docs/source-routes.json)
- [公開確認版](https://northline-living-review.kkoheikosehira.chatgpt.site/)

## 起動

Node.js 20 以上。このフォルダで `npm run build` を実行し、`python3 -m http.server 4227 --directory dist` で確認する。ビルドはネット接続や外部依存ライブラリなしで実行できる。

物件名・募集例・料金・画像は独立したサンプル。アカウント機能と実際の問い合わせ先は公式の提供先を使う。
