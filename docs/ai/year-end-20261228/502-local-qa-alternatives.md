# 結合候補の未完CIとローカル代替可否

対象head `6265db1bb30deb32ea30e95c8ad2ccb7e8db916c`。
2026-12-28、Codex Developerによる読取整理。未実行項目をPASSとしない。

## 停止と費用

rootが公式billing資料とGitHub billing usageを確認したが、実読取は404/権限不足で無料枠残量・従量額を取得できなかった（root証跡 `/tmp/github-billing-error.log`）。追加費用0円を証明できないため、既存CIも停止。既に起動したrunの実費も未確認であり「0円」とは断定しない。scope refresh、予算/設定変更、追加CI起動は実施しない。

[結合CI52212862067](https://github.com/Koki-Minoda/badugi-app/actions/runs/52212862067) はcompleted/cancelled。
取消前10success/7進行/failure0、最終10success/8cancelled/1failure。

- SUCCESS: quality、dependency-security、backend、learning-qa、p2p-qa、history-qa、cash-playability-qa、stud-razz-qa、chinese-qa、nlh-qa。
- 未完→cancelled: tournament-qa、release-candidate-browser-qa、dramaha-qa、core5-device-qa(android/desktop)、mobile-webkit-qa、omaha-qa。
- core5-qa: 取消されたmatrixを集約し `SHARD_RESULT: cancelled` によりFAIL。新たに検出した製品回帰ではない。
- deploy: API結論はcancelled（skippedではない）。stepsなし/実行なし。既存if条件もnon-main branchからのdeployを拒否する。本番変更なし。

解除条件: 既存契約・無料枠の証拠により当該実行で追加課金なしと確認できること。新しい支出承認を前提にしない。現mainは今回のsecurity修正未統合なので、main共通2dev advisoriesは残る。候補headでaudit0とCI security SUCCESSまでを確認した。

## ローカル代替

Macには当該PlaywrightのChromium1194/WebKit2215 executableが存在した。03:16 UTC頃の読取でport3000/8000のlistenerなし。ただし開始直前の再確認が必要。ここでは追加browser実行を開始していない。

以下は既存repoコマンドでの実行が技術的に可能。Node22、隔離SQLite/backend、同じbuild/head、同じ試験データを用いる。`scripts/ci/run-with-backend.sh` は既存service再利用を拒否するが、一般Playwright configはport3000の既存serverを再利用できるため、別作業のserverを検査対象に混ぜない。Vite proxyは8000固定なので、backend_portだけ変更して誤接続しない。

| 未完job | 既存ローカル経路 | 制約・未確認 |
|---|---|---|
| tournament-qa | `npm run test:tournament:resume`、`npm run test:tournament:review`、`bash scripts/ci/run-with-backend.sh npm run test:tournament:pr-e2e` | 実大会全field fixtureを省略しない。ローカルbackend Python3.11環境はこの結合worktreeでまだ準備/検証していない |
| core5-device-qa 2shards | `npm run test:core5:pr-e2e` と `MGX_ALL_LIVE_CASH_QA=1 MGX_ALL_LIVE_CASH_HANDS=10 MGX_ALL_LIVE_CASH_DEVICES=desktop` または`android`で既存all-live spec、workers1 | 全公開種目10handsと端末shardを保持。短いsubsetではCI gateの代替にならない |
| mobile-webkit-qa | `npm run test:tournament:webkit` → portraits config → mobile-crosscheck config | Mac WebKit自動操作であり物理iPhone Safari/PWAのタッチ検証ではない |
| release-candidate-browser-qa | 既存Beginner/Pro production-runtime specs、release-candidate/phase configs | `MGX_EXPECTED_SERVED_COMMIT`を同headに固定。E2E_APP_URLをlocalに固定し公開版と混ぜない |
| dramaha-qa | `bash scripts/ci/run-with-backend.sh npm run test:qm:dramaha-release` | 6variant/device matrixを保持。既存workflow注記でtest本体約27分 |
| omaha-qa | `bash scripts/ci/run-with-backend.sh npm run test:qm:omaha-release` | 5variant/device matrixを保持。今回CIはbrowser install段階で取消、gameplay未完 |

Macで実行した結果はUbuntu24.04 GitHub runnerの同head CI完了とは別の証拠。ローカル代替でpipeline必須条件を無断免除しない。物理実機、実MTT publicMtt producer、独立モデル強度、学習契約はこの表の試験でも満たされない。
