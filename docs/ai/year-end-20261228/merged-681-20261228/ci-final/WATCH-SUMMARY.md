# #681 main統合後のQA・本番配備・公開確認 — 2026-12-28

Status: **観測範囲PASS**。run [52282762595](https://github.com/Koki-Minoda/badugi-app/actions/runs/52282762595) / main `db9153a95e150a6fccb86037a982032bd942e0fd` / push / attempt1。21:27:48 JST（12:27:48 UTC）にrun SUCCESSを観測して監視終了。**新mainの全18QA成功＋実deploy成功（計19jobs）**。PR run52259102181の18QA成功・deploy skipは別証拠で、新mainの合格へ転記しなかった。

| 段階 | 今回の実証 | 時刻UTC / 根拠 |
|---|---|---|
| main品質 | 全18QA success、失敗0 | `stop-summary.json`。全snapshotでhead/event/branch/attempt一致 |
| source | quality jobの実checkoutはdb9153a9。main tree506e2f…/parents439+5ceをGitHubで再確認 | `quality-success-curated.log`、`main-at-deploy-observation.json` |
| 本番preflight | tracked dirty検査・origin/main expected SHA・既存admin check・nginx testを行うstepがsuccess | 12:25:57–12:26:02、deploy job161726154494 |
| backup | 配備前のfrontend/DBバックアップ作成・archive/schema/digest検証status PASS、source439→targetdb9153 | 12:26:33。frontend80files、各SHA256は`deploy-evidence-analysis.json`。所在地はprivate原ログのみ |
| 配備 | selected production branch step success。Release identity verifiedはdb9153。masked prefixのdeployment completeログを確認 | 12:26:33–12:27:18、`deploy-confirmation-curated.log` |
| workflow health | Verify production health step success | 12:27:18–12:27:19 |
| 外部公開 | GET release.jsonとHTML meta `mgx-release` がdb9153一致、HTTP200。health status=ok/env=prod/db=ok | 12:27:50、`public-at-stop.json` |

配備前20:12:55–56 JSTのGETは旧439だった（`public-before-main-deploy.json`）。新mainの実QA成功・配備後の公開同SHAを区別して確認した。公開buildTimeは2026-12-28T12:26:49.198Z。release JSON/HTML/healthのレスポンスhash・Date/ETag等を保存し、秘密値・個人情報を公開向け要約に含めない。

qualityはNode22.24.0/npm10.9.9、tier1 396files/3016pass/1skip。core5 android/desktopは各106pass＋public cash35pass、mobileは57＋6＋14passで、これらの実Nodeは22.23.5。全jobを同Node patchとしない。旧Badugi range timeoutが今回再現しなかったことから、旧原因・性能改善を解明したとはしない。

backupのPASSは既存scriptによる保全integrity検証で、DBを含む災害復旧の実restore試験ではない。DB/backup本体を監視担当がdownloadしたり復元したりしていない。最初のreceiptの完全literal `[mgx-deploy]` 検出falseは、GitHubがprefixをmaskしたためであり、原値を保持し`deploy-evidence-analysis.json`でmasked文言を追加照合した。

本監視のGitHub変更操作0。CI retry/cancel、merge、deploy起動、設定・認証変更、DB変更操作は行っていない。実deployはCEO承認済み既存main-push workflowが実行した。rawログはprivate-raw、artifactはID/name/bytes/digest/期限のmetadataを保全し、本体を全件downloadしたとはしない。

未確認: 長時間の本番安定・実ユーザー対局、物理iPhone実タッチ/#417原症状、モデル観測契約/#184/#284解除、モデル正式採用・戦略強度・Coach認定。今回のQA/health/公開SHA一致をこれらへ拡張しない。次のmain変更判断はrootが初回配備の安定確認後に行う。
