# PR #430 現main分離候補 — 独立QM確認

確認日: 2026-12-28。実装者root Developerとは別のQM実行コンテキスト。QMは製品sourceを編集していない。同一モデル系列であり、独立した人の操作評価の代替ではない。

candidate: `69ab348dd6f7cf7d0cf5b94d72972f9506098ed5`

base: `43959429993f9d6cc7a1c6369b1b185a37852d55`

worktree: `/Users/koki/Documents/Codex/Worktrees/badugi-app/mgx-mtt-wait-preparation-20261228`

関連: [PR #430](https://github.com/Koki-Minoda/badugi-app/pull/430)、[Issue #433](https://github.com/Koki-Minoda/badugi-app/issues/433)、[#678](https://github.com/Koki-Minoda/badugi-app/issues/678)。

## 差分・timing・cleanup確認

現mainから4files+89/-3。timing helper、既存unit tests、計測scriptの3filesは元PR head `d5e2e55c18bc12f0ab5aa93b7c656954144f799c` と完全同一。App.jsxは現mainの上に元PRと同じ2箇所（importとsetTimeout delay式）だけを適用している。

独立scriptでcandidate Appの2箇所だけを逆変換した全文がbase Appと完全一致することを検査した。したがってsetTimeout callback、cleanup `clearTimeout(timer)`、既存effect dependencies（isTournamentを含む）、controller/actor/phase/hand/state同一性のguardは変更されていない。Board専用timerは既存380msの独立branchのまま。一般NPC timerはCash450ms、Tournament180msを選ぶ。

all-in NPCのDRAW fast pathはtimerより前に実行される。既存fast-path関数の全文をbaseと比較し完全同一であることを確認し、即時callback1回、Hero draw手動維持、BET all-inでdraw callbackしないことを独立実行した。

effect cleanupはまだ発火していないtimerをclearする既存処理。既に始まった非同期推論をclearTimeoutだけで取り消せるという主張はしない。推論後のcontroller/state/phase guardは既存のまま。今回の検査はactor選択や合法手を変更していないことの証拠であり、あらゆる競合が起きないことの証明ではない。

## 独立実行

- `node /tmp/enishi-yearend-20261228/qm/check_mtt_wait.mjs`: **16 assertions PASS**。結果 `mtt-wait-independent-result.json`。
- `node_modules/.bin/vitest run --project=tier1 src/ui/utils/__tests__/npcAutoActionTiming.test.js --silent=passed-only`: **1file 5tests PASS**。
- `node --check scripts/measure-mtt-start-latency.mjs` と `git diff --check`: PASS。
- source3filesの元PRとの `git diff --exit-code`: 差分0。Appは全文一致の逆変換検査で2箇所以外を確認。

QMはブラウザー計測を重複起動していない。root Developerが同headのlocal previewで実行する計測は別証拠として記録する。計測scriptの既定URLはpublicなので、この依頼の計測では明示 `MGX_APP_URL=http://localhost:4380/dev/game` 等の許可されたlocal URLを選び、出力URLを証拠に残す。QMはscriptの構文検査のみで、public URLへ操作していない。

## 判定・残Gate

現mainへのこの限定timing差分について、独立source/定数選択/fast-path確認でblocking findingなし。統合・release承認ではない。

- 待ち時間の変更は実行開始を早める。AI推論時間そのもの、モデルの強度、MTT全体の性能改善率はこの定数から算出しない。
- rootの単発local browser測定は、その時のcold/warm、乱数、actor順序、初回モデルロード等の条件を明示する。旧#430の450ms比較値を今回candidateの対照実測にしない。
- Cash/MTT mode切替後の長時間browser挙動、物理iPhoneの操作/readabilityと誤操作、元#417の再現・原因は未確認。#417解消と扱わない。
- 同一最終SHAのCI/securityは別Gate。base共通dev依存の別security候補結果を本headへ転記しない。組合せ時は新head検証が必要。
- 本番merge/deploy、設定変更、モデル採用は今回実施していない。必要時rollbackはこの独立commitのレビュー済みrevertで元450msへ戻し、計測・研究証拠は保持する。
