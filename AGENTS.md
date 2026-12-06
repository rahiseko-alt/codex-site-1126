# AGENTS.md

## Working on a site

Choose the target from the [root site index](README.md), then read that site's own README. Run install, build, and preview commands from that site's folder. Each folder owns its source, dependencies, reference images, and hosting configuration. Follow the [site layout guide](docs/site-layout.md) when adding another site.

For a Japanese-market variant based on an existing site, follow [localize-recreated-site](.agents/skills/localize-recreated-site/SKILL.md).
When checking animations or interactions against a reference site, follow [verify-site-motion](.agents/skills/verify-site-motion/SKILL.md).
For end-to-end site work, use the [site-specialist workflow](docs/agents/site-specialist.md).

### サイト制作の機械ゲート

[サイト制作の工程と機械チェック](docs/site-workflows/README.md)を全サイトの共通フローにする。親・サブとも各工程の着手前に `node scripts/site-flow.mjs gate <id> <工程>` を実行し、出力されたスキルを使用する。ゲートが失敗した場合は次工程へ進まず、原版調査・設計図・承認など不足している工程に戻る。

再現は **原版コード・実画面の観測 → 原版JSON → 原版の全行を参照する設計図JSON → 再現実装 → ブラウザ実測と機械照合 → 提示・承認** の順。アレンジは承認版から `generate-arrangement` コマンドで生成し、入力するのは指定済み素材の差し替え値だけ。公開アーカイブは `package` の成功で生成する。検証や承認の記録を代筆して工程を通したり、直接梱包して公開したりしない。

### ユーザーからサイトのURLを受け取ったとき

制作対象としてサイトのURLを受け取ったら、URLだけの依頼でも **原版調査 → JSONの観測表 → JSONの設計図 → 完コピ（再現） → 機械照合 → 承認 → アレンジ → 機械照合 → 承認** の順で進める。これはスキルの指定や自動発動に関係なく適用するリポジトリ共通の作法。複数のURLを受け取った場合は、サイトごとに版と承認を管理する。

共通化するのは作業順と検証方法。再現は原版、アレンジは承認済み再現版から、そのサイト固有のページ、区画、状態、操作を全件洗い出す。共通テンプレート、固定件数、過去のサイトの検査範囲に合わせて削減・統合することは禁止。各版を提示する前に、サブが実装・差分検査・修正・再検査を回し、親が根拠と合否を確認する。確認が足りない箇所は再調査し、作業権限や外部事情で解消できない場合は、該当するタグと理由を付けて保留として報告する。

再現とアレンジの各工程でスキルを使う場合は、着手前にスキル名と用途を示し、「この工程で発動してよいですか」とユーザーに聞く。回答を待ってから発動する。ユーザーがその工程で使うスキルを明示指定した場合は、その指定を発動の承諾とする。スキルの発動に対する回答と、提示した版に対する承認はそれぞれ確認する。

制作依頼に含まれる「完コピ」「アレンジ」「ローカライズ」は明示トリガー。必ず該当する工程を特定し、スキルの発動確認に進む。

- **完コピ**は再現工程。画面の動きや操作を照合するために `verify-site-motion` の用途を示して発動を確認する。
- **アレンジ・ローカライズ**は素材差し替え工程。`localize-recreated-site` の発動を確認し、承認済みの再現版を起点にする。
- 「元と同じにして」「写真と色だけ変えて」「日本向けにして」など、上記の語がなくても文脈から再現や素材差し替えの意図を感じたら、該当するスキル名と用途を示してユーザーに確認する。

1. **再現版を作る。** 原版のページ、区画の順序、画面幅ごとの配置、演出、操作、導線を確認する。完全再現はユーザーがデザインを所有するか再現許可がある場合に行う。第三者サイトを参考にする場合は、画面構成と機能を参照し、外観と素材は独自に制作する。再現版をサイト別のフォルダに保存し、確認できる場所と検証結果を提示する。確認できなかった箇所は明記する。
2. **再現版の承認を待つ。** ユーザーの明示承認を受けた版をアレンジの基準に固定する。修正指示を受けた場合は再現版を更新し、その版を再提示する。
3. **承認済みの再現版をアレンジする。** 判断するのは、指定された画像・色・文言・イラストなどを何に差し替えるかだけ。ページ数、区画、順序、配置、画面幅ごとの表示、演出、操作、導線は固定する。再現版とは別に保存し、確認できる場所と、原版・再現版・アレンジ版のテキスト比較表を提示する。比較表の該当箇所には「未確認」「曖昧」「推測」を明記する。
4. **アレンジ版の承認を待つ。** ユーザーが提示した版を明示承認した時点で完成とする。修正指示を受けた場合はアレンジ版を更新し、その版を再提示する。

