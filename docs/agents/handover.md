# 引き継ぎメモ

セッションをまたいで作業を再開するための記録。**新しいものを一番上に足す。**

- 1件の区切りは行頭の `## `。書式は `docs/agents/flow-map.md` の「引き継ぎメモ」に従う。
- 保存の上限と、会話開始時に読み込む件数は `.claude/hooks/session-start.sh` が持つ。
- 追記したら `sh .claude/hooks/handover-trim.sh` を実行して件数を整える。

---

## 2026-12-01 素材の差し替え範囲を固定し、比較をテキスト表に変更

- 判断するのは差し替える素材だけ。承認済みの再現版のページ数・構成・演出・操作・導線は固定する。
- うつろいの比較表は素材の差し替えと未承認の構成差を明示。現行の2ページ構成は差し替え完了として扱わない。

## 2026-12-01 うつろいの2箇所を修正し、3版の差分を可視化

**記録したこと**

- 住所帯の直後はスマホで写真が縦並び。施術一覧は候補と明細1件を分け、予約に選択を引き継ぐ。Chromiumで12画面幅と8件の操作を確認。
- `/comparison/` にChillhouse Sohoの原版、保存した再現版、うつろいの40項目の三列比較を収録。各セルの確認状態は `sites/utsuroi-nail-spa/site/comparison/data.json` に保存。

## 2026-12-01 Chillhouse Soho と「うつろい」をページごとに文章で記録

**記録したこと**

- 保存版17ページの画面順、幅ごとの表示、操作、遷移を `sites/chillhouse-soho/docs/page-specification.md` に記録。
- サブエージェントが独立に「うつろい」公開版の2ページを調査し、`sites/utsuroi-nail-spa/docs/current-page-specification.md` に記録。両仕様は各サイトのREADMEから開ける。

## 2026-12-01 Webサイトの演出検証を独立スキルにした

**決めたこと**

- `verify-site-motion` を Codex と Claude Code から呼び出せるようにした。差し替えスキルと `site-specialist` からも参照する。
- Playwright Test、Pixelmatch、pngjs を使い、元版のコード調査と実画面の操作、時間差画像の比較を対象サイトの記録に残す。

## 2026-12-01 横に流れる文字帯を追加し、演出を時間差で検証

**決めたこと**

- うつろいの予約の下・写真の直前に文字帯を追加した。元版の速度とループを検査し、施術のカテゴリとメディアのスライドも連動させた。
- Playwright Test、Pixelmatch、pngjs を追加した。動きの検査と範囲は `sites/utsuroi-nail-spa/docs/motion-qa.md`。
