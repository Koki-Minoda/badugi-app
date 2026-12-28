# #502 — 実main前提の最終head局所検証

2026-12-28、Developer（Codex）。既存Issue #501 / PR #502のisolated scaffold検証。source/push/CI操作0。

## 凍結参照と差分

- **最終head：ea4ae2da48a12d6882232f22cb61b535c53baa11**
- **main比較基準：57afca023c672208b9bd6a3dff55c5b543a8777d**
- checkout：`/Users/koki/Documents/Codex/Worktrees/badugi-app/mgx-pr502-independent-20261228`（root作成の独立clone）
- parents：a5679e2b1b4ad04558bc91aa36e64c8d5f2d80e4 / 57afca023c672208b9bd6a3dff55c5b543a8777d
- **main比4Python files・360行追加だけ、対象外treeはmainと完全一致**。
- 4blobは元8a441faa14dfcde963d8917f193c8f2716340b0eと直接照合し完全一致。750/1232との一致は先行root/QM証拠に従い、この担当の直接照合範囲を8aから拡張していない。
- 終了時tracked clean。dist/release.jsonのlocal build commitもea4一致。

対象4files：

- src/rl/training/badugi_mtt_policy_contract.py
- src/rl/training/badugi_mtt_warm_start.py
- src/rl/__tests__/test_badugi_mtt_policy_contract.py
- src/rl/__tests__/test_badugi_mtt_warm_start.py

元dirty #502 worktree/exporterを操作していない。source/fetch/mergeはroot完了済みとして再実行していない。single-branch cloneのorigin/main追跡refの存在を前提にせず、main57のcommit object/親/ancestorとSHA直接比較を使用。ref修復・force・config変更をしていない。

## 同headの検証結果

Node **22.24.0**。own offline npm ci（既存lockfile、dependency宣言/版変更なし）。13stepのcommand・開始終了・所要時間・exit・原log SHA256はprechecks.json。

| Scope | 実結果 |
|---|---|
| Node runtime / own locked install | exit0 |
| full Tier1 | **396files・3017 PASS /既存1 SKIP**（計3018） |
| safety | **Known Bugs50 / one-hand54 / EV65 / RL66 PASS** |
| lint | **0 errors /既存3 warnings** |
| build / built ONNX assets | exit0、build commit ea4一致 |
| parser dependency-security | **11/11 PASS** |
| OSV production lock audit | **54 packages /既知advisory0**（取得時） |
| OSV full lock audit | **402 packages /既知advisory0**（取得時） |
| 対象MTT Python2suite | **8/8 PASS、unittest内部0.301秒** |
| main57→head diff check | exit0 |

OSV結果は取得時の既知advisory検索であり、security全項目やモデル安全性を証明するものではない。backend pytest/pip audit・browser18scope・配備/公開確認はこの担当で実行していない。

## Python実環境とデータ境界

既存env `/Users/koki/Documents/Codex/MGX-RL-Artifacts/.venv-d03-eval-20261123/bin/python` をinterpreter/libraryとして使用。**Python3.13.14 / Torch2.15.0 / default device CPU**を実測。名前にevalを含むenvであるが、既存D03評価runを起動・閲覧していない。Python/pip/torchの新規installなし。

`PYTHONPATH=<このclone>/src`、bytecode書込無効、CUDA_VISIBLE_DEVICES空。contract/warm-start/DQNAgentの実import pathがすべて新clone/srcを指すことをpython-module-binding.jsonへ保存した。既存envの別checkout moduleを使った成功ではない。

contract6cases＋warm-start2cases。後者は固定seedの小さい合成DQNAgentとrandom tensorsを**CPU memory内だけ**で使用し、Q値保存・16追加列のzero初期化・target/optimizer独立性・不適合寸法拒否を確認する。synthetic forwardは行うが、既存checkpoint/学習済みweightsを読んで推論したものではない。`load_state_dict`は合成stateのmemory copyのみ。torch.load/pickle/file checkpoint/export/学習step/GPU/教師/holdout/自然対戦は0。

## MTT8はlocal、GitHub既存Python4suiteと別

**MTT2suite8件はこのlocal実行の証拠。GitHub CI成功へ含めない。**

既存main workflow quality stepは固定のPython4suite（sequential_gate / audit_badugi_trace_units / badugi_controller_step_ledger / run_frozen_badugi_eval）を選択し、今回追加のMTT2suite8件を選択しない。workflowそのものは変更していない。source-manifest.jsonに実commandを保存した。GitHub全18QAはroot実行予定であり、結果はrootが同head原本で確認する。

このlocalはPython3.13.14/Torch2.15.0。固定CI Python環境との同一性や、MTT8をCIでも実行したとの主張はしない。

## 意味・残Gate

この4fileは**隔離した112入力のMTT contractとwarm-start準備**。runtime/controller producer、registry、ONNX配置、fallback/live合法手接続、モデル正式採用の差分なし。main57に入ったUI/parser修正や#430 timerは、そのまま維持する。

局所testは公開unitの合成fixtureで、実controllerがpublicMtt/paidTransitionを生成し現行schemaで接続できること、自然対戦の強さ、学習効果、実際のMTT大会品質を検証していない。未確認のproducer/112入力/mask/fallback接続、承認済み評価計画、独立品質確認、必要なモデル採用Gateは残る。新実験を開始する指示として扱わない。

次はroot/QM/providerが凍結headの差分・テスト・CI範囲を確認し、既存branch保護/同SHA GitHub全18QAを進める。main2 QA/deployや公開SHA/healthはExecutive/rootの監視であり、この担当から成功を転記しない。未実施GateをPASSとしない。

## 逆差分と成果物

rollback-scaffold-only.diffはmain57との差分4file追加だけを反転する。実mainのsecurity/UI/timerや研究成果物を巻き戻す差分ではない。rollback自体は未実行。将来参照が加わっていれば競合/品質を確認する。

- source-manifest.json / main-four-python.diff / rollback-scaffold-only.diff
- starting-state.json / final-state.json / local-build-release.json
- prechecks.json / 各13step原log
- python-runtime.log / python-module-binding.json / mtt-python8.log
- receipt.json：最終head、clean、環境、各成果hash、local/CI範囲

[既存Issue501](https://github.com/Koki-Minoda/badugi-app/issues/501) / [既存PR502](https://github.com/Koki-Minoda/badugi-app/pull/502)。この担当でremote PR headを更新・再取得していないため、local最終headをremote反映済みと称していない。
