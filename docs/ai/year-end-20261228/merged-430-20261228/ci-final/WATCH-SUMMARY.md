# #430統合後のmain QA・本番配備・公開確認 — 2026-12-28

Status: **観測範囲PASS**。run [52296620488](https://github.com/Koki-Minoda/badugi-app/actions/runs/52296620488)、main `57afca023c672208b9bd6a3dff55c5b543a8777d` / push / attempt1。22:52:52 JST（13:52:52 UTC）にrun SUCCESSを観測、監視正常終了。**新mainの全18QA成功＋実deploy成功（計19jobs）**。前db9153の成功を新mainへ転記していない。

| 段階 | 今回の実証 | 根拠 |
|---|---|---|
| main QA | 全18QA success、失敗0 | `stop-summary.json`、全snapshotでexpected head/event/branch/attempt一致 |
| source | main57af、tree694097c9…、parentsdb9153＋71f93c17 | `main-source-identity.json`、quality実checkout log |
| 本番preflight | 13:51:02–13:51:07 UTCにsuccess | deploy job161773633171、branch/expected SHA・tracked dirty・admin/nginx検査を行う既存step |
| backup | 13:51:36 UTC、source db9153→target57af、status PASS | `deploy-evidence-analysis.json`、frontend/DB archive integrityとSHA256。backup所在地はprivate原ログのみ |
| 配備 | 13:51:36–13:52:15 UTCにsuccess。Release identity verified=57af、masked completion文言あり | `deploy-confirmation-curated.log` |
| workflow health | 13:52:15–13:52:17 UTCにsuccess | `stop-log-receipts.json` |
| 公開 | release.json/HTML mgx-release=57af、HTTP200。health status=ok/env=prod/db=ok | `public-at-stop.json`、観測UTC 2026-12-28T13:52:55.125918+00:00 |

開始時21:38:59 JSTの公開releaseは前db9153で、新mainは未配備だった。配備後GETのbuildTimeは`2026-12-28T13:51:48.670Z`。公開レスポンスのDate/ETag/hashを保存し、source/QA/backup/preflight/実deploy/publicを別々に確認した。

quality job161732911014はこのmainで実行され、Node22.24.0/npm10.9.9、tier1 396files/3017pass/1skipを確認。前mainの3016成功を転記しない。他jobのNode patchは今回追加調査せず、全jobを22.24.0と断定しない。

backupのPASSは既存scriptによる保全integrityの検証であり、DBを含む実restore訓練ではない。監視担当はDB/backup本体をdownload・復元していない。元receiptの完全literal検出falseはGitHubによるprefix maskによるもので、masked completion文言を別analysisで確認した。

変更操作0。CI retry/cancel/merge/deploy起動/GitHub投稿/設定変更を監視担当は行っていない。実deployは承認済み既存main-push workflowが実行した。artifactはmetadataを保存し、本体の全件downloadを主張しない。rawログはprivate-rawに保全。

未確認: 長期安定、実ユーザー対局、物理iPhone実タッチ/#417、モデル観測契約/#184/#284解除、モデル正式採用・強度・Coach認定。本結果をこれらのGateへ拡張しない。次のmain変更はrootの安定確認後の判断とする。