再現・アレンジは、各工程の実装・検証・保存をサブエージェントに委任することを基本とする。[サイト制作の委任手順](docs/agents/site-specialist.md#サブエージェントに委任するとき)に従い、親エージェントがスキルの発動確認と版の承認を受ける。サブエージェントにも同じスキル、検証項目、合否基準を適用する。ユーザーが直接実行を指定した場合やサブを利用できない場合は、担当エージェントが同じ手順と承認条件で直接実行する。

## Agent skills

Skills come from [mattpocock/skills](https://github.com/mattpocock/skills), installed into `.claude/skills/` with `npx skills add mattpocock/skills` and pinned in `skills-lock.json`. Do not edit them locally; update with `npx skills update`.

### Issue tracker

Issues and specs live as GitHub issues in this repo, via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context: `CONTEXT.md` at the repo root, ADRs in `docs/adr/`. Both are created lazily by `domain-modeling`. See `docs/agents/domain.md`.

While working on the template itself (`.template/` exists), the template's own glossary and ADRs live in `.template/CONTEXT.md` and `.template/docs/adr/` instead, so they are not copied into new projects (`.template/` is removed in a copy on its first session). Read and enforce them exactly as you would the root ones.

## Navigation (repo-local)

This repo may be driven by a non-engineer. Never assume the user knows which slash command to run.

- The `next-step` skill (`.claude/skills/next-step/`, repo-local, not from mattpocock/skills) diagnoses where the work currently stands and proposes exactly one command to run next.
- A `SessionStart` hook in `.claude/settings.json` loads `docs/agents/flow-map.md` into context at the start of every session.
- Before writing implementation code for a request that has not been through the flow, run `next-step` first. Skip it only if the user explicitly says to go straight to code.
- Session ceremonies: `s` reports where the last session left off (run it at the top of the first reply of every session, unprompted); `f` drives the repo to a state where the container can be destroyed safely and then declares, with evidence, whether it is safe to close. Both are repo-local skills, triggered by the bare letter or the slash command.
- Never schedule timed check-ins on yourself (`send_later`, `create_trigger`, `/loop`, `ScheduleWakeup` or similar), including the default "safety-net check-in" after opening a PR. Watch PRs only through event delivery (`subscribe_pr_activity`). The only exception is a check-in the user explicitly asks for in the moment.
- `docs/agents/handover.md` carries state across sessions: the container is ephemeral, so anything not written there is lost. Append a new entry at the top when work is shipped or a direction is agreed, run `.claude/hooks/handover-trim.sh`, and commit it immediately. `.claude/hooks/session-start.sh` owns the retention and read-window numbers; don't restate them elsewhere.

## Development flow

### Starting new work, or adding a feature to an existing codebase

`/grill-with-docs` -> `/conduct`

`/conduct` (repo-local, `.claude/skills/conduct/`) runs everything after the first conversation without asking the user anything except at the mid-point check and the final check: spec, design review, tickets, implementation, final review, fixes, and merge on GO. Each stage is handed to an assignee (tool + model) picked by the router (`.claude/router/route.sh`) from the role table (`.claude/router/roles.txt`). Swapping models means editing only that table. When Codex and Gemini are unavailable it continues in solo mode with Claude and records the other vendors' reviews as `deferred-review` issues for later.

The manual path still works: `/grill-with-docs` -> `/to-spec` (when a spec is warranted) -> `/to-tickets` -> `/implement`

`/grill-with-docs` is the single entry point, whether or not code exists yet. It drives both `/grilling` and
`/domain-modeling`, so the vocabulary and the decisions land in `CONTEXT.md` and `docs/adr/` instead of
evaporating with the session. Those files are created lazily, so there is nothing to write and nothing to skip
when a repo is still empty. `/grill-me` is installed but deliberately unused: it runs `/grilling` alone, so it
records nothing.

`/implement` drives `/tdd` at pre-agreed seams: red -> green, one behaviour at a time, tested through the public interface rather than implementation details, one vertical slice per loop. It closes with `/code-review` before committing.

### Before a large feature, when code is hard to test, or when structure has grown complex

`/improve-codebase-architecture` -> pick a candidate -> `/grill-with-docs` or `/codebase-design` -> `/to-spec` -> `/to-tickets` -> `/implement`

`/improve-codebase-architecture` is a survey: it explores the codebase and hands back candidates. It never rewrites code on its own. Only the candidate the user picks goes through the flow above.
