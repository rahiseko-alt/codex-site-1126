---
name: verify-site-motion
description: 元サイトや承認済みの保存版を基準に、Webサイトの演出をコードと実画面で調査し、ブラウザ操作・時間差スクショ・数値で検証する。「完コピ」の再現工程や、横に流れる文字、自動送り、スクロール連動、スワイプ、開閉、映像切り替えの検証で使う。発動は AGENTS.md の手順に従う。
---

# Webサイトの演出を確認する

元サイトまたは承認済みの保存版と、確認する実装を特定する。対象ページ、比較する画面サイズ、コードの利用範囲を確認し、動きの一覧と検査結果を対象サイトの検証記録に残す。

## 元版を調べる

- ヘッダー、ページの先頭、セクションの境目、ページ末尾まで確認する。自動で動く帯、写真や動画、背景の切り替え、ホバー、タップ、スワイプ、メニュー、開閉をそれぞれ一行で記録する。
- 各行に「どのページと場所か」「何で発火するか」「進む向きと距離」「速度と緩急」「何回続くか」「前後・中断・終了時」「PCとスマホでの違い」「元コードか実画面で得た根拠」を残す。著作権のあるデザインや素材の利用範囲はスキル本体の手順に沿う。
- 自動収集は調査の出発点に使う。スクロール位置ごとの実行中のアニメーションと、動画・スライダー・タブ等の手掛かりを JSON に出す。クリック時だけ動くものと外部埋め込みは、操作して別途記録する。

リポジトリのルートから、[ビジュアル検証ツール](../localize-recreated-site/scripts/visual-audit/)を実行する。

```sh
cd .agents/skills/localize-recreated-site/scripts/visual-audit
npm ci
npx playwright install chromium
node inventory-motion.mjs https://example.com/ 1440 900
node inventory-motion.mjs https://example.com/ 393 730
```

## 作業後に検査する

- 対応表を、該当セクションが表示されることに加え、動きの方向、速度、止まり方、前後にある要素、操作に連動する要素まで検査に落とす。静止した画面で通る項目と、動いて初めて通る項目は別々に扱う。
- Playwright Test はブラウザを操作し、失敗時のトレースと検査結果の JSON を残す。Pixelmatch と pngjs は同じ領域の時間差画像を比較して、実際に表示が変わったことやループの継ぎ目を確認する。実装前の版にテストをかけ、欠落が検出できるかも確かめる。[Playwright Test](https://playwright.dev/docs/intro) · [Pixelmatch](https://github.com/mapbox/pixelmatch) · [pngjs](https://github.com/pngjs/pngjs)
- 各サイトで確認できた演出と、未確認・今回の対象外を記録する。比較時点のURLと画面幅、時間差画像、合格・失敗・未確認をサイトごとに残す。検査項目が失敗したら修正し、同じ項目を再検査する。公開された版も開き、主要な演出を再確認する。完成報告では検査を通した行を明示する。

うつろいの検査例。実行先は既定で `http://127.0.0.1:4224`。公開先は `SITE_TEST_URL` に指定できる。システムの Chromium を使う場合は `CHROMIUM_PATH` に実行ファイルを指定する。

```sh
npx playwright test --config=motion.config.mjs
```

WebKit で実行する場合は `npx playwright install webkit` を実行して `MOTION_BROWSER=webkit` を指定する。結果はブラウザ別に `test-results/` に入る。
