# queue:max候補の検証経路：独立見解

2026-12-29、QM read-only確認。対象は新max候補を採用する前の検証設計であり、未通知の最終SHAを承認したものではない。actionlint実行・CI起動・設定反映はQMでは行っていない。

## 判定

**条件付きで妥当。** MGXの実AGENTS、README/package、既存.githubとdeploy検査、Company OS L0/OPS-004に、actionlintを必須検証ツールとする規定は今回の検索では見つからない。既存MGXのlint/build/deploy static/18QAを変更せず、新たな補助診断であるactionlintの `unexpected queue` FAILを保存したまま、GitHub本体のworkflow解析と既存必須PR CIを通す経路は、必須Gateを削除する変更ではない。

根拠は[MGX AGENTS](/Users/koki/Documents/Codex/Projects/badugi-app/AGENTS.md)の「変更範囲に合わせて選ぶ」と未実施PASS禁止、[OPS-004](/Users/koki/Documents/Codex/Projects/enishi-lab-os/04_Operations/AUTONOMOUS-IMPLEMENTATION-GOVERNANCE-v0.1.md) §2(5)未達自己緩和禁止/§3(7)受入証拠計画/§7証拠成熟度/§9実API契約である。WE AVGPはWE固有のBot/DB等の17項目を含むため、MGXにactionlint必須を新設する根拠としては扱わない。WEへの変更・提出を行う場合のAVGP義務を今回免除する意味でもない。

## 必須条件と限界

- actionlintの失敗は実FAILとして原log、version、対象SHA、公式queue仕様とともに保存する。PASS/N-A/修正済へ変更しない。rootの「latest stable1.7.12も未対応」という公式照合はroot実測の出所を付け、QMがツール更新試験を実施したと記載しない。
- 新最終headで公式構文と両側queue:maxの静的7回帰を確認し、実GitHubがsyntaxを拒否したら停止する。既存18QAのskip・削除・失敗無視を認めない。PRdeployskipは既存条件に基づく想定結果で、本番検証成功ではない。
- GitHubの実workflow生成と18QAは、公開サービスが構文を受理し既存QAを実行できる証拠。schedulerに実際の複数待機を作って未取消・FIFO・100上限を観測した証拠とは区別する。OPS004§9の並行/実契約は、今回確認できる部分と未観測部分を受入資料へ残す。
- settings候補はDraft/CIまでの通常開発範囲。本番排他設定のCEO承認、最終固定SHAの別providerレビュー、必要CIは引き続き未完Gate。承認前のmain統合・設定反映を許す判断ではない。
- tool互換制限とproduct/サービス契約の不具合を区別することは妥当だが、「全検査成功」「すべての並行動作検証済み」とまとめない。未観測の本番挙動を規約上の例外として受け入れる必要がある段階では、AIが自己承認せずCEOへ具体的根拠と限界を示す。

公式仕様は[GitHub concurrency](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency) と[workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#jobsjob_idconcurrency)をQMが2026-12-29に実読取。queue:maxは両levelに記載、canceltrueとの併用は禁止、最大100pending・超過取消という限界がある。
