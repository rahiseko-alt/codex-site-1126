# 引き継ぎメモ

セッションをまたいで作業を再開するための記録。**新しいものを一番上に足す。**

- 1件の区切りは行頭の `## `。書式は `docs/agents/flow-map.md` の「引き継ぎメモ」に従う。
- 保存の上限と、会話開始時に読み込む件数は `.claude/hooks/session-start.sh` が持つ。
- 追記したら `sh .claude/hooks/handover-trim.sh` を実行して件数を整える。

---

## 2026-12-04 不動産デモ3件を実在の元サイトと照合

**決めたこと**

- ユーザーが KEN・SUUMO・R-STORE を元サイトとして `verify-site-motion` の発動を承諾。配信コード、PC・スマホの画像、主要導線と動作を既存の公開デモと照合した。
- KENは貸借・売買の入口と物件ライブラリー、SUUMOは全国→地域→物件とスマホ専用トップ、R-STOREはバナー自動送り、条件検索、個別物件URL、PCでの間取り図切り替えに大きな差がある。 [KEN 比較](../../sites/keitei-real-estate/docs/source-comparison.md) [SUUMO 比較](../../sites/sumune-homes/docs/source-comparison.md) [R-STORE 比較](../../sites/r-stroll-homes/docs/source-comparison.md)

**次にやること**

- 今回保存したのは比較記録。3件とも承認済みの再現版は未作成。下層の全件・ログイン後・実機など、確認できていない箇所は各記録の該当欄に明記。

## 2026-12-03 日本の不動産デモ3サイトを公開

**決めたこと**

- 実在サイト名をもじった架空の3ブランドを独立フォルダで作った。景邸はKENをもとに高級邸宅、スムーネはSUUMOをもとに大手検索型、R-STROLLはR-STOREをもとに個性派賃貸をテーマにした。全件がサンプル物件。
- ソースは `review/japan-real-estate-concepts` の `afeeb86`。3サイトすべてで6画面幅の描画、絞り込み、詳細と保存を確認した。運用設定、公開URL、スマホとPCの画像は各 README から参照できる。 [景邸](../../sites/keitei-real-estate/README.md) [スムーネ](../../sites/sumune-homes/README.md) [R-STROLL](../../sites/r-stroll-homes/README.md)

**次にやること**

- Herzel の演出検証は、スキルの発動確認待ち。

## 2026-12-03 爪日和を承認済みとして保存

**決めたこと**

- ユーザーの「OK」で、爪日和の改行修正版（Sites バージョン2、ソース `0226fcf`）の承認を受領。「そして次」で一覧の次案件へ移る。 [承認された公開版](https://tsumebiyori-nail-preview.kkoheikosehira.chatgpt.site/)
- A Twosome Place は再確認でも公式トップと `/main.do` が HTTP 403、モバイル用 URL が 503、Wayback Machine の保存ページはタイムアウトした。元サイトの表示は未確認のため保留。
- 次の着手可能な案件は Herzel Dental Practice の英語版。元サイト、保存版の公開トップはともに HTTP 200。保存版の収録は21ページ。 [サイト資料](../../sites/herzel-zahnarzt/README.md)

**次にやること**

- Herzel の原版と保存版を照合する工程について `verify-site-motion` の発動確認を受ける。

## 2026-12-03 日本語の折り返しを3工程で実装

**決めたこと**

- `localize-recreated-site` に、BudouXの候補出し、採用語句のビルド時反映、Chromiumの実測と画像保存を組み込んだ。爪日和で `npm run linebreak:review` を使い、15箇所を8画面サイズで確認した。 [検証記録](../../sites/tsumebiyori/docs/review.md)
- 修正版のソースは `0226fcf`。公開版は Sites のバージョン2、配信用ソースは `9437fd6c12506224405e6fbb164c49ce2b5ad687`。トップ、改行のCSS、比較表の配信内容がビルドと一致することを未ログインで確認した。 [公開確認版](https://tsumebiyori-nail-preview.kkoheikosehira.chatgpt.site/)

**次にやること**

- 修正版への承認は上の項目に記録。

## 2026-12-03 Tenoverten のトップを爪日和として差し替え

**決めたこと**

- 対象は Tenoverten のトップだけ。ユーザーは、保存版 `29e0e54` を基準にすることと、`localize-recreated-site`・`verify-site-motion` の発動を別々に承認済み。
- 爪日和の写真・色・文言を適用し、8区画の順序と本文リンク先の集合を照合。8画面サイズでメニュー・検索欄・商品列を検証。サブが差し替え範囲を整理し、実装と検証は親が引き継いだ。[検証記録](../../sites/tsumebiyori/docs/review.md)
- 確認版のソースは `review/tsumebiyori-homepage` の `cc932e6`。パスキー不要の[公開確認版](https://tsumebiyori-nail-preview.kkoheikosehira.chatgpt.site/)と[三版比較](https://tsumebiyori-nail-preview.kkoheikosehira.chatgpt.site/comparison/)がある。
- 直前の案件は[うつろい17ページ確認版](https://utsuroi-review-17-pages.kkoheikosehira.chatgpt.site/)。`review/utsuroi-17-pages` の `0ef0951` で「架空のレビュー」の掲載例をトップ3件・専用ページ6件に追加し、ユーザーは次の案件へ進んだ。

**次にやること**

- 修正版への承認は最新の爪日和の項目に記録。

**未解決の問題**

- 爪日和の各商品・カート・検索結果は公式ページへの引き継ぎ。購入・決済などの外部処理は未確認。
