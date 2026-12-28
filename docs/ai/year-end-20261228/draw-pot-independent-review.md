# PR #284 現main分離候補 — 独立QM確認

確認日: 2026-12-28。実装者root Developerとは別のQM実行コンテキスト。QMは製品sourceを編集していない。同一モデル系列であり、人間の独立戦略レビュー・外部監査の代替ではない。

対象candidate: `bc52b855aed335e1468a5f4b4efffb17c1f373f1`

base: `43959429993f9d6cc7a1c6369b1b185a37852d55`

worktree: `/Users/koki/Documents/Codex/Worktrees/badugi-app/mgx-draw-pot-preparation-20261228`

関連: [PR #284](https://github.com/Koki-Minoda/badugi-app/pull/284)、[Issue #184](https://github.com/Koki-Minoda/badugi-app/issues/184)。新規正式モデル採用の依頼ではない。

## 差分確認

現mainから `src/rl/drawObservationSchema.js` と既存 `src/rl/__tests__/drawObservationSchema.test.js` の2ファイルだけ、+48/-3。元PR head `8d1470c5de55504e9fcdaf7ba93da43791ef8699` とcandidateのこの2ファイルは `git diff --exit-code` で完全同一。モデル資産・registry・controller・ゲームルール・timer/deadlineを変更していない。

`sumPot` は明示された有限 `state.pot` がある場合その値を総額として使用し、二重にstreet betsを足さない。null/undefinedは明示総額として扱わず、collected pot（metadata.potAmount、なければpots合計）+各player.bet/betThisRoundを使用する。初期forced betはpotsが空でもplayersに1+2があるため3になる。

正規engine-stateでは `settleCurrentBets` がplayers.betを0へ移しpotsへ加算し、`advanceAfterBet` がmetadata.potAmountを更新する。次のBETではcollected potと新street betsの合計になる。folded seatの既払いbetもpotに残るため合計対象で正しい。CALLは差額支払い、RAISEは既払いbetから目標額への差額、観測は実際に支払われた値を読む。

## 独立実行

1. 独立script `check_draw_pot.mjs` をcandidate sourceへ向けてNode実行。**35状態、151 assertions PASS**。結果 `draw-pot-independent-result.json`。
2. 実行経路はD01/D02/S01のengine実装を直接使用し、forced bets、raise、reraise、call、自動collection直前のactionStateと直後、patから次BETへの移行、collected pot上のpostdraw bet/callを確認。D01三席のCALL/FOLD/CHECKも実行しfolded contribution込み5chipを検査。
3. 独立oracleは「hand開始の全chip − 現在の全stack」で、sourceが使うmetadata/pots/betの合算を期待値として流用していない。payout前だけを比較した。payload potとvector[24]の正規化値、明示snapshot総額がある場合の二重加算防止、null総額のfallbackを各状態で検査。各actionで元state非変更も確認した。
4. metadataがないpots配列＋betThisRoundの形式を別途検査し27chipと一致。
5. 既存Vitestを独立実行: `node_modules/.bin/vitest run --project=tier1 src/rl/__tests__/drawObservationSchema.test.js src/games/draw/__tests__/DeuceToSevenTripleDrawController.test.js src/games/draw/__tests__/DeuceToSevenSingleDrawController.test.js --silent=passed-only`。**実在2ファイル、36 tests PASS**。SingleDrawController専用testパスは実在しないためそのfileを実行したとは数えない。S01の実engine経路は上記独立scriptで確認している。

## 実controllerと観測時点

controller sourceを静的確認。`getCpuActionAsync` はBET/DRAWともaction適用前のengineStateから `buildDrawObservationPayload` を作り、`runTracedOnnxInferenceWithDeadline` へ渡す。変更箇所はtimerやaction適用を前倒ししない。`getSnapshotPot` も非終局ではcollected + street betsという意味で一致する。

最初にcontrollerをplain Nodeで直接importしたprobeは、既存ONNX WASM loaderがpackage `a` を解決できず終了した。これはNode直import環境の失敗であり、candidate製品のcontroller failureと数えない。Vitestの正規環境で上記controller suite36件（schema込み）を完走した。独立scriptのengine-only経路はONNXを呼び出さない。

外部snapshotをsyncする経路では既存controllerのcollected metadata/potsの整合が前提。この変更は外部snapshotのhydrate処理を改修していないため、任意の不完全snapshotの復元まで認定しない。正式接続確認時にはengine-native stateと公開snapshotを分けて記録する。

## 判定と残Gate

この2ファイルの正規engine-state pot入力修正について、今回の独立確認でblocking code findingなし。これは採用・release承認ではない。

- build/lint/広範safetyはDeveloperの別証拠。今回QMの151assertions/36testsと重複計上しない。
- 同一candidateのremote CIは今回未実施。dev依存advisoryはbase共通で、別security候補 `e939701a` の結果を本candidateへ転記しない。結合する場合は新headが必要。
- 実ONNX inference/fallback/合法手/deadlineのend-to-end、実controller chip-EV、モデルstrength、学習/live schema適合、S01 no-limit対training fixed-limit不一致の評価は別Gate。
- 公開版操作、物理実機、merge、deployment、モデル正式採用は今回実施していない。
- 初期pot入力の誤りを正してもモデルの戦略精度が改善したとは断定しない。#184および#123/#295の認定未完は維持する。

rollback案: 採用後必要になった場合は、この独立commitをレビュー済みrevertにする。元PRと比較・検証証拠は保持する。まだ採用していないため現在の公開版にrollback操作は不要。
