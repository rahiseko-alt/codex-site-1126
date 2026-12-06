# サイト制作の工程と機械チェック

各工程の開始時にリポジトリのルートで `node scripts/site-flow.mjs gate <id> <工程>` を実行する。出力された `skillFile` を読み、親とサブは同じ工程を使用する。終了コードが非ゼロなら、指摘された入力または前工程を確認する。

| 工程 | スキルトリガー | 止める条件 |
| --- | --- | --- |
| `analysis` 原版調査を開始 | URLを制作対象として受領、または「完コピ」。`verify-site-motion` | 原版URL・スキル発動への署名がない |
| `design` 設計図の作成を開始 | 原版観測表を保存。`verify-site-motion` | 原版のJSONが不正、根拠不足、未確認・曖昧・推測がある |
| `implementation` 再現実装を開始 | 設計図を保存。`verify-site-motion` | 観測表のハッシュ差、行の欠落・追加、演出の束縛漏れ、未対応の演出がある |
| `verification` 実測を開始 | 再現版をビルド。`verify-site-motion` | ソース・ビルドがない |
| `reproduction-review` 再現版を提示 | 実測JSONを保存。`verify-site-motion` | 原版と実測に差がある、または観測した版とソース・ビルドが違う |
| `reproduction-approval` 再現版を固定 | ユーザーが提示版への承認を明示。`verify-site-motion` | 対象版に対する承認署名がない |
| `arrangement` 差し替えを開始 | 「アレンジ」「ローカライズ」、または差し替えの意図を確認。`localize-recreated-site` | 再現版の承認、指定素材の行ID、スキル発動と差し替え範囲への署名がない |
| `arrangement-verification` 差し替え版を実測 | 差し替え版を生成・ビルド。`localize-recreated-site` | 素材データ以外のファイル、または許可外の素材が変わった |
| `arrangement-review` 差し替え版を提示 | 実測JSONを保存。`localize-recreated-site` | 対応する素材以外の照合差分、実測と現在の版との差がある |
| `arrangement-release` 差し替え版を確定 | ユーザーが提示版への承認を明示。`localize-recreated-site` | 提示版のSHA-256に対する承認署名がない |

## ファイル

- `docs/site-workflows/<id>/site.json` に `version: 1`、`site`、`originalUrl`。観測表は `docs/site-audits/<id>/original.json` に置き、`source` に同じURLを記録する。
- 原版と実測の記録方法は [演出照合スキル](../../.agents/skills/verify-site-motion/SKILL.md)。設計図の `design.json` には `version: 1`、`site`、`observationDigest`、全行IDの配列 `rowIds`、全演出範囲の `motionPlans` を置く。 `observationDigest` は `gate <id> design` の `original`。演出の数値・順序は原版JSONから実行コードが直接読む。
- 再現版は `sites/<id>/`、差し替え版は `sites/<id>-arranged/`。実測の照合表は工程フォルダの `reproduction.json` と `arranged.json`。各ファイルのルートに、観測時のソースとビルドのハッシュ `sourceDigest`・`buildDigest` も保存する。`node scripts/site-flow.mjs fingerprints <物理フォルダ名>` で得られる。
- 承認された差し替え行IDを工程フォルダの `materials.json` に配列で保存。サイト側の `materials.json` は行IDと素材値の対応。差し替え値だけのJSONを用意し、`node scripts/site-flow.mjs generate-arrangement <id> replacements.json` で生成する。生成時に再現版から同じファイルを複製し、指定された素材の値だけを入れ替える。既存の作業フォルダは上書きしない。サイトの実装は表示素材をこのJSONから読む。
- Sitesの公開先は工程フォルダの `reproduction-hosting.json` と `arranged-hosting.json`。それぞれ対応するプロジェクトIDと `static.directory: "dist"` を指定する。公開許可された作業でだけ `node scripts/site-flow.mjs package <id> reproduction-review <新規アーカイブ>` または `package <id> arrangement-release <新規アーカイブ>` を使う。公開用に直接 `dist` を梱包しない。

## 承認

承認チェックは、オーナーが管理するEd25519公開鍵を `SITE_FLOW_APPROVER_PUBLIC_KEY` から読む。GitHub Actionsでは同名のリポジトリ変数を使用する。鍵の種類、署名、署名対象のサイト・工程・スキル・版を検査し、値が変われば署名は使えなくなる。鍵は利用者側で管理する。

承認対象は `node scripts/site-flow.mjs statement <id> <工程>` で表示する。署名するバイト列は、そのJSONをパースして `JSON.stringify` したUTF-8。工程フォルダに `<工程>.approval.json` として `{"statement": <表示されたJSON>, "signature": "<Base64署名>"}` を置く。承認対象は `analysis`、`reproduction-approval`、`arrangement`、`arrangement-release`。

## GitHubと適用範囲

新しいチェックアウトでは `git config --local core.hooksPath .githooks` を実行する。pre-commit がサイトの変更を検知し、設計図または差し替えのゲートを通してからコミットする。リポジトリのCIも同じゲートを使う。

PRの `Site flow / site-flow` チェックは変更されたサイトを検出し、ビルドを再生成して工程ゲートを実行する。GitHubの必須チェックに指定すると、チェック失敗や未実行のPRをマージできなくなる。チェック自体を変更するPRはオーナーが確認する。直プッシュ・外部デプロイAPIの権限はGitHub・公開先サービス側で管理する。

ゲートは登録された観測値と版を照合する。存在に気づいていない画面や状態は、原版のブラウザ調査で発見し、表に追加する。承認署名のない案件と未確認の原版は、実装や公開梱包の工程を通らない。
