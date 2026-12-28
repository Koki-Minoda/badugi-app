# #502統合後の最終main QA・配備・公開確認 — 2026-12-29

Status: **観測範囲PASS**。run [52310745732](https://github.com/Koki-Minoda/badugi-app/actions/runs/52310745732)、main `cf1b822ec985794ba0956112f27ca3a0518b8af1` / push / attempt1。**2026-12-29 00:23:40 JST**にrun SUCCESSを観測して監視正常終了。新mainの全18QA成功＋実deploy成功（計19jobs）。前2mainやPRの合格を転記していない。

| 段階 | 今回の実証 | 根拠 |
|---|---|---|
| source | main cf1、tree6ee1ccb9…、parents57af＋ea4ae2daを初回/公開確認後に実取得 | `run-identity.json`、`main-at-final-public-observation.json` |
| QA | 新mainの全18QA success、実FAIL0 | `stop-summary.json`、head/event/branch/attemptを全snapshotで束縛 |
| 本番preflight | UTC15:21:49–15:21:53にsuccess | deploy job161828742585、既存のbranch/SHA・tracked dirty・admin/nginx検査step |
| backup | UTC15:22:21にsource57af→targetcf1、status PASS | frontend/DB整合性・SHA256を`deploy-evidence-analysis.json`へ保存。所在地はprivate原ログのみ |
| 配備 | UTC15:22:21–15:22:58にsuccess、Release identity verified=cf1、masked completion文言あり | `deploy-confirmation-curated.log`、原ログはprivate-raw |
| workflow health | UTC15:22:58–15:22:59にsuccess | `stop-log-receipts.json` |
| 公開 | HTTP200、release.json/HTML mgx-release=cf1、health status=ok/env=prod/db=ok | `public-at-stop.json`、UTC 2026-12-28T15:23:42.085926+00:00 |

開始時2026-12-28 23:03:44 JSTの公開releaseは57afでcf1未配備だった。配備後の公開buildTimeは`2026-12-28T15:22:32.043Z`。レスポンスDate/ETag/hashも保全し、main/QA/backup/preflight/実deploy/publicを別々の根拠で確認した。

途中でread-only run metadata GETが20秒timeoutになり監視readerが停止した。元`blocked.json`とsnapshotを残し、1回だけreaderをresumeした（`read-timeout-resume-receipt.json`）。その後再エラーなし。これはCIのfailureや再実行ではなく、CI retry/cancelは0。認証/認可エラーは観測していない。

backupのPASSは既存scriptの保全integrity検証で、DBを含む実restore訓練ではない。DB/backup本体を監視担当がdownload・復元していない。元receiptのprefix完全literal検出falseはGitHubのmaskによるもので、masked completion文言を別analysisで確認した。各jobの実Node patchは追加調査せず、全jobを同patchと断定しない。

本統合は**未接続Python4file scaffoldの準備差分**。正式モデル採用0、実producer/controller接続・自然対戦強度・EV・Coach認定は未確認。物理iPhone/#417 Gateも解除しない。18QA/health/公開SHA一致をそれらの認定へ拡張しない。長期安定・本番ユーザー対局は未検証。

監視担当のGitHub変更操作0。retry/cancel/merge/deploy起動/設定・認証変更を行っていない。実deployはCEO承認済み既存main-push workflowによる。artifactはmetadataを保全し、本体全件downloadを主張しない。次のmain変更はrootが初回配備の安定確認後に判断する。

## quality完了logの追加確認

rootのcuration指定に従い、このmainのquality job161780433873完了原ログをprivateへ保全。実Node v22.24.0、npm 10.9.9。実件数は`quality-success-curated.log` / `quality-success-receipt.json`を参照し、他jobのNode patchへ一般化しない。source identityは`main-source-identity.json`でも同じ最終取得原本を参照できる。
