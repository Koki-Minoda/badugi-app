# #502 現main分離準備（Codex Developer）

取得・作業日: 2026-12-28 JST。既存Issue [#501](https://github.com/Koki-Minoda/badugi-app/issues/501) の範囲で実行。

- GitHub main/base: `43959429993f9d6cc7a1c6369b1b185a37852d55`。
- 元 [PR #502](https://github.com/Koki-Minoda/badugi-app/pull/502) head: `8a441faa14dfcde963d8917f193c8f2716340b0e`。mainに1 ahead / 11 behind、4 Pythonファイル / 360行追加、MERGEABLE。
- 現mainへ4ファイルだけを競合なしで分離適用。候補head: `750b8ed53503cdc9b9efa3e5110638ba7180ebcb`、branch `codex/mgx-502-main-preparation-20261228`。
- Worktree: `/Users/koki/Documents/Codex/Worktrees/badugi-app/mgx-502-main-preparation-20261228`。guarded pushでremote同一SHAを確認。元PR/head、canonical dirty main、既存MTT/CASH/Research Lab worktreeを変更していない。
- [差分](https://github.com/Koki-Minoda/badugi-app/compare/43959429993f9d6cc7a1c6369b1b185a37852d55...750b8ed53503cdc9b9efa3e5110638ba7180ebcb)

## 実装内容

112入力（96既存controller特徴+16公開MTT特徴）、既存6合法手mask、公式賞金と確定順位のterminal objective、独立optimizer/targetと追加入力ゼロ重みの初期化。モデル資産・registry・runtime routing・製品controllerには接続しない。新規学習・実験配札・holdout消費・教師データ生成・本番配備は各0。

## 同候補headの検証

- Python unit 8/8。既存 `MGX-RL-Artifacts/.venv-d03-eval-20261123` のPython3.13.14/Torch2.15.0利用。単体テストが作る小さなランダム初期化モデルだけで、既存研究checkpointを使用・変更していない。
- Tier1: 396 files / 3016 PASS / 1既存SKIP。
- MGX safety: 既知不具合50/50、one-hand54/54、EV65/65、RL safety66/66。
- lint: 0 error / 3既存warning。build PASS、ONNX build asset PASS（11,905,541 bytes）、diff check PASS。
- 独立QM agent（実装未関与）がstatic reviewと31 assertions / 257 observationsのsynthetic property probeを実行してPASS。chip-unit、seat-order、private-field invariance、全18順位payout、warm Q/合法mask選択中立/source保全。QM原本 `/tmp/enishi-yearend-20261228/qm/502-independent-properties.json`。これは権限上の正式採用承認ではない。
- [旧CI 46906330204](https://github.com/Koki-Minoda/badugi-app/actions/runs/46906330204) は元headでsecurity FAIL、他18QA成功、deploy skipped。現候補headを証明しない。
- [新CI 52212093496](https://github.com/Koki-Minoda/badugi-app/actions/runs/52212093496) は候補750b8ed5のnon-main workflow_dispatch。dependency-security FAILを確認。他jobの進行/完了は取得時刻付きsnapshotで追跡。mainのみの既存条件によりdeploy不可。

## 新たに確認した阻害要因と実対応

現main同一lockのauditは production54 packages / 0 advisory、全403 / 2 advisory。
parse5@7.3.0 `GHSA-wp8c-jm64-5g84`、postcss-selector-parser@7.1.6 `GHSA-67xj-gfww-g738`。
依存の旧基準を流用せずNO-GOとし、重複Issueを確認後 [#679](https://github.com/Koki-Minoda/badugi-app/issues/679) を起票。

別security branch `codex/mgx-dev-parser-security-20261228` のcommit `e939701aa57c37ae957fbb2553385454674865e7` で、公式fixed parse5 8.1.1 / selector-parser7.1.8へ最小override更新。runtime全package record同一、CSS2本SHA同一。production54/0・全402/0、Node22.24 security11/11、tier13016/1skip、safety50/54/65/66、lint/build PASS。[別CI 52212581056](https://github.com/Koki-Minoda/badugi-app/actions/runs/52212581056) で同head検証中。独立QM依頼済。両headを混同しない。

## 残Gateと次担当

1. Developer/QM: security単独同head CI完了と独立確認。必要に応じsecurity+MTTの新しい結合headを別branchに作り、その同一headでCI/security/独立reviewを実施。
2. Developer: 元#502を現mainへ更新する際は、元dirty研究worktreeを保全し、作者の並行研究と衝突を避ける。
3. QM: 実controller bridge/全形式賞金・合法手確認、実機と製品release Gateを別証跡で満たす。synthetic unit一致は実対戦・モデル強度の認定ではない。
4. 研究担当: M6・学習契約・独立配札/未知相手・形式別大会賞金目的の承認条件を満たした場合に限り学習/評価。今回これらは実施していない。
5. Human CEO: exact headと全Gateが揃った統合/正式採用/本番変更だけを判断。未完GateをPASSにしない。

年内見込み: 4ファイル分離とローカル検証は実施済。security修正とCI・独立reviewは着手済。12/31までに統合判断資料を揃えることは可能だが、物理iPhone・強度・学習契約の未通過まで完了とする見込みは根拠がない。

rollback: 未統合branchを採用しない。後に承認されたcommitのrevertが必要な場合は既存承認経路で実施し、元PR・ブランチ・研究成果物・失敗CIを保持する。

## 結合候補への追補（2026-12-28 11:55 JST）

security+MTT結合head `6265db1bb30deb32ea30e95c8ad2ccb7e8db916c`、branch `codex/mgx-502-security-preparation-20261228`、worktree `/Users/koki/Documents/Codex/Worktrees/badugi-app/mgx-502-security-preparation-20261228` を作成・guarded push。同headのPython8、Node22 dependency11、prod54/0・all402/0、tier13016/1skip、safety50/54/65/66、lint0err3warning・buildを再検証PASS。新[CI52212862067](https://github.com/Koki-Minoda/badugi-app/actions/runs/52212862067)は進行中で、full PASS未確認。

QMが結合headで再度31assertions/257synthetic observations PASS。MTT4ファイルは750b8ed5と差分0、security3実装ファイルはe939701aと差分0。security単独も独立Node22.20.0で11/11、production58 lock path records同一（OSV54 unique packagesとは定義別）を確認。`qm/502-combined-independent-properties.json` / `qm/qm-review.md` を参照。

first750b8ed5 CIはsecurityFAIL・quality/history/p2p/chinese/backend SUCCESSのsnapshotと失敗job全文を保存後、未完QAをcancel。security e939701a CIはdependency-security/backend SUCCESS保存後、重複QAをcancel。どちらもfull PASSではない。結合版CIへ資源を集中。cancel前snapshotと時刻は同directoryのJSONを参照。元失敗joblog SHA256 `470609bb1076e39914a1720073aa775b54f347d532216daeeb2b28aa85cf46bc`。

正本Issueへ実施記録: [#501 comment](https://github.com/Koki-Minoda/badugi-app/issues/501#issuecomment-8137258704)、[#679 comment](https://github.com/Koki-Minoda/badugi-app/issues/679#issuecomment-8137258985)。既存PRを変更・新PR作成・main merge・deploy・モデル採用は実施なし。

CI範囲の留意: 既存workflowのquality jobは固定されたPhase1 Python4suiteを呼び、今回のMTT Python2suiteを自動選択しない。MTT8件は上記Python/Torch環境で同一結合SHAをローカル実行した証拠であり、GitHub CI上でMTT8件を実行したとは扱わない。GitHub dependency-securityは結合SHAでSUCCESSを確認済み。必要なら将来のCI対象追加はTorch実行環境・所要時間を含め別の最小変更として判断する。

実controller接続の具体的な解除条件: 結合branch内の `src/rl` / `scripts` を検索すると `publicMtt` / `paidTransition` のproducerはなく、契約と単体testだけに出現する。旧901decisionのartifact bridgeは `/Users/koki/.codex/worktrees/mgx-d03-entry-m2-priority-zero-20261126/badugi-app` の `BadugiControllerBeliefInteractiveV3Draft` をbundleする。従って旧再生を現mainのcontroller接続証拠として流用しない。研究producer/bridgeを必要差分として分離・仕様確認し、現main側で合法手/賞金/情報境界を再生検証することが次のDeveloper/QM作業。今回の4fileは隔離契約・初期化の採用候補までで、MTT専門モデルの製品採用完了ではない。

## 最終CI状態・費用停止（2026-12-28）

rootのbilling読取が404/権限不足で無料枠残量・従量額を確認できず、追加費用0円を証明できないため結合CIも停止。実額未確認を0円に置換しない。結合run52212862067はcompleted/cancelled、10success/8cancelled/1failure。10successはquality/security/backend/learning/p2p/history/cash-playability/stud-razz/chinese/nlh。7未完QAをcancel、core5-qaのFAILは取消されたmatrix `SHARD_RESULT: cancelled` の集約結果。deployのAPI結論もcancelled（stepsなし、実行なし、skippedとは記載しない）。取消前failure0・10success/7進行のsnapshotと取消後snapshot、時刻、aggregate logを保存。fullPASSではない。解除条件=既存契約/無料枠で当該CI追加課金なしを確認。認証scope/予算/設定変更や追加CIは実施なし。ローカル代替可否は `502-local-qa-alternatives.md`、未実行をPASSにしない。mainのsecurity未修正は継続、候補headのaudit0/CIsecuritySUCCESSと分ける。
