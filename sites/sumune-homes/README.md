# スムーネ

賃貸・購入の住まい探しをテーマにした架空サイト。名称の着想は[実在サイト](https://suumo.jp/)から得た。掲載物件と価格はサンプル。

## 起動

Node.js 20 以上でこのフォルダから `npm run build` を実行し、`python3 -m http.server 4210 --directory dist` で確認する。

エリアやタイプの絞り込み、物件詳細、ブラウザ内のお気に入りを実装。問い合わせや申込の送信は行わない。メイン写真は生成画像、物件欄の一部は Unsplash の参考写真。

[公開確認版](https://sumune-homes.kkoheikosehira.chatgpt.site/)
