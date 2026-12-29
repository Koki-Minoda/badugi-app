# D44＋C2＋E4：50PR細分化・close判断資料

取得開始snapshot 2026-12-29T00:07:04.415931+00:00 / main `cf1b822ec985794ba0956112f27ca3a0518b8af1`。独立QM確認前の候補。source/GitHub変更0。

## 分類と継続研究

| 分類 | 件数 |
|---|---:|
| 1. 採用済み重複 | 2 |
| 2. 旧計画・後継済み・棄却実験 | 21 |
| 3. 再利用可能研究コード・製品未採用 | 23 |
| 4. 現在進行中研究で必要 | 0 |
| 5. 阻害により今回不採用 | 4 |

対象PR固有の提案差分/固定headが現在の研究runに必要という積極証拠は今回未取得のため0。調査した研究worktreeに別版shared codeは存在するが、D44 headのancestor/現code同blobは0。現研究自体は継続中であり不要/停止という結論ではない。確認範囲外の外部依存は未確認。code/branch/source/runを保持しPRキューだけ整理する条件付き候補。

CASH既存枠/四腕比較は既存担当が再開している。Lab680はblocked。今回、学習状態・計算枠・原始評価データを変更していない。closeはopen PRの整理だけで、研究終了/成果削除ではない。

## 保全

既存45head bundle2本をSHA256照合・再verify。C493/E4の5head追加bundleは25068bytes、SHA256 `6aede6e4ad045d0cc04a4d0205c16d3997cc4b9be47a9a388c944ab7d6a9e9be`。二つの隔離bareへ実復元し50head/tree・全snapshot file entry一致、fsck成功。元repo before/after初回assertは並行worktree作成中に不一致、隠さず記録。2回目read-only検証ではmain/refs/dirty hash一致。未commit/外部dataの全保全ではない。

## 個別判断

