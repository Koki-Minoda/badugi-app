# PR #430 — 同head CI監視結果

2026-12-28 12:38:07 UTC（21:38:07 JST）のfresh取得で確定。対象はhead `71f93c17c9d45d313fbd7fe952aa47ea2e1a51c0`、[pull_request run 52284032696](https://github.com/Koki-Minoda/badugi-app/actions/runs/52284032696)。runはcompleted／success。

**全18 QA job成功、PR deployはskip。全19 jobがterminal。** 最終snapshotは12:37:46 UTCに取得し、別のfresh run取得でもhead・event・全job結果を照合した。旧local13PASSやprovider blocking0からremote成功を推測したものではない。

成功18件: quality、learning-qa、dependency-security、backend、tournament-qa、p2p-qa、history-qa、core5-device-qa（desktop／android各1）、core5-qa集約、cash-playability-qa、mobile-webkit-qa、release-candidate-browser-qa、stud-razz-qa、nlh-qa、dramaha-qa、omaha-qa、chinese-qa。

`core5-qa` 集約job `161732396601` はsuccess、`deploy` job `161732543909` はskipped。固定sourceのdeploy条件はmainのpush/workflow_dispatchのみであり、今回PR jobのskipを本番配備成功とは扱わない。

## 検証と監視の範囲

GitHub pluginのjob/step結果を約40秒間隔で取得し、取得時刻付きsnapshotを継続保存した。最初のfailure／timeout等の不成功があれば停止する監視だったが、観測したjob／stepの実failureは0。最終時点の全18job successも確認した。実行中のログに未公開の個別テスト失敗が一度もなかったという強い主張ではない。

QAを新たに起動していない。rerun／cancel／source編集／GitHub mutationは0。先行main `db9153...` の配備・公開確認はroot担当の別証拠であり、このPR runの結論へ混ぜない。main統合直前のfresh base/head・未解決thread・保護条件確認、統合後push CI／本番release／公開確認はrootの別作業に残る。

## Node patchはjob別の確認範囲だけを記録

| 実ログを確認したjob | Node patch |
|---|---|
| dependency-security、quality | 22.24.0 |
| p2p-qa、history-qa、cash-playability-qa、nlh-qa | 22.23.5 |

その他jobのexact patchは今回未抽出。CI全体を単一の22.24.0環境と一般化しない。実ログ行とjob IDは `node-patch-evidence.json` に保存。3jobの全ログはprivate保存、他3jobはNode行のみ抽出保存であり、全ログ保存済みとは書かない。

## Gateの区別

この結果は今回headのPR CIを満たす証拠である。180msの実指可読性、#417物理iPhone、FriendAlpha／MGX v1全体、AIの強さ／モデル採用、#184／#284観測契約HOLDを解除する結果ではない。これら別Gateの未達をPR #430の新code failureとも混同しない。通常main統合・既存自動本番配備のCEO明示委任は既に受領済みであり、再承認を求めるものではない。

## 参照成果物

- `final-ci-receipt.json`: head・event・run conclusion・18QA・deploy・全jobリンク。
- `final-run-and-jobs.json`: fresh GitHub run/全job取得原本と取得時刻。
- `snapshot-2026-12-28-12-37-46-UTC.json`: terminal初回観測。
- `expected-job-scope.json`: 固定workflow hash、matrixと集約を含む18QA範囲・deploy条件。
- `node-patch-evidence.json`: exact patchの確認済み範囲。

`private-logs/` は公開curation対象外。providerの金融項目を含み得るraw JSON／stderrもこの公開用結果へ含めない。
