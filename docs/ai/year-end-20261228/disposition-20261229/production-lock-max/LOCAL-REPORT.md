# #297 queue:max 固定local候補

**local検証候補。正式承認・本番運用済みではない。** 既存actionlint未対応FAILは解消/無視/N-A化していない。親が選択した確認経路で必要local証拠を補完し、実GitHubの構文受入と全18QAは親の残Gateにする。

## 固定参照

- final head: `2e5f34bbbdb275e2bb5b2272bbbc41c36382ff74`
- parent/rejected single-pending alternative: `132940cb34f022e8b404b1f8234fc5f85c1c9803`
- 指定base実main: `cf1b822ec985794ba0956112f27ca3a0518b8af1`。最新remoteへの再fetchや公開確認を行ったとの主張ではない。
- worktree: `/Users/koki/Documents/Codex/Worktrees/badugi-app/mgx-production-lock-review-20261229`、tracked clean。
- 原13294・baseline・停止時のactionlintFAIL・receiptは不変。`../BLOCKED-REPORT.md` は当時の停止記録、今回の再開選択は `RESUMPTION-RECORD.json`。

## 差分と非対象不変の実証

原13294からはdeploy job、nightly workflow両側のinner concurrencyに `queue:max` 各1行。既存6回帰を維持しgroup/cancel identity確認を分解、追加7件目で**policy全体がgroup+false+maxとexact一致**することを確認。元条件を緩めず、queue保持条件を加えた。

実YAML構造を比較して、原13294比ではこの2queuekeyだけが変わり、basecf1比では対象concurrency以外の全fieldがdeep同一。`source-contract.mjs` とrawlogに保存。outermainrefの既存single、mainpush/dispatch配備条件、PR配備禁止、全18QA scope・matrix・needs、secret/runner/cron/permission/endpoint/timeout/backup/health/rollbackは変更0。Gate数変更0。

## 同head検証

Node **v22.24.0**、自分のworktreeで既存lockfileのoffline npmciを再実行。新依存/validator導入0。各実command、開始/終了、実exit、rawlog SHA256はchecks.json。

| 確認 | 実結果 |
|---|---|
| 同最終7回帰を原13294workflowで実行 | 6PASS/保持条件1FAIL、既存raw保存。最終testfileと当時snapshotのSHA256同一も確認 |
| 固定maxheadの回帰 | **7/7PASS、Node exit0、完全TAP保全** |
| YAMLsource contract | exit0、非対象全field deep同一 |
| 既存deploy static | admin9、releaseidentity3、新lock7PASS、shellsafety成功 |
| publicrelease/publiccash mock契約 | 20PASS。実公開先検証ではない |
| tier1 | 396files、3017PASS/1既存skip |
| knownbugs / RLsafety | 50PASS / 66PASS。学習・holdout消費0 |
| lint | 0error/3既存warning |
| build / committed diff | exit0 |
| actionlint1.7.12 | **exit1・FAIL_UNSUPPORTED_QUEUE、2errors**。両queuekeyを未対応として拒否。成功/N-Aではない |

13entry中12exit0、1exit1。version/installも含むentry数なので品質Gateの合格数とは呼ばない。actionlintのshellcheck/pyflakesは元のlocal診断同様無効、YAMLsyntaxは有効でのFAIL。検査削除、ignore変更、エラー抑制、新validator installは0。その他のlocal成功を実CI成功へ転記しない。

## 確認経路と未完Gate

親/rootは現公式Docsがjob/workflow双方のqueue:maxを支持し、公式最新actionlint1.7.12は未対応、現MGX必須CIにactionlintが無いことを独立に照合したうえで、**既存PRの実GitHubworkflow解析＋全18CI**を次の確認経路に選択した。Developerはその選択を記録し、規約整合の独立QM確認を代行/自己承認しない。

[GitHub公式concurrency](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency) と [workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#concurrency) は元調査で実browse済。maxは最大100pending、満杯時は新arrivalcancel、待機開始順FIFOでdispatch順非保証、canceltrue併用不可。infinitequeueや確実なdispatch順ではない。outermainref既存singleの置換は別に残る。

最小single案のnightly実行中→deploypending→新nightly到着でpendingdeploycancelという新crossworkflowリスクを避ける技術案。7回帰は**実workflowの静的契約確認**であり、GitHubでその競合を実再現した証拠ではない。full18browser/remoteCI/本番配備/公開確認/実scheduler競合は未実施。実GitHubが構文拒否すれば親も停止・不採用にする予定であり、local7PASSだけでは解除しない。

残Gate: 規約整合と設計/実装の独立QM/providerレビュー、実GitHub構文受入と対象最終head全18CI、CEOの本番排他設定変更承認。PR runではdeploy skipが必要、本番設定未承認の間は適用0。レビュー段階の資料で、CEO最終受入要求ではない。

## OPS004・影響・rollback

7項目は親directoryのDESIGN-OPS004.md、変更前のqueue版DESIGN-ADDENDUM.md。lockはGitHubjob/workflow間だけでremoteSSH子process寿命、手動deploy、crossrepo、DB原子性、重複dispatchの冪等性を保証しない。新cron/worker/予算/認証/本番接続なし。

両innerpolicyを一緒に適用する必要がある。既実行の旧定義へ遡及しない。maxでpending保持は増えるがbacklog待機と古いtestedSHAの棄却があり、既存sourceSHApreflightを維持する。障害時にrunと実releaseSHA/healthを照合せず次deployを無断実施しない。

原13294へのみ戻すと新crossworkflow置換リスクが復活するため、その状態を推奨案にしない。baseへ戻す逆patch `rollback-to-base.patch` を保管した。どちらも本番への適用は既存承認経路と実稼働確認が必要。原single/fullworkflowlock/serverleaseとのtradeoffは元REPORTとqueueaddendumを参照。

GitHubpush/PR更新/CI起動/設定変更/本番操作/新費用発生操作はDeveloperによる実施0。