### #18 Document MGX-SEC-001 dependency triage
- 分類: 2 旧計画・後継済み・棄却実験。head `f1ea656d575c5c3168688f021d9746e2e0e310e0`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: 8月の依存監査は現security#681の代替でなく、履歴証拠。再採用不要。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連
- 再利用code候補: codeなし。旧plan/監査文書の来歴のみ保存
- 保存: `f1ea656d575c5c3168688f021d9746e2e0e310e0` / tree `9bbb9edc20ccb8ca04705b15bb32c5d66f06f5e1` / additional-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #266 Gate bounded Windows 10-Game training probes
- 分類: 5 阻害により今回不採用。head `578daa15cf6882ead917b13c184e60710f3cf227`。
- 必要な製品差分: 0。未達Gateを省略して製品へ取り込まない。
- 根拠/close理由: Windows probeの保存先/RAM/実PowerShell確認が不足 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: Windows probeの保存先/RAM/実PowerShell確認が不足 / 関連
- 再利用code候補: scripts/windows-10game-f04-preflight.ps1, src/rl/__tests__/test_ten_game_f04_preflight.py, src/rl/training/ten_game_f04_preflight.py
- 保存: `578daa15cf6882ead917b13c184e60710f3cf227` / tree `5c0757773a3f6d01048ae14ab067e22ee44900ec` / C493-E4-relative-to-current-main.bundle。詳細はpreservation-verification.json。
- 継続/解除: Windows現条件・保存先・資源予算を既存担当が実確認し、隔離テスト後に最小差分で再提案
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #281 Align board RL fixture replay with evaluation context
- 分類: 5 阻害により今回不採用。head `94f620690736818a8e5313b3887cbce963b9550a`。
- 必要な製品差分: 0。未達Gateを省略して製品へ取り込まない。
- 根拠/close理由: 固定flop replay候補が教師一致/fold recallで劣化。修正実験は別未push保全 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 固定flop replay候補が教師一致/fold recallで劣化。修正実験は別未push保全 / 関連
- 再利用code候補: src/rl/__tests__/test_board_fixture_replay.py, src/rl/training/train_board_dqn.py
- 保存: `94f620690736818a8e5313b3887cbce963b9550a` / tree `61777380ebbdf62a7785557dac376787a6082149` / C493-E4-relative-to-current-main.bundle。詳細はpreservation-verification.json。
- 継続/解除: 既存Board担当が別training seed・実controller/合法手/期限・相手別評価を事前設計。過去checkpointや評価行を無断再利用しない
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #283 Align isolated draw training observations with browser input
- 分類: 5 阻害により今回不採用。head `9c69707ac5fd2946431b98c88bb450ea8c97671d`。
- 必要な製品差分: 0。未達Gateを省略して製品へ取り込まない。
- 根拠/close理由: browser/Python 96slot意味不一致。実controller/EV/deadline評価とactive学習来歴未固定 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: browser/Python 96slot意味不一致。実controller/EV/deadline評価とactive学習来歴未固定 / 関連 #184, #283
- 再利用code候補: src/rl/__tests__/test_draw_browser_observation_contract.py, src/rl/env/draw_lowball_env.py, src/rl/training/evaluate_selfplay_draw.py, src/rl/training/train_draw_dqn.py
- 保存: `9c69707ac5fd2946431b98c88bb450ea8c97671d` / tree `dfbdda18f45ad581607618069dec358338f2cfc1` / C493-E4-relative-to-current-main.bundle。詳細はpreservation-verification.json。
- 継続/解除: 既存#184/#283担当がモデルごとのsource/hash/全slot契約とcontroller比較を固定し、独立QM後に別最小PR
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #284 Fix live draw pot input for uncollected street bets
- 分類: 5 阻害により今回不採用。head `467d7cb33440c3c16f9a9fc4fe5a69f41cde88d0`。
- 必要な製品差分: 0。未達Gateを省略して製品へ取り込まない。
- 根拠/close理由: live slot24=pot、参照Python slot24=draw履歴。active artifact provenance未固定、adoption Gate HOLD 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: live slot24=pot、参照Python slot24=draw履歴。active artifact provenance未固定、adoption Gate HOLD / 関連 #184, #283
- 再利用code候補: src/rl/__tests__/drawObservationSchema.test.js, src/rl/drawObservationSchema.js
- 保存: `467d7cb33440c3c16f9a9fc4fe5a69f41cde88d0` / tree `737d4828f68dfd64bde5a1ceb49fda84c10615de` / C493-E4-relative-to-current-main.bundle。詳細はpreservation-verification.json。
- 継続/解除: 既存#184担当がactive model metadataを固定し全slot/合法手/fallback/deadline比較の条件を整備。security部分は#681採用済なのでpot2fileだけ後続候補
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #331 Measure D03 Phase 0 controller throughput and compute budget
- 分類: 2 旧計画・後継済み・棄却実験。head `912ff79388e9587a0a5b8ffde3d15eeff97eb889`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: 旧controller throughput/費用外挿の測定手順だけ再利用可。現在資源見積を旧数値で固定しない。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510
- 再利用code候補: scripts/benchmark_badugi_phase0.py
- 保存: `912ff79388e9587a0a5b8ffde3d15eeff97eb889` / tree `f959d0f9b510a7b741e09f053089985d8f8295fe` / additional-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #341 Diagnose intermittent WebKit ONNX initialization failure
- 分類: 3 再利用可能研究コード・製品未採用。head `53f1e99c1fd141d12547d0897e5f40138cf41045`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: ORT初期化の診断workflowは原因を確定していない。実機#417の修正として採用しない。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連
- 再利用code候補: scripts/ci/diagnose-webkit-ort-init.mjs
- 保存: `53f1e99c1fd141d12547d0897e5f40138cf41045` / tree `72eb197ef56488af7db931404587543eb7a45a3c` / additional-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #344 Resume isolated Badugi Iron learning with sealed continuation gates
- 分類: 2 旧計画・後継済み・棄却実験。head `c5512cb93acb0e5140f359adbe92c948c4367b62`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: 旧Iron継続Gate/評価runnerは研究コードとして保全。凍結planの自動再実行はしない。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: src/rl/__tests__/test_badugi_iron_phase2_training_gate.py, src/rl/__tests__/test_run_frozen_badugi_eval.py, src/rl/evaluation/run_frozen_badugi_eval.py, src/rl/training/train_badugi_controller_v2_draft.py
- 保存: `c5512cb93acb0e5140f359adbe92c948c4367b62` / tree `23a2b2a5e23c2fbe12edf06d795af05deaaab719` / reused-pr508-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #346 D03 Iron: exact checkpoint handoff for next 100k isolated hands
- 分類: 2 旧計画・後継済み・棄却実験。head `5be0d6ceab941faebf013b2fa79844f1a3cec08e`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: 旧100k handoff/checkpoint連鎖は過去来歴。現学習再開承認の代替にならない。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: src/rl/__tests__/test_badugi_controller_v2_bootstrap.py, src/rl/__tests__/test_badugi_iron_phase2_training_gate.py, src/rl/__tests__/test_run_frozen_badugi_eval.py, src/rl/evaluation/run_frozen_badugi_eval.py, src/rl/training/export_badugi_controller_v2_candidate.py, src/rl/training/train_badugi_controller_v2_draft.py
- 保存: `5be0d6ceab941faebf013b2fa79844f1a3cec08e` / tree `4a5bfdec53d8a0a884cbf4cb09aca0d727708175` / reused-pr508-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #347 D03 Iron: freeze alternative RL curriculum from 100k checkpoint
- 分類: 2 旧計画・後継済み・棄却実験。head `476143ded45ce9b4249450ab2777c86eab0b5d48`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: 旧alternative curriculumは後続351/358/359で更新。現採用planとして統合しない。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: src/rl/__tests__/test_badugi_iron_phase2_training_gate.py, src/rl/training/train_badugi_controller_v2_draft.py
- 保存: `476143ded45ce9b4249450ab2777c86eab0b5d48` / tree `c80cc35f1c68e599cce4b85ebe5b3ecc27827302` / reused-pr508-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #351 D03 Iron: freeze next balanced 20k training continuation
- 分類: 2 旧計画・後継済み・棄却実験。head `cd5e9042dca310f9a9e3024370540a7dbe6a9163`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: run25 collisionを含む旧継続plan。seedを再利用せず履歴保存。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: codeなし。旧plan/監査文書の来歴のみ保存
- 保存: `cd5e9042dca310f9a9e3024370540a7dbe6a9163` / tree `aefaa8100d42a03a1113ade1ab38a196b8eb251d` / reused-pr508-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #358 D03 Iron: freeze next isolated cycle from checkpoint27
- 分類: 2 旧計画・後継済み・棄却実験。head `e2d4039bd104507f3c615add1565aca5cab5a75a`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: checkpoint27開始planは359のcheckpoint31継続planが後継。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: codeなし。旧plan/監査文書の来歴のみ保存
- 保存: `e2d4039bd104507f3c615add1565aca5cab5a75a` / tree `590f53ed1c8e9b1f9e0bb1fa994289279e15aeb9` / reused-pr508-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #359 Freeze next isolated Badugi Iron 20k cycle from checkpoint31
- 分類: 2 旧計画・後継済み・棄却実験。head `5b3c6edf4407988134520d4604e3b5c6b5d735ec`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: 旧継続の劣化により同curriculum停止、checkpoint31維持の結論を保全。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: codeなし。旧plan/監査文書の来歴のみ保存
- 保存: `5b3c6edf4407988134520d4604e3b5c6b5d735ec` / tree `b91e53a9f8ddc15e3314db6e57c8ca39bc78e10d` / reused-pr508-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #360 D03 Iron: isolate no-anchor 5k cause experiment
- 分類: 2 旧計画・後継済み・棄却実験。head `7c281b4750e6929264cfc9ed476ca39afb9e1715`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: no-anchor原因実験は旧既知相手局所診断。実戦採用条件なし。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: codeなし。旧plan/監査文書の来歴のみ保存
- 保存: `7c281b4750e6929264cfc9ed476ca39afb9e1715` / tree `5bf194884aad8a5a5bf9c34daab617654efd5d24` / reused-pr508-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #361 D03 Iron: add unseen-opponent controller evaluation suite
- 分類: 2 旧計画・後継済み・棄却実験。head `a22722dc79d59717750da1e65e8f242d72602c35`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: unknown-v1は後続でrejected holdoutとして閉鎖。再開・独立finalとして再利用しない。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: src/rl/__tests__/test_run_frozen_badugi_eval.py, src/rl/__tests__/test_sequential_gate.py, src/rl/__tests__/test_unknown_badugi_opponents.py, src/rl/evaluation/run_frozen_badugi_eval.py, src/rl/evaluation/sequential_gate.py, src/rl/training/unknown_badugi_opponents.py, src/rl/training/validate_badugi_controller_v2_draft.py
- 保存: `a22722dc79d59717750da1e65e8f242d72602c35` / tree `a0d3e0298f52d1875a551bc956eb16d44df17459` / reused-pr508-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #386 D03 Iron: freeze constrained continuation rate
- 分類: 2 旧計画・後継済み・棄却実験。head `14a6eb7df56110b1f95f55a90b232e67ba914769`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: 低LR比較はcash劣化によりcheckpoint31維持。旧constrained planを現在へ適用しない。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: src/rl/__tests__/test_badugi_iron_phase2_training_gate.py, src/rl/training/train_badugi_controller_v2_draft.py
- 保存: `14a6eb7df56110b1f95f55a90b232e67ba914769` / tree `feb3687e02342e50da8bc687690e3ba79530fa45` / reused-pr508-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #387 D03 Iron: freeze low-rate Pro-anchor diagnostic
- 分類: 2 旧計画・後継済み・棄却実験。head `94420bc4210114ecd98d389a4c64f87d20ddf2fa`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: 旧Pro-anchor低LR原因実験。現在の四腕比較へ無断混入しない。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: codeなし。旧plan/監査文書の来歴のみ保存
- 保存: `94420bc4210114ecd98d389a4c64f87d20ddf2fa` / tree `efb72788ba0b90d30ee2a7d6773c27008b4ed8b2` / reused-pr508-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #390 Draft: normalize occupied-seat Badugi observations for Iron candidates
- 分類: 3 再利用可能研究コード・製品未採用。head `ede13dd375d2e0b18a126656d3e8f414df07f7d7`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: occupied-seat観測v3 prototypeの契約/回帰だけ再利用候補。学習/推論へ未接続。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: src/rl/__tests__/badugiControllerOccupiedSeatObservationV3Draft.test.js, src/rl/badugiControllerOccupiedSeatObservationV3Draft.js
- 保存: `ede13dd375d2e0b18a126656d3e8f414df07f7d7` / tree `fd75759e9a578b1139df726273afadcf296c0dae` / reused-pr508-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #391 D03: isolate K-high pat first-street raise diagnosis
- 分類: 2 旧計画・後継済み・棄却実験。head `e60903ed802ba4852544f50aaabde1e25d3ac829`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: K-high初手raise局所診断で負cellあり。全局面の正解ルールに昇格しない。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: src/rl/__tests__/test_badugi_controller_v2_bootstrap.py, src/rl/training/validate_badugi_controller_v2_draft.py
- 保存: `e60903ed802ba4852544f50aaabde1e25d3ac829` / tree `d030aeaa3ba135151400fb6125165d3236bd5ade` / reused-pr508-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #392 D03: isolate nine-low first-street value raise diagnosis
- 分類: 2 旧計画・後継済み・棄却実験。head `9217041d6187fe31054e43d4e0694d8829a75e14`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: nine-low診断の旧相手は手札無視・foldなし。結論を現在AI戦略へ採用しない。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: src/rl/__tests__/test_badugi_controller_v2_bootstrap.py, src/rl/training/validate_badugi_controller_v2_draft.py
- 保存: `9217041d6187fe31054e43d4e0694d8829a75e14` / tree `b6400531c54448a0e8f6a3c6300ae189bd2dd9c1` / reused-pr508-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #394 Draft: add hand-aware known-development Badugi opponents
- 分類: 3 再利用可能研究コード・製品未採用。head `c740d6e2942b3e94d2741cf3fdb6049733a5f32e`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: hand-aware既知開発相手のコードは再利用候補。独立評価相手と混同しない。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: src/rl/__tests__/test_hand_aware_known_badugi_opponents_draft.py, src/rl/training/hand_aware_known_badugi_opponents_draft.py
- 保存: `c740d6e2942b3e94d2741cf3fdb6049733a5f32e` / tree `664c0ee6630c505ab08e1b7632cfd871ed17a32f` / reused-pr508-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #395 Draft: add actor-visible Badugi range belief prototype
- 分類: 3 再利用可能研究コード・製品未採用。head `1ac951789c9b8c5ed8ef3172db83ee747928eaf7`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: uncalibrated actor-visible belief prototypeを保存。製品採用は校正と独立評価後。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: scripts/badugi-controller-belief-v3-bridge.mjs, src/rl/__tests__/badugiControllerBeliefInteractiveV3Draft.test.js, src/rl/__tests__/test_badugi_public_range_belief_draft.py, src/rl/__tests__/test_badugi_public_range_calibration_draft.py, src/rl/__tests__/test_badugi_public_style_draft.py, src/rl/__tests__/test_badugi_public_style_weight_fit_draft.py, src/rl/badugiControllerBeliefInteractiveV3Draft.js, src/rl/training/badugi_public_range_belief_draft.py, src/rl/training/badugi_public_range_calibration_draft.py, src/rl/training/badugi_public_style_draft.py, src/rl/training/badugi_public_style_weight_fit_draft.py
- 保存: `1ac951789c9b8c5ed8ef3172db83ee747928eaf7` / tree `6e0df5d0a07e558d34be5c79bc894c248f2690be` / reused-pr508-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #397 D03 candidate conditional action likelihood (development only)
- 分類: 3 再利用可能研究コード・製品未採用。head `ac0985cbe88d7a30f94a8bedac67f4a554b8daae`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: 条件付き行動尤度の開発実装を保存。自然対戦強度は未証明。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: src/rl/__tests__/badugiControllerBeliefInteractiveV3Draft.test.js, src/rl/__tests__/test_badugi_conditional_action_model_draft.py, src/rl/badugiControllerBeliefInteractiveV3Draft.js, src/rl/training/badugi_conditional_action_model_draft.py, src/rl/training/badugi_public_range_belief_draft.py
- 保存: `ac0985cbe88d7a30f94a8bedac67f4a554b8daae` / tree `197e1c15e40f13baa88155e17e5975449aa7f87b` / reused-pr508-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #398 D03 candidate public-history profiled action likelihood
- 分類: 3 再利用可能研究コード・製品未採用。head `f545cd182b8bfce177a026ae7ecab85e50443369`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: profiled action likelihoodとdirect range/blendを399のEV診断と分離して再利用。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: src/rl/__tests__/test_badugi_direct_range_features_draft.py, src/rl/__tests__/test_badugi_profiled_action_model_draft.py, src/rl/__tests__/test_badugi_range_blend_draft.py, src/rl/training/badugi_direct_range_features_draft.py, src/rl/training/badugi_profiled_action_model_draft.py, src/rl/training/badugi_public_range_belief_draft.py, src/rl/training/badugi_range_blend_draft.py
- 保存: `f545cd182b8bfce177a026ae7ecab85e50443369` / tree `c5387c44d63418656aea1628b8723246e3611dbc` / reused-pr508-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #399 D03 Iron: isolated paired legal-action EV diagnostics
- 分類: 3 再利用可能研究コード・製品未採用。head `349075ae3e1b5e0ec65687e6a3daf46c8d08b49d`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: paired legal-action EV診断は再利用可。自然session/未知相手強度の代替ではない。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: src/rl/__tests__/test_badugi_action_ev_draft.py, src/rl/evaluation/badugi_action_ev_draft.py
- 保存: `349075ae3e1b5e0ec65687e6a3daf46c8d08b49d` / tree `012a383ce0f9dcdf2bd7a133287473ba885959db` / reused-pr508-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #401 Isolate hand-aware opponent curriculum for Iron training
- 分類: 2 旧計画・後継済み・棄却実験。head `e724cce97b85194e867f7f3057ae41ea8a3abbcd`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: 旧hand-aware curriculum計画。現CASH再開planへ無断統合しない。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: src/rl/__tests__/test_badugi_iron_phase2_training_gate.py, src/rl/training/train_badugi_controller_v2_draft.py, src/rl/training/validate_badugi_controller_v2_draft.py
- 保存: `e724cce97b85194e867f7f3057ae41ea8a3abbcd` / tree `f0f08f98c6b83f6f71897c782e92ca6bf981d4bb` / reused-pr508-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #403 Candidate DRAW context and isolated PAT-response opponents
- 分類: 3 再利用可能研究コード・製品未採用。head `2aa9e28d64e60c3b4cc7efda26ab4cc347155576`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: DRAW context/PAT responseの合成相手コードを保存。公開モデルは変更しない。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: src/rl/__tests__/badugiControllerBeliefInteractiveV3Draft.test.js, src/rl/__tests__/test_badugi_pat_signal_opponents_draft.py, src/rl/badugiControllerBeliefInteractiveV3Draft.js, src/rl/training/badugi_pat_signal_opponents_draft.py
- 保存: `2aa9e28d64e60c3b4cc7efda26ab4cc347155576` / tree `bd668d7926f6c5e76d7f539ac9df45794cc3add7` / reused-pr508-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #406 Record public PAT response history for Iron diagnosis
- 分類: 3 再利用可能研究コード・製品未採用。head `f343ecc3df11efa2999a6766ef9b9df5397309ec`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: public PAT response履歴の記録器を保存。戦略改善の認定なし。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: scripts/badugi-controller-belief-v3-bridge.mjs, src/rl/__tests__/badugiControllerBeliefInteractiveV3Draft.test.js, src/rl/__tests__/test_badugi_public_pat_response_draft.py, src/rl/badugiControllerBeliefInteractiveV3Draft.js, src/rl/training/badugi_public_pat_response_draft.py
- 保存: `f343ecc3df11efa2999a6766ef9b9df5397309ec` / tree `35884bd48204a06b4299dd3712eee49ad10b2837` / additional-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #412 D03: add proactive decision leak discovery audit
- 分類: 3 再利用可能研究コード・製品未採用。head `2cb3bea0114f5f5ae2f7c7f9d5203930607b1208`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: leak discovery監査器を保存。自然対戦/独立finalとは分ける。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: scripts/audit-badugi-decision-leaks-draft.py, src/rl/__tests__/test_badugi_decision_leak_discovery_draft.py, src/rl/training/badugi_decision_leak_discovery_draft.py
- 保存: `2cb3bea0114f5f5ae2f7c7f9d5203930607b1208` / tree `3671690ebef2050a0e00ee322cbd1c8f6c6e0055` / additional-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #413 D03: compare fold policies across all post-draw streets
- 分類: 2 旧計画・後継済み・棄却実験。head `b6f01cbdaac5c4a1697bd3adc1f1a4beb7676444`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: post-draw fold局所比較は自然session未認定。局所勝者を製品方策にしない。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: scripts/analyze-badugi-street-fold-draft.py, scripts/evaluate-badugi-street-fold-draft.py, src/rl/__tests__/test_badugi_street_fold_analysis_draft.py, src/rl/__tests__/test_badugi_street_fold_eligibility_draft.py, src/rl/training/badugi_street_fold_analysis_draft.py, src/rl/training/badugi_street_fold_eligibility_draft.py
- 保存: `b6f01cbdaac5c4a1697bd3adc1f1a4beb7676444` / tree `33f221630aeee676489e8777be161b7c123200f2` / additional-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #456 Bound browser diagnostics and measure repeated mobile switching
- 分類: 1 採用済み重複。head `288d3baa1ef36a00a3fa4a1217ad06ed7a137e9f`。
- 必要な製品差分: 0。採用済みの差分を再統合しない。
- 根拠/close理由: 制御4fileが#509経由でcurrent mainと同blob。残18fileは診断研究の記録/runnerであり本番freeze解消証拠ではない。研究保全後PRをcloseできる。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: src/ai/__tests__/cpuDecisionTraceRetention.test.js, src/ai/qa/cpuDecisionTraceCore.js, src/ui/utils/__tests__/boundedDiagnosticBuffer.test.js, src/ui/utils/boundedDiagnosticBuffer.js
- 研究依存: 制御4fileが#509経由でcurrent mainと同blob。残18fileは診断研究の記録/runnerであり本番freeze解消証拠ではない。研究保全後PRをcloseできる。 / 関連 #417, #509
- 再利用code候補: playwright.mobile-performance.config.js, scripts/qa/create-physical-safari-session.mjs, scripts/qa/measure-physical-iphone.mjs, scripts/qa/summarize-mobile-performance.mjs, src/ai/__tests__/cpuDecisionTraceRetention.test.js, src/ai/qa/cpuDecisionTraceCore.js, src/ui/utils/__tests__/boundedDiagnosticBuffer.test.js, src/ui/utils/boundedDiagnosticBuffer.js
- 保存: `288d3baa1ef36a00a3fa4a1217ad06ed7a137e9f` / tree `e748ffff64f7b6b618b573323adfcf8ffda80537` / additional-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #460 D03 Iron: candidate first-draw count guard
- 分類: 3 再利用可能研究コード・製品未採用。head `e334f28aec72060eb8ebd52f94ce3cd703c45c6e`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: first-draw count guardは研究候補ルール。自然戦評価なしで採用しない。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: src/rl/__tests__/test_badugi_first_draw_count_policy_draft.py, src/rl/training/badugi_first_draw_count_policy_draft.py
- 保存: `e334f28aec72060eb8ebd52f94ce3cd703c45c6e` / tree `939377d1ba4651869b3e154483be6799c848110f` / additional-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #475 Screen actor hand seeds for rare Badugi predraw ranges
- 分類: 3 再利用可能研究コード・製品未採用。head `f876595b6e9c78670ea4ab1bf30830495d258e2e`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: rare actor-hand seed screenは用途・来歴を固定してのみ再利用。既存seedを再予約しない。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: src/rl/__tests__/badugiPredrawSeedScreenDraft.test.js, src/rl/training/screen_badugi_predraw_range_seeds.mjs
- 保存: `f876595b6e9c78670ea4ab1bf30830495d258e2e` / tree `a19efe3da0954b747444deed30643d9ba5f48ba6` / reused-pr508-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #477 Draft: split rare five-low Badugi opponent range
- 分類: 3 再利用可能研究コード・製品未採用。head `af058a525e8e87f63266346cc5a51f6d4ffef4c3`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: rare five-low range prototypeは校正未完。selected Pro final DRAW異常は#478へ参照。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: scripts/badugi-five-low-initial-screen-draft.mjs, scripts/badugi-four-card-range-screen-draft.mjs, src/rl/__tests__/badugiFiveLowInitialScreenDraft.test.js, src/rl/__tests__/badugiFourCardRangeScreenDraft.test.js, src/rl/__tests__/test_badugi_conditional_action_model_draft.py, src/rl/__tests__/test_badugi_public_range_belief_draft.py, src/rl/badugiFiveLowInitialScreenDraft.js, src/rl/badugiFourCardRangeScreenDraft.js, src/rl/training/badugi_conditional_action_model_draft.py, src/rl/training/badugi_public_range_belief_draft.py
- 保存: `af058a525e8e87f63266346cc5a51f6d4ffef4c3` / tree `d1d57219313875c99b621c90d76c310c0c1aa9a8` / reused-pr508-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #480 [Draft] D03 M2 opening-hand stratification contract
- 分類: 3 再利用可能研究コード・製品未採用。head `6e3f249f5c70037378f86e2c403bfac11855b68a`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: M2 stratification契約は再利用設計候補。bridge/来歴なしの採集再開に使わない。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: src/rl/__tests__/test_entry_m2_sampling_contract.py, src/rl/training/entry_m2_sampling_contract.py
- 保存: `6e3f249f5c70037378f86e2c403bfac11855b68a` / tree `599e884c5e027acf66e267a870b3d1f4daa81ef2` / additional-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #481 D03: exact one-draw distributions for all starting-hand keeps
- 分類: 3 再利用可能研究コード・製品未採用。head `0434de04a9b655a7fdb7f9da2ad94a3cf429e9ab`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: 厳密一draw分布のalgorithm/sourceを保存。全streetEV/強度の証明ではない。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: scripts/rl/badugi_draw1_exact/audit.py, scripts/rl/badugi_draw1_exact/audit_full.py, scripts/rl/badugi_draw1_exact/exact_draw1.cpp, scripts/rl/badugi_draw1_exact/map_catalog.py, scripts/rl/badugi_draw1_exact/prepare.py, scripts/rl/badugi_draw1_exact/run_full.py, scripts/rl/badugi_draw1_exact/test_exact_draw1.py
- 保存: `0434de04a9b655a7fdb7f9da2ad94a3cf429e9ab` / tree `845bc2ae7bebf9e0a725a4ff43cb606ea3087e04` / additional-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #482 [MGX D03] Add isolated M2 real-controller entry collector
- 分類: 3 再利用可能研究コード・製品未採用。head `97b1ad02fb10eac81f9bdf87a57d599b2f40ceee`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: M2実controller entry collectorは再利用候補。旧予約衝突と来歴未完を引き継ぐ。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: scripts/badugi-entry-m2-bridge-draft.mjs, scripts/badugi-entry-m2-screen-draft.mjs, src/rl/__tests__/test_entry_m2_bridge_draft.py, src/rl/__tests__/test_entry_m2_collector_draft.py, src/rl/__tests__/test_entry_m2_sampling_contract.py, src/rl/__tests__/test_entry_m2_seed_inventory.py, src/rl/training/audit_badugi_entry_m2_unmatched.py, src/rl/training/collect_badugi_entry_m2_draft.py, src/rl/training/entry_m2_sampling_contract.py, src/rl/training/finalize_badugi_entry_m2_plan.py, src/rl/training/inventory_badugi_entry_m2_prior_seeds.py, src/rl/training/prepare_badugi_entry_m2_screen.py
- 保存: `97b1ad02fb10eac81f9bdf87a57d599b2f40ceee` / tree `95aad167e363f9a054d9e2ef71fec095fd4aa098` / reused-pr508-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #484 D03: freeze actor-visible three-draw policy study design
- 分類: 3 再利用可能研究コード・製品未採用。head `17f337c1c9206758ad96c0233deaa4619483c896`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: actor-visible三draw事前設計は保存。pilot未実施を完了扱いしない。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: codeなし。旧plan/監査文書の来歴のみ保存
- 保存: `17f337c1c9206758ad96c0233deaa4619483c896` / tree `4363b0378fc15434a18dfc96b64400ebf35ffe73` / additional-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #485 [MGX D03] Classify M2 seed collisions by source format
- 分類: 3 再利用可能研究コード・製品未採用。head `16b83081f4724e1c30e5f5ad71c6cb1f0123bbe4`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: source-format別衝突auditコードを保存。旧予約は無効のまま。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: src/rl/__tests__/test_entry_m2_unmatched_source_audit.py, src/rl/training/audit_badugi_entry_m2_unmatched.py
- 保存: `16b83081f4724e1c30e5f5ad71c6cb1f0123bbe4` / tree `4873f712e37539acd5626fe6131b36aac7dcc141` / reused-pr508-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #486 Audit recorded Badugi hand-trace deck seeds
- 分類: 3 再利用可能研究コード・製品未採用。head `66fe16564bcd3e7a9edb54092234ca36aa01cc87`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: recorded hand-trace deck seed監査器を保存。sample監査を全row保証としない。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: src/rl/__tests__/test_entry_m2_unmatched_source_audit.py, src/rl/training/audit_badugi_entry_m2_unmatched.py
- 保存: `66fe16564bcd3e7a9edb54092234ca36aa01cc87` / tree `f54fc39b25000f77e93d981f3106d557e2df7754` / reused-pr508-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #487 Index recorded Badugi hand-trace deck seeds
- 分類: 3 再利用可能研究コード・製品未採用。head `8eeda5ef253846946f941418869f490f8179eee6`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: source-aware handtrace indexのcodeを保存。用途分離/新規利用は別Gate。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: src/rl/__tests__/test_entry_m2_handtrace_index.py, src/rl/training/build_badugi_entry_m2_handtrace_index.py
- 保存: `8eeda5ef253846946f941418869f490f8179eee6` / tree `ebb44f7e22a8ca00c53f196c06e20bd5f01522fc` / reused-pr508-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #488 Index source-aware Badugi experiment deck exclusions
- 分類: 3 再利用可能研究コード・製品未採用。head `67e725fb16bfafb8cf9f356a9b639a3df43957d5`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: experiment exclusion indexのcodeを保存。旧予約unionの衝突を無視しない。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: src/rl/__tests__/test_entry_m2_experiment_index.py, src/rl/training/build_badugi_entry_m2_experiment_index.py
- 保存: `67e725fb16bfafb8cf9f356a9b639a3df43957d5` / tree `c153b895febf2fc11cbb8e2d557fa6f33addf7e6` / reused-pr508-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #489 Audit residual M2 experiment and schedule seeds
- 分類: 3 再利用可能研究コード・製品未採用。head `1cc74989ccffb7a8323459888c6bb13727a250d1`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: 残experiment/schedule indexを保存。未解決root来歴の解除後に再利用。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: src/rl/__tests__/test_entry_m2_last_source_index.py, src/rl/training/build_badugi_entry_m2_last_source_index.py
- 保存: `1cc74989ccffb7a8323459888c6bb13727a250d1` / tree `7d25aeeb8f424d66883cf9ae0dd58f8d769e6611` / reused-pr508-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #490 Summarize Badugi M2 opportunity deficits after safety collection
- 分類: 2 旧計画・後継済み・棄却実験。head `a2f8e0439a2e6da96128cd9d2b8082fe1b4ed2db`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: 旧collection機会不足の集計は歴史的結論。zero rowsをAI強度と解釈しない。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: src/rl/__tests__/test_summarize_badugi_entry_m2_gaps.py, src/rl/training/collect_badugi_entry_m2_draft.py, src/rl/training/summarize_badugi_entry_m2_gaps.py
- 保存: `a2f8e0439a2e6da96128cd9d2b8082fe1b4ed2db` / tree `57cba10f7ac34600657e01e092ab123b432f3319` / reused-pr508-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #492 [MGX D03] Expand residual M2 root seeds across recorded hands
- 分類: 3 再利用可能研究コード・製品未採用。head `6dab89665d04b35b35c81993aad3d40b8571be36`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: 旧root-seed展開器を保存。未解決sourceが残るため新規予約の許可ではない。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: src/rl/__tests__/test_entry_m2_root50_expansion.py, src/rl/training/build_badugi_entry_m2_root50_expansion.py
- 保存: `6dab89665d04b35b35c81993aad3d40b8571be36` / tree `9a19dfb44be11f60e0e71ef3c7fffd76165dc4a5` / reused-pr508-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #493 test: keep hand-review result open during save E2E
- 分類: 1 採用済み重複。head `fd589275ffdb9ad26b206c8a4696c603b112dc0d`。
- 必要な製品差分: 0。採用済みの差分を再統合しない。
- 根拠/close理由: 唯一の差分fileがcurrent mainと同blob。再統合は重複。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: tests/e2e/hand-review.spec.ts
- 研究依存: 唯一の差分fileがcurrent mainと同blob。再統合は重複。 / 関連
- 再利用code候補: codeなし。旧plan/監査文書の来歴のみ保存
- 保存: `fd589275ffdb9ad26b206c8a4696c603b112dc0d` / tree `5d1a56a9a5bc43a5f52cbfab78f0b90bc86ac8b8` / C493-E4-relative-to-current-main.bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #494 [Draft] Run main-base CI for Badugi M2 opportunity collection and seed audits
- 分類: 2 旧計画・後継済み・棄却実験。head `5c6718a188d3cbeee86877438a17372f7c50b8eb`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: main-base CI carrierは累積の75file。個別研究差分を508保存headから参照し一括製品統合しない。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: scripts/badugi-controller-belief-v3-bridge.mjs, scripts/badugi-entry-m2-bridge-draft.mjs, scripts/badugi-entry-m2-screen-draft.mjs, scripts/badugi-five-low-initial-screen-draft.mjs, scripts/badugi-four-card-range-screen-draft.mjs, src/rl/__tests__/badugiControllerBeliefInteractiveV3Draft.test.js, src/rl/__tests__/badugiControllerOccupiedSeatObservationV3Draft.test.js, src/rl/__tests__/badugiFiveLowInitialScreenDraft.test.js, src/rl/__tests__/badugiFourCardRangeScreenDraft.test.js, src/rl/__tests__/badugiPredrawSeedScreenDraft.test.js, src/rl/__tests__/test_badugi_action_ev_draft.py, src/rl/__tests__/test_badugi_conditional_action_model_draft.py, src/rl/__tests__/test_badugi_controller_v2_bootstrap.py, src/rl/__tests__/test_badugi_direct_range_features_draft.py, src/rl/__tests__/test_badugi_iron_phase2_training_gate.py, src/rl/__tests__/test_badugi_pat_signal_opponents_draft.py, src/rl/__tests__/test_badugi_profiled_action_model_draft.py, src/rl/__tests__/test_badugi_public_range_belief_draft.py, src/rl/__tests__/test_badugi_public_range_calibration_draft.py, src/rl/__tests__/test_badugi_public_style_draft.py, src/rl/__tests__/test_badugi_public_style_weight_fit_draft.py, src/rl/__tests__/test_badugi_range_blend_draft.py, src/rl/__tests__/test_entry_m2_bridge_draft.py, src/rl/__tests__/test_entry_m2_collector_draft.py, src/rl/__tests__/test_entry_m2_experiment_index.py, src/rl/__tests__/test_entry_m2_handtrace_index.py, src/rl/__tests__/test_entry_m2_last_source_index.py, src/rl/__tests__/test_entry_m2_root50_expansion.py, src/rl/__tests__/test_entry_m2_sampling_contract.py, src/rl/__tests__/test_entry_m2_seed_inventory.py, src/rl/__tests__/test_entry_m2_unmatched_source_audit.py, src/rl/__tests__/test_hand_aware_known_badugi_opponents_draft.py, src/rl/__tests__/test_run_frozen_badugi_eval.py, src/rl/__tests__/test_sequential_gate.py, src/rl/__tests__/test_summarize_badugi_entry_m2_gaps.py, src/rl/__tests__/test_unknown_badugi_opponents.py, src/rl/badugiControllerBeliefInteractiveV3Draft.js, src/rl/badugiControllerOccupiedSeatObservationV3Draft.js, src/rl/badugiFiveLowInitialScreenDraft.js, src/rl/badugiFourCardRangeScreenDraft.js, src/rl/evaluation/badugi_action_ev_draft.py, src/rl/evaluation/run_frozen_badugi_eval.py, src/rl/evaluation/sequential_gate.py, src/rl/training/audit_badugi_entry_m2_unmatched.py, src/rl/training/badugi_conditional_action_model_draft.py, src/rl/training/badugi_direct_range_features_draft.py, src/rl/training/badugi_pat_signal_opponents_draft.py, src/rl/training/badugi_profiled_action_model_draft.py, src/rl/training/badugi_public_range_belief_draft.py, src/rl/training/badugi_public_range_calibration_draft.py, src/rl/training/badugi_public_style_draft.py, src/rl/training/badugi_public_style_weight_fit_draft.py, src/rl/training/badugi_range_blend_draft.py, src/rl/training/build_badugi_entry_m2_experiment_index.py, src/rl/training/build_badugi_entry_m2_handtrace_index.py, src/rl/training/build_badugi_entry_m2_last_source_index.py, src/rl/training/build_badugi_entry_m2_root50_expansion.py, src/rl/training/collect_badugi_entry_m2_draft.py, src/rl/training/entry_m2_sampling_contract.py, src/rl/training/export_badugi_controller_v2_candidate.py, src/rl/training/finalize_badugi_entry_m2_plan.py, src/rl/training/hand_aware_known_badugi_opponents_draft.py, src/rl/training/inventory_badugi_entry_m2_prior_seeds.py, src/rl/training/prepare_badugi_entry_m2_screen.py, src/rl/training/screen_badugi_predraw_range_seeds.mjs, src/rl/training/summarize_badugi_entry_m2_gaps.py, src/rl/training/train_badugi_controller_v2_draft.py, src/rl/training/unknown_badugi_opponents.py, src/rl/training/validate_badugi_controller_v2_draft.py
- 保存: `5c6718a188d3cbeee86877438a17372f7c50b8eb` / tree `209cced76b9f62305b94f7be1103f72d024607e1` / reused-pr508-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #495 [Draft] Record attempts and later predraw decisions for Badugi M2 pilot
- 分類: 2 旧計画・後継済み・棄却実験。head `cce8f7ed7eba36bc9132b5b421efa37ab1c8c22b`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: 旧62condition pilot plan/attempt instrumentationを保存。496同headで重複。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: scripts/badugi-entry-m2-priority-screen.mjs, src/rl/__tests__/test_entry_m2_priority_reconcile.py, src/rl/__tests__/test_entry_m2_priority_recount.py, src/rl/__tests__/test_entry_m2_priority_reservation.py, src/rl/__tests__/test_entry_m2_priority_runner.py, src/rl/__tests__/test_entry_m2_priority_screen_design.py, src/rl/__tests__/test_entry_m2_priority_screen_runner.py, src/rl/__tests__/test_summarize_badugi_entry_m2_priority_attempts.py, src/rl/training/audit_badugi_entry_m2_priority_reservation.py, src/rl/training/collect_badugi_entry_m2_draft.py, src/rl/training/collect_badugi_entry_m2_priority.py, src/rl/training/plan_badugi_entry_m2_priority_screen.py, src/rl/training/reconcile_badugi_entry_m2_priority_run.py, src/rl/training/recount_badugi_entry_m2_priority_screen.py, src/rl/training/screen_badugi_entry_m2_priority.py, src/rl/training/summarize_badugi_entry_m2_priority_attempts.py
- 保存: `cce8f7ed7eba36bc9132b5b421efa37ab1c8c22b` / tree `2ab73b6e24b213f5a6c33c9ed39538d1118fe1eb` / reused-pr508-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #496 [Draft] Validate the Badugi M2 priority pilot pipeline on main-base CI
- 分類: 2 旧計画・後継済み・棄却実験。head `cce8f7ed7eba36bc9132b5b421efa37ab1c8c22b`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: 495同headのmain-base CI carrier。508が累積後継、研究履歴を二重採用しない。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: scripts/badugi-controller-belief-v3-bridge.mjs, scripts/badugi-entry-m2-bridge-draft.mjs, scripts/badugi-entry-m2-priority-screen.mjs, scripts/badugi-entry-m2-screen-draft.mjs, scripts/badugi-five-low-initial-screen-draft.mjs, scripts/badugi-four-card-range-screen-draft.mjs, src/rl/__tests__/badugiControllerBeliefInteractiveV3Draft.test.js, src/rl/__tests__/badugiControllerOccupiedSeatObservationV3Draft.test.js, src/rl/__tests__/badugiFiveLowInitialScreenDraft.test.js, src/rl/__tests__/badugiFourCardRangeScreenDraft.test.js, src/rl/__tests__/badugiPredrawSeedScreenDraft.test.js, src/rl/__tests__/test_badugi_action_ev_draft.py, src/rl/__tests__/test_badugi_conditional_action_model_draft.py, src/rl/__tests__/test_badugi_controller_v2_bootstrap.py, src/rl/__tests__/test_badugi_direct_range_features_draft.py, src/rl/__tests__/test_badugi_iron_phase2_training_gate.py, src/rl/__tests__/test_badugi_pat_signal_opponents_draft.py, src/rl/__tests__/test_badugi_profiled_action_model_draft.py, src/rl/__tests__/test_badugi_public_range_belief_draft.py, src/rl/__tests__/test_badugi_public_range_calibration_draft.py, src/rl/__tests__/test_badugi_public_style_draft.py, src/rl/__tests__/test_badugi_public_style_weight_fit_draft.py, src/rl/__tests__/test_badugi_range_blend_draft.py, src/rl/__tests__/test_entry_m2_bridge_draft.py, src/rl/__tests__/test_entry_m2_collector_draft.py, src/rl/__tests__/test_entry_m2_experiment_index.py, src/rl/__tests__/test_entry_m2_handtrace_index.py, src/rl/__tests__/test_entry_m2_last_source_index.py, src/rl/__tests__/test_entry_m2_priority_reconcile.py, src/rl/__tests__/test_entry_m2_priority_recount.py, src/rl/__tests__/test_entry_m2_priority_reservation.py, src/rl/__tests__/test_entry_m2_priority_runner.py, src/rl/__tests__/test_entry_m2_priority_screen_design.py, src/rl/__tests__/test_entry_m2_priority_screen_runner.py, src/rl/__tests__/test_entry_m2_root50_expansion.py, src/rl/__tests__/test_entry_m2_sampling_contract.py, src/rl/__tests__/test_entry_m2_seed_inventory.py, src/rl/__tests__/test_entry_m2_unmatched_source_audit.py, src/rl/__tests__/test_hand_aware_known_badugi_opponents_draft.py, src/rl/__tests__/test_run_frozen_badugi_eval.py, src/rl/__tests__/test_sequential_gate.py, src/rl/__tests__/test_summarize_badugi_entry_m2_gaps.py, src/rl/__tests__/test_summarize_badugi_entry_m2_priority_attempts.py, src/rl/__tests__/test_unknown_badugi_opponents.py, src/rl/badugiControllerBeliefInteractiveV3Draft.js, src/rl/badugiControllerOccupiedSeatObservationV3Draft.js, src/rl/badugiFiveLowInitialScreenDraft.js, src/rl/badugiFourCardRangeScreenDraft.js, src/rl/evaluation/badugi_action_ev_draft.py, src/rl/evaluation/run_frozen_badugi_eval.py, src/rl/evaluation/sequential_gate.py, src/rl/training/audit_badugi_entry_m2_priority_reservation.py, src/rl/training/audit_badugi_entry_m2_unmatched.py, src/rl/training/badugi_conditional_action_model_draft.py, src/rl/training/badugi_direct_range_features_draft.py, src/rl/training/badugi_pat_signal_opponents_draft.py, src/rl/training/badugi_profiled_action_model_draft.py, src/rl/training/badugi_public_range_belief_draft.py, src/rl/training/badugi_public_range_calibration_draft.py, src/rl/training/badugi_public_style_draft.py, src/rl/training/badugi_public_style_weight_fit_draft.py, src/rl/training/badugi_range_blend_draft.py, src/rl/training/build_badugi_entry_m2_experiment_index.py, src/rl/training/build_badugi_entry_m2_handtrace_index.py, src/rl/training/build_badugi_entry_m2_last_source_index.py, src/rl/training/build_badugi_entry_m2_root50_expansion.py, src/rl/training/collect_badugi_entry_m2_draft.py, src/rl/training/collect_badugi_entry_m2_priority.py, src/rl/training/entry_m2_sampling_contract.py, src/rl/training/export_badugi_controller_v2_candidate.py, src/rl/training/finalize_badugi_entry_m2_plan.py, src/rl/training/hand_aware_known_badugi_opponents_draft.py, src/rl/training/inventory_badugi_entry_m2_prior_seeds.py, src/rl/training/plan_badugi_entry_m2_priority_screen.py, src/rl/training/prepare_badugi_entry_m2_screen.py, src/rl/training/reconcile_badugi_entry_m2_priority_run.py, src/rl/training/recount_badugi_entry_m2_priority_screen.py, src/rl/training/screen_badugi_entry_m2_priority.py, src/rl/training/screen_badugi_predraw_range_seeds.mjs, src/rl/training/summarize_badugi_entry_m2_gaps.py, src/rl/training/summarize_badugi_entry_m2_priority_attempts.py, src/rl/training/train_badugi_controller_v2_draft.py, src/rl/training/unknown_badugi_opponents.py, src/rl/training/validate_badugi_controller_v2_draft.py
- 保存: `cce8f7ed7eba36bc9132b5b421efa37ab1c8c22b` / tree `2ab73b6e24b213f5a6c33c9ed39538d1118fe1eb` / reused-pr508-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。

