# PR #430 — 実main前提の最終local候補

2026-12-28、Developer（Codex）。既存[PR430](https://github.com/Koki-Minoda/badugi-app/pull/430) / [Issue433](https://github.com/Koki-Minoda/badugi-app/issues/433)を活用。Company L0・canonical AGENTS・CLAUDEを適用し、他worktreeのdirty差分/研究成果を変更していない。CLAUDEはmain439→db9153で変更なしを確認した。

## 凍結候補・参照先の区別

- **local最終head：`71f93c17c9d45d313fbd7fe952aa47ea2e1a51c0`**
- branch：元の`codex/mgx-mtt-start-latency-20261121`
- new worktree：`/Users/koki/Documents/Codex/Worktrees/badugi-app/mgx-pr430-final-main-20261228`
- 検証・比較基準の実main：**`db9153a95e150a6fccb86037a982032bd942e0fd`**
- parents：`a514eabbd414d40205c7733af7efa3cf89ce1723` / `db9153a95e150a6fccb86037a982032bd942e0fd`
- local buildのdist/release.jsonも**71f93c17…**一致。
- 検証終了時GitHub refs/heads/mainを別取得し、**db9153…**を確認。
- **remote PR430は取得時まだ旧d5e2e55c18bc12f0ab5aa93b7c656954144f799cのopen Draft**。local71fをremote反映済みと扱わない。

取得時刻はstarting-state.json / remote-pr-after-checks.json / final-state.jsonに保存。PRのbase metadataは旧45c7a366…だが、これを現mainと混同せずrefs/heads/mainを別取得した。公開版SHA/healthはroot/Executiveの監視範囲であり、この担当は確認・変更していない。

## 履歴を保全した更新

開始前に元branchのactive checkoutが存在しないことを再確認。専用worktreeを元d5e2で作り、**通常ff**で既存a514を取り込んだ。次に実main db9153を**通常no-ff merge**し、競合なしで凍結head71fを作成。rebase/forceなし。元d5e2、a514、実mainはすべて最終headの祖先。

専用worktreeは独立HEAD/indexを持ち、canonical object/ref storeを共有する。gitdir/commonDirの実値をcandidate-manifest.jsonへ保存。共通storeを完全な独立cloneだと称していない。既存a514 prep branchとdd9 prep branchは元SHAを保持、既存checkoutのtrackedファイルを変更していない。

元branchのlocal refはこの最終worktreeで71fへ進んだ。push/PRready/CI/mergeはroot担当のため、remote refは未更新。

## 厳密な差分

**実main db9153比で厳密に4files +89/-3だけ**。

1. src/ui/App.jsx：NPC timer importとdelay選択の4行diff。
2. src/ui/utils/npcAutoActionTiming.js：MTT180ms/selector追加、Cash450ms/Board380ms保持。
3. src/ui/utils/__tests__/npcAutoActionTiming.test.js：selectorテスト追加、全5cases。
4. scripts/measure-mtt-start-latency.mjs：既存測定script、default URLはlocalhost。

4blobはlocalhost default修正済みdd9c8522707c8515cf8715721a2f9bf3ec4773d8と完全一致。**全対象外tree pathsは実mainと完全一致**。held potの対象2filesも実mainと同blob、**pot/model差分0**。security/parser・mode hitbox安定化・強化E2Eは実main由来のまま。#502/Coach/研究/追加game/モデル採用/学習データ差分なし。

main-four-file.diff / candidate-manifest.jsonに全blobと祖先関係を記録。rootが全差分をレビューできる状態であり、既存のcomponent reviewをこの最終SHAの承認へ転記していない。

## 最終同SHAのlocal検証

Node **22.24.0**。own offline npm ciを使用し、manifest/lockは変更なし。全13stepのcommand・取得時刻・所要時間・exit・原log hashはprechecks.json。

| Check | 同SHA実結果 |
|---|---|
| Node runtime / own npm ci | exit0 |
| focused timer unit | **5/5 PASS** |
| full Tier1 | **396files、3017 PASS /既存1 SKIP**（計3018） |
| safety | **Known Bugs50 / one-hand54 / EV65 / RL66 PASS** |
| lint | **0 errors /既存3 warnings** |
| build / ONNX build assets | exit0、release commit71f一致 |
| dependency-security Node tests | **11/11 PASS** |
| OSV production lock audit | **54 packages /既知advisory0**（取得時） |
| OSV full lock audit | **402 packages /既知advisory0**（取得時） |
| measurement syntax / main→head diff check | exit0 |

local backend pytest/pip audit、browser matrix、remote CIは今回このSHAでは実行していない。backend treeは実main同一であるが、それを同SHA実行成功へ置き換えない。残CI/security全体はrootがworkflow原本で確認する。

## 効果・品質に関する限界

- この担当は測定scriptを起動せずsyntaxだけを確認。公開URL/production accountへ接続していない。
- 過去69abの単発firstHero720ms等は**過去headの証拠**。heroTurn測定は`turn===0 OR HAND_RESULT`の複合条件で、単独NPC delayや改善率ではない。71fの測定値として再利用しない。
- 同条件paired before/after分布、長時間MTT readability、切替in-flight race全排除は未確認。短いtimerが人間に読みやすい/実機が改善したと断定しない。
- helperはCash450ms模倣、selector自体はtest済み。App effectのMTT180ms境界を実行検証したという過大主張をしない。actor/controller/cleanup/effect dependenciesは不変。
- #417物理iPhone未解消・**実指操作0**を維持。Mac/WebKit自動操作や過去headのPASSを実機に転記しない。
- 新研究run・holdout消費・追加trainingなし。

## 引継ぎと残Gate

rootへの引継対象はこのlocal71fと既存元PR430。初回main db9153の配備/公開SHA/healthをroot/Executiveが確認した後にのみ次のmain統合へ進めるという順序を維持し、この担当から先行push/PRready/CI起動/main merge/本番操作をしていない。

必要な次段階は、root/QM/providerの最終head review、guarded push、元PR状態更新、同head required CI/全QA、既存branch protection、配備/公開SHA・healthの原本確認。既に委任された通常統合・自動本番配備について重複のCEO承認を要求しない一方、未完GateをPASSと記載しない。

戻す場合の逆差分はrollback-timer-only.diff（4filesだけ）で、実mainのparser/mode-selection修正を保持する。将来mainで戻す場合はその後の差分との競合と品質を確認する。このmergeは第1親a514・第2親db9153なので、merge-parentの意味を取り違えてsecurity修正まで戻さない。rollback自体は未実行。

## 成果物

- candidate-manifest.json / main-four-file.diff / rollback-timer-only.diff
- starting-state.json / remote-pr-after-checks.json / final-state.json
- prechecks.json / 各13step原log / local-build-release.json
- receipt.json（最終head、clean状態、全log/doc hash）

旧a514（c1前提）とdd9（準備head）の成果は別ディレクトリに保存済みであり、現mainの正本にしていない。新しい71fはlocalのみなので未push SHAをGitHubで参照可能と称していない。
