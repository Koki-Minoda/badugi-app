# PR #502 — 同head CI監視結果

2026-12-28 14:02:49 UTC（23:02:49 JST）のfresh取得で確定。head `ea4ae2da48a12d6882232f22cb61b535c53baa11`、[pull_request run 52298232349](https://github.com/Koki-Minoda/badugi-app/actions/runs/52298232349)。runはcompleted／success、**全18 QA成功＋PR deploy skipped、全19 job terminal**。

最終状態を14:02:13 UTCに初観測し、別のfresh run取得でhead／event／全job結論を再確認した。`core5-qa` 集約 `161779507393` はsuccess、`deploy` `161779727766` はskipped。deployは固定workflowのmain push/workflow_dispatch条件のためskipであり、本番配備成功という意味ではない。

成功18件はquality、learning、dependency-security、backend、tournament、p2p、history、core5-device（desktop／android）、core5集約、cash-playability、mobile-webkit、release-candidate-browser、stud-razz、nlh、dramaha、omaha、chineseの各QA。正確なjob名／ID／URLは `final-ci-receipt.json` に記録。

## MTT8とremote18QAを区別

**新MTT Python8はlocalのみ。** 固定CI quality sourceに新2moduleへの参照はなく、この8テストをremote実行済みと補完しない。`fixed-python-suite-scope.json` に対象workflow hash／quality sectionを保存した。local8、QM31assertions／257synthetic、別provider blocking0は別の証拠である。remote18成功もscaffoldを実controllerへ接続した証明ではない。

## 監視・環境の範囲

GitHub pluginでjob／stepを約40秒間隔でread-only取得し、106 snapshotsを保存。最初のfailure／timeout等で停止する監視だったが、観測した実failureは0で全job terminalにて終了。未公開の実行中ログ内の各テストが一度も失敗しなかったという強い主張はしない。rerun／cancel／GitHub mutation／source編集／新QAは0。

実jobログで確認したNode exact patchは、dependency-security／qualityが22.24.0、p2p／history／cash-playability／nlhが22.23.5。6jobのみの確認であり他jobへ一般化しない。Node行の抽出証拠は `node-patch-evidence.json`。成功jobの全ログは保存せず、抽出したNode行のみ保存した。

## 残る工程・別Gate

main統合直前のfresh base/head、未解決thread、保護条件／CLEAN、統合後main push CI／本番配備／公開確認はrootの別作業。このPRのdeploy skipや先行main57の公開安定確認と混同しない。通常main統合・既存自動本番配備のCEO委任は既受領で、再承認を求めるものではない。

モデル正式採用、publicMtt producer、実state全slot契約、実checkpoint来歴、学習／export／自然対戦／強さ、#417、#184／#284 HOLD等の別Gateは未解除。今回CIは未接続scaffoldのPR工程上の証拠であり、それらのPASSにはしない。

## 公開用証拠

- `final-ci-receipt.json`／`final-run-and-jobs.json`: fresh結果・取得時刻・head・event・全jobリンク。
- `snapshot-2026-12-28-14-02-13-UTC.json`: terminal初回観測。
- `expected-job-scope.json`／`fixed-python-suite-scope.json`: 18QAのmatrix／集約とMTT8の未選択範囲。
- `node-patch-evidence.json`: 確認した6jobの実ログNode行。

provider raw-private JSON／stderrや金融項目をこの公開用成果物へ含めない。