### #508 Verify the Badugi M2 high-price pilot on the main-based CI
- 分類: 2 旧計画・後継済み・棄却実験。head `34fc767b9fd454e5c13ebe0cefc58c1bbd107756`。
- 必要な製品差分: 0。研究用コード・履歴を保存し、現製品PRの統合対象から外す。
- 根拠/close理由: 旧M2高価格pilotの累積93file carrier。製品統合を除外し、collection/audit codeだけ将来slice再利用候補。 現在の製品mainへ一括採用する必要/適格性がないためPRキューを整理する。
- main同entry: なし（同一性は採用/品質の十分条件ではない）
- 研究依存: 最新515/517/518はopen、619–622は未接続教師Gateの監査/設計、680はblocked。対象Issue本文/直近commentの参照にこのPRが必須という明示は未検出。 / 関連 #510, #515, #517, #518, #619, #620, #621, #622, #680
- 再利用code候補: scripts/badugi-controller-belief-v3-bridge.mjs, scripts/badugi-entry-m2-bridge-draft.mjs, scripts/badugi-entry-m2-priority-screen.mjs, scripts/badugi-entry-m2-screen-draft.mjs, scripts/badugi-five-low-initial-screen-draft.mjs, scripts/badugi-four-card-range-screen-draft.mjs, src/rl/__tests__/badugiControllerBeliefInteractiveV3Draft.test.js, src/rl/__tests__/badugiControllerOccupiedSeatObservationV3Draft.test.js, src/rl/__tests__/badugiFiveLowInitialScreenDraft.test.js, src/rl/__tests__/badugiFourCardRangeScreenDraft.test.js, src/rl/__tests__/badugiPredrawSeedScreenDraft.test.js, src/rl/__tests__/test_badugi_action_ev_draft.py, src/rl/__tests__/test_badugi_conditional_action_model_draft.py, src/rl/__tests__/test_badugi_controller_v2_bootstrap.py, src/rl/__tests__/test_badugi_direct_range_features_draft.py, src/rl/__tests__/test_badugi_iron_phase2_training_gate.py, src/rl/__tests__/test_badugi_pat_signal_opponents_draft.py, src/rl/__tests__/test_badugi_profiled_action_model_draft.py, src/rl/__tests__/test_badugi_public_range_belief_draft.py, src/rl/__tests__/test_badugi_public_range_calibration_draft.py, src/rl/__tests__/test_badugi_public_style_draft.py, src/rl/__tests__/test_badugi_public_style_weight_fit_draft.py, src/rl/__tests__/test_badugi_range_blend_draft.py, src/rl/__tests__/test_entry_m2_bridge_draft.py, src/rl/__tests__/test_entry_m2_collector_draft.py, src/rl/__tests__/test_entry_m2_experiment_index.py, src/rl/__tests__/test_entry_m2_handtrace_index.py, src/rl/__tests__/test_entry_m2_last_source_index.py, src/rl/__tests__/test_entry_m2_priority_reconcile.py, src/rl/__tests__/test_entry_m2_priority_recount.py, src/rl/__tests__/test_entry_m2_priority_reservation.py, src/rl/__tests__/test_entry_m2_priority_runner.py, src/rl/__tests__/test_entry_m2_priority_screen_design.py, src/rl/__tests__/test_entry_m2_priority_screen_runner.py, src/rl/__tests__/test_entry_m2_root50_expansion.py, src/rl/__tests__/test_entry_m2_sampling_contract.py, src/rl/__tests__/test_entry_m2_seed_inventory.py, src/rl/__tests__/test_entry_m2_unmatched_source_audit.py, src/rl/__tests__/test_hand_aware_known_badugi_opponents_draft.py, src/rl/__tests__/test_run_frozen_badugi_eval.py, src/rl/__tests__/test_sequential_gate.py, src/rl/__tests__/test_summarize_badugi_entry_m2_gaps.py, src/rl/__tests__/test_summarize_badugi_entry_m2_priority_attempts.py, src/rl/__tests__/test_unknown_badugi_opponents.py, src/rl/badugiControllerBeliefInteractiveV3Draft.js, src/rl/badugiControllerOccupiedSeatObservationV3Draft.js, src/rl/badugiFiveLowInitialScreenDraft.js, src/rl/badugiFourCardRangeScreenDraft.js, src/rl/evaluation/badugi_action_ev_draft.py, src/rl/evaluation/run_frozen_badugi_eval.py, src/rl/evaluation/sequential_gate.py, src/rl/training/audit_badugi_entry_m2_priority_reservation.py, src/rl/training/audit_badugi_entry_m2_unmatched.py, src/rl/training/badugi_conditional_action_model_draft.py, src/rl/training/badugi_direct_range_features_draft.py, src/rl/training/badugi_pat_signal_opponents_draft.py, src/rl/training/badugi_profiled_action_model_draft.py, src/rl/training/badugi_public_range_belief_draft.py, src/rl/training/badugi_public_range_calibration_draft.py, src/rl/training/badugi_public_style_draft.py, src/rl/training/badugi_public_style_weight_fit_draft.py, src/rl/training/badugi_range_blend_draft.py, src/rl/training/build_badugi_entry_m2_experiment_index.py, src/rl/training/build_badugi_entry_m2_handtrace_index.py, src/rl/training/build_badugi_entry_m2_last_source_index.py, src/rl/training/build_badugi_entry_m2_root50_expansion.py, src/rl/training/collect_badugi_entry_m2_draft.py, src/rl/training/collect_badugi_entry_m2_priority.py, src/rl/training/entry_m2_sampling_contract.py, src/rl/training/export_badugi_controller_v2_candidate.py, src/rl/training/finalize_badugi_entry_m2_plan.py, src/rl/training/hand_aware_known_badugi_opponents_draft.py, src/rl/training/inventory_badugi_entry_m2_prior_seeds.py, src/rl/training/plan_badugi_entry_m2_priority_screen.py, src/rl/training/prepare_badugi_entry_m2_screen.py, src/rl/training/reconcile_badugi_entry_m2_priority_run.py, src/rl/training/recount_badugi_entry_m2_priority_screen.py, src/rl/training/screen_badugi_entry_m2_priority.py, src/rl/training/screen_badugi_predraw_range_seeds.mjs, src/rl/training/summarize_badugi_entry_m2_gaps.py, src/rl/training/summarize_badugi_entry_m2_priority_attempts.py, src/rl/training/train_badugi_controller_v2_draft.py, src/rl/training/unknown_badugi_opponents.py, src/rl/training/validate_badugi_controller_v2_draft.py
- 保存: `34fc767b9fd454e5c13ebe0cefc58c1bbd107756` / tree `0b5568f139726bd81fabe10e2ce33cdd29ad2b91` / reused-pr508-bundle。詳細はpreservation-verification.json。
- 継続/解除: 保存headの必要codeだけ既存Research Lab Issueへ参照し、用途/来歴/独立Gate確認後に現在mainから新しい最小差分を作る。
- 実行条件: expected headと保全をQM確認後rootがclose。branch/Issue/run/dirty/原本は保持。外部依存が判明した対象は保留。
