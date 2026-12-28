# 12月28日・最小統合候補の実行継続

**最新現況: 17:22:32 JST** — [current-state overlay](CURRENT-STATE-20261228T082232Z.md)を優先。#284 Draft/HOLD、#681 CI未合格。以下の旧取得値は履歴として保持。

Status: RUNNING / CANDIDATE。各節に観測時刻を記載。完了・全Gate PASS・main統合の宣言ではない。

Human CEOの実行継続指示を受け、次の実装単位をsecurity修正とDraw observationのpot修正だけに絞った。既存#184/#679の作業を再利用し、MTTモデル・Coach・タイマーの別候補は混ぜない。scopeを小さくし、同一headで検証と別providerレビューを完結させる。

## 実際に作成した候補

- Branch: `codex/mgx-draw-pot-security-20261228`
- 固定head: `c598f93c8cc03b4907da75d8b4cff4f44414ebfe`
- base/main: `43959429993f9d6cc7a1c6369b1b185a37852d55`。公開releaseも12:24 JST取得時に同SHA。
- 6files、181追加/30削除。security4filesはe939701aと、pot2filesはbc52b855と完全一致。
- [mainとの差分](https://github.com/Koki-Minoda/badugi-app/compare/43959429993f9d6cc7a1c6369b1b185a37852d55...c598f93c8cc03b4907da75d8b4cff4f44414ebfe)。元PRのheadや既存dirty checkoutには変更しない。

期待する価値はD01/S01等の正規engine状態で、未回収のstreet betsを含むpot観測をCPUへ渡すこと。モデル強度・実EV改善を実証したとは扱わない。依存修正は開発用parserの既知advisoryに対応し、production lock58pathは不変。

## 同一headで完了した検証

Node22.24.0 / Python3.11.16。lint、build、ONNX build、tier1 **3018 PASS / 1既存SKIP**、safety **50/54/65/68**、parser security **11 PASS**、backend **138 PASS**、OSV full402/prod54 unique packageいずれもfinding0。コマンド/開始終了時刻/exit codeは[prechecks](continuation-evidence/prechecks.json)。過去6265db1bのCI結果はこのheadへ転記しない。

別コンテキストQMは開始chip−残stackを期待値にした35状態151assertionsを同headで成功。[原結果](continuation-evidence/draw-pot-security-independent-result.json)、[差分同一性](continuation-evidence/candidate-independent-review.json)。この子コンテキストは同providerであり、下記の別provider確認と区別する。

既存Claude CLI subscription OAuth / `claude-sonnet-4-6` にread-only、tools/MCP無効で固定差分を独立レビューさせた。[初回](continuation-evidence/review.md)の条件付き指摘を保全し、runtime実証とcontroller/engine固定sourceを追加して[再評価](continuation-evidence/followup-review.md)。再評価時のコードblockingは0。ただしsecurity説明docは同レビューの対象外で追加レビュー中。次streetでcollectedとlive betsは同時に正になり得るため、再評価F03の「相互排他性」という一般化は不正確。正しい根拠はmetadataが回収済みのみを保持し、別のlive betsを足すことと独立保存則検査であり、補足確認中。各receipt/hashは[manifest](continuation-evidence/manifest.json)。

12:52 JSTの[文書追加レビュー](continuation-evidence/doc-review.md)ではコードblocking0、文書blocking2/曖昧2。F03の誤説明も同providerが訂正した。文書レビュー内の`git diff --check`がCSS同一性を証明するという別の誤説明は採用せず、QMが実artifact hashで[追加照合](continuation-evidence/doc-review-evidence-addendum.md)した。旧3016はe939、今回3018はc598の保存rawで区別。Node24は今回headで新規3parser testsのみ実測し3/3 PASS、[receipt](continuation-evidence/node24-parser-receipt.json)を保存。全Node24製品品質とはしない。

文書のsecurity単独originと旧再現raw未保存の限界を明示する[修正patch](continuation-evidence/security-doc-provenance.patch)を作成し、c598へ`git apply --check`成功。**未適用**であり、文書指摘の正式closeや新headのGate完了とはしない。検証中sourceを変えずに修正をレビュー可能にした。適用後は新SHAを取得し、そのSHAで必要Gateを確認する。

## 進行中のブラウザー検証

既存workflowのspec/device/variant/実行件数を減らさず、ローカル専用server/SQLiteで実行中。外部一時wrapperはserverのlocalhost限定と再利用禁止だけを変更し、project/test名/行番号/件数のdiscoveryを照合した。sourceとserved release metaはc598f93c一致。非local接続を拒否し、production accountや既存研究データを使用しない。

最初にmobile WebKit、tournament、release-candidate、core5 desktop/android、dramaha、omahaの7系統を実行。さらに今回headに未実施の他workflow jobを確認する。旧headの成功を合わせて全workflow PASSとしない。最初の57test suiteは中間進行のみで、完了件数として集計しない。全体見込みは暫定3〜6時間、実測で更新する。

12:45 JST以降、WebKit **57/57 PASS（14.5分）**、portrait **6/6 PASS（11.4秒）**が実完了。Cash/MTT crosscheck12件はまだ進行中で、mobile job全体は未完。追加の未実施jobも含む全18QA scopeを普通のdetached Python実行へ組み込み、会話待ちとは独立して実行・証拠保存する状態にした。失敗時は後続を止めて原因確認し、blind retryしない。永続保存先はlocal `Codex/Artifacts/mgx-yearend-20261228/c598f93c/`、`full-workflow-report.json` が30秒ごとに状態を記録する。新Worker登録・新automation・remote CIを作成したものではない。ローカル18scopeが完了してもGitHub Ubuntu CIや実機PASSの代わりにはしない。

12:55:53 JSTに**mobile系統全体PASS**。内訳は上の57＋6に加えCash/MTT切替**12/12 PASS（10.3分、Android6/iPhone6）**、計75件。専有server解放後にtournament系統へ進行した。12:57:59 JSTの[全18scope進捗snapshot](continuation-evidence/local-workflow-progress.json)は3scope完了、残15scopeは未完。進行中のsuiteの部分成功をjob完了に数えない。

12:52:32 JSTにopen PRを再取得し、64件/Draft64、元snapshotから追加/消滅/head/base変更0を確認。[照合記録](continuation-evidence/current-open-pr-recheck.json)。12:52 JSTのremote main/public releaseはともに43959429。各候補branchを公開版へ反映したとは報告しない。

## 実機と費用の実際の停止線

物理iPhone16/iOS27.2.1の既存CoreDevice経路に照会できたが、Safari WebDriver sessionはアプリへnavigateする前にHTTP500接続失敗。アプリ検査0、実指操作0。#417のフリーズ再現でも解消でもない。[公開用アクセス要約](continuation-evidence/physical-access-public-summary.json)。端末設定・pairing・通常profile変更なし。生の端末識別子は内部localのみ。既存承認済み物理接続経路が利用できることが次の解除条件。

MGXはPUBLICで、現workflowのstandard Ubuntu runner computeが無料である条件は公式資料とrepo設定で確認した。一方artifact容量・account全体の課金なし条件は未確認。追加GitHub CIは起動せず、既存artifact証拠を削除したり必須uploadを無効化したりしない。口座単位の利用通知/過去請求はMGXへ帰属させず、財務原本と詳細はCompany OS内部localにのみ保全。

main統合・配備・モデル正式採用・顧客連絡・PR close・branch削除は実施していない。既存の承認範囲内の実装と検証は継続し、未完GateをPASSにしない。

## 研究保存44件＋#456の実復元

D44件＋C#456、計45 committed headsを保全。既存#508 bundleは#508自身＋D祖先33件＝D34件に再利用し、追加362040bytesのbundleで残D10件＋C#456を保存した。隔離bare repoへmain→既存508→追加bundleの順で実importし、45head/45全tree、442file参照/194unique blobのSHA256とbytes一致、fsck成功。LFS pointer/submoduleは選択45headで0件。元main/dirty/元snapshot/既存bundle不変、network fetchと新実験0。

[復元手順と保全manifest](research-preservation/RESTORE.md)。採録後の相対パス指定検証でverifierのパス解決不具合を発見し、入力を絶対化して修正、同じ45headの再検証を成功させた。[初回失敗と修正後結果](research-preservation/integration-verification.json)を残した。未commit/ignoreされた研究成果や外部評価データ・checkpoint本体の全保存ではなく、PR close/branch削除の承認でもない。

## 17:22:32 JST 現況追補（旧記述より優先）

[時刻付きcurrent-state overlay](CURRENT-STATE-20261228T082232Z.md) / [全65件JSON](CURRENT-STATE-20261228T082232Z.json)。open65（元64＋security-only#681）、Draft64/Ready1。元64の現分類はA2/B12/C2/D44/E4/F0/未分類0、追加681はA1。#284はDraft/HOLDへ変更し、live slot24 potと参照Python drawhistory・active model来歴未固定を解除Gateとした。#681 headc1a023abはReadyだがCI未合格、取得時qualityとmobile-webkitに実FAIL、他4QA進行中。quality単独再実行API要求はrun進行中の403で拒否され追加実行0。main/release43959429、今回main統合/配備0。旧Ready/進行中/A3表記は各節の取得時点に限定し、現在判断へ転記しない。c598 localは15/18でHOLD停止、#417実機接続未成立。これは最終報告ではない。
