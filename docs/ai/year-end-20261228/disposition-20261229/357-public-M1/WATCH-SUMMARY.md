# PR357統合M1のQA・本番配備・公開確認 — 2026-12-29

観測範囲PASS。run [52429373246](https://github.com/Koki-Minoda/badugi-app/actions/runs/52429373246)、main `b63837e23060b2e42651a873c44a4a01853e9d39` / push / attempt1。12:15:00 JSTにterminal SUCCESSを観測し監視終了。**新main全18QA成功＋実deploy成功（19jobs）**。PR24fの18PASS/skipと別証拠であり転記していない。

sourceは最終GETでもmainM1/treeae15113b…/parentsCF1+24f一致。`main-source-identity.json`参照。実deploy job162217652928のpreflight UTC03:13:16–03:13:21、backup03:13:21–03:13:50、配備03:13:50–03:14:30、health03:14:30–03:14:31の各stepが成功。backup source CF1→target M1/statusPASS、frontend/DB digestを保存した。backup所在地/原ログはprivateのみ。実restore訓練は未実施。

配備logにRelease identity verified=M1、masked prefixのdeployment complete文言を確認した。初期完全literal検出falseはGitHub maskによるもので、`deploy-evidence-analysis.json`で追加照合済み。独立GETはUTC 2026-12-29T03:15:02.256007+00:00、release.json/HTML mgx-releaseともM1、各HTTP200、health status=ok/env=prod/db=ok。buildTime `2026-12-29T03:14:02.364Z`。開始時公開はCF1だった。

| job | ID | 実Node / npm |
|---|---|---|
| core5-device-qa (android) | 162184765210 | v22.23.5 / 10.9.9 |
| core5-device-qa (desktop) | 162184765113 | v22.23.5 / 10.9.9 |
| quality | 162184765132 | v22.24.0 / 10.9.9 |

各jobの完了原ログ・限定抜粋・件数はruntime receipts / `runtime-and-test-summary.json`へ保全。これらのpatchを他jobへ一般化しない。旧D129のFAIL・取消由来aggregate、旧439 Nightly成功はM1へ転記しない。本監視は本番実対局Nightly/物理タッチ/長期安定を実施した証拠ではない。

監視担当のCI再実行・取消・dispatch・GitHub設定変更・merge・deploy起動0。実配備はCEO承認済み既存main-push workflowによる。DB/backup本体のdownload・復元、新研究/評価data消費0。実機#417、モデル正式採用/強度、Coach認定、学習効果、売上は本結果から認定しない。次のmain変更/最終公開確認はrootが担当する。
