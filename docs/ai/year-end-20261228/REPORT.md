# ENISHI-LAB 年内PR収束・役員改善実行報告 — 2026-12-28

> 最新の統合・配備段階は [実行進捗](MERGE-PROGRESS-20261228.md) を参照。下記の取得値は各時点の履歴。


**最新現況: 17:22:32 JST** — [current-state overlay](CURRENT-STATE-20261228T082232Z.md)を優先。#284 Draft/HOLD、#681 CI未合格。以下の旧取得値は履歴として保持。

Status: CANDIDATE。Codex実行担当の集計。既存ClaudeのChief本文は別の限定要約と独立内容レビューを参照。これは12/28着手成果であり、12/31最終報告・Gate-7 Final Acceptanceではない。

**16:25 JST 統合実行:** CEOから検証・独立レビュー完了対象のmain統合まで明示委任を受領。既存#284を再利用し、最終head467d7cb3へ通常mergeで更新、同head基本QAと別providerレビューを完了（code/doc blocking0）。Draft解除、GitHub全QAを実行中。[現在の統合記録](PR284-INTEGRATION.md)。main統合/配備はまだ0。mainに連動する既存自動本番配備の範囲だけCEOへ確認中。古い準備head/元snapshotを現在headに置き換えて解釈しない。

**12:43 JST 継続実行:** CEOの一任指示を受け、security＋Draw potだけの6file候補c598f93cを作成。同headでtier1 3018pass/1skip、backend138、parser11、safety50/54/65/68、build/lint/auditを実行した。別provider Claudeのコードレビューを実施し、同headの全量browser QAを開始。旧headのCI成功は転記しない。実機接続はアプリ起動前にblockedで#417未解決。詳細と実証/未実施の区別は[継続実行記録](EXECUTION-CONTINUATION.md)。以下の旧head結果はそのSHAの履歴証拠として残す。

## 1. CEO向け総括

未統合64PRを全件取得し、重複なくA〜F分類、未分類0の台帳と依存/次行動/解除条件を作成した。独立QMが元64件に1990項目照合、欠落・余分・重複0を確認。分類しただけで統合完了とは扱わない。

#502の必要4fileを現mainへ実際に分離し、main共通のdev依存脆弱性2件を修正、結合候補6265db1bを作った。Coach #298の自己review空白回避を再現し、純Gateのみ別branch3328a31cで修正。#284 pot修正bc52b855、#430 MTT wait修正69ab348dも現mainへ分離・回帰/独立QMを実施。実装者と別コンテキストのQM確認済み。#508は93file一括統合を行わず復元bundleと分離manifestを作成。#507顧客資料、研究/HOLD/30万条件、CEO学習案、費用/利用条件資料も作成した。

main統合・配備・モデル採用・顧客連絡・既存PRclose/branch削除・未使用評価データ消費は各0。既存定期Chief日次枠は本日朝も上限失敗していたが、今回CEOの明示承認を受け実行modelだけgpt-6.1-solへ変更・再読取した。次回実行成功は未確認。

## 2. PR総数と対応状況

取得完了2026-12-28 02:46 UTC前後、最終全件再取得 **2026-12-28 16:22:32 JST**。open64、Draft63/Ready1、追加/消滅0、head/base変更は#284（既存PR更新）。[現在の全件照合](integration-284-20261228/current-open-prs.json)、[12:52の履歴照合](continuation-evidence/current-open-pr-recheck.json)。今回新規PR作成0。独立branchesは元PRと重複計上しない。

| 状態/方針 | 件数 | 意味 |
|---|---:|---|
| 今回対象から統合済み | 0 | 実績。過去merge済#509はこの64件に含めない |
| A 統合候補/優先統合 | 3 | #502/#430/#284。検証・review完了後のmain統合は委任済み、各Gateは未完。モデル正式採用は別 |
| B 部分採用 | 12 | #263/#265/#297/#298/#300/#304/#322/#348/#350/#353/#357/#408 |
| C 代替・統合済み | 2 | #493全delta採用済、#456制御差分は#509採用済で研究残を保全 |
| D 研究保存 | 44 | #508等。研究完了・全原本完全保全の宣言ではない |
| E 保留 | 3 | #266Windows条件、#281学習劣化、#283実controller評価 |
| F 終了候補 | 0 | 不要と断定する十分な証拠を得た対象なし |
| 未分類 | 0 | A〜F合計64、PRごと一分類 |

全件のhead/base/main差分・競合・CI・依存・担当・未確認・年内見込みは [PR-INVENTORY.md](PR-INVENTORY.md)、機械可読版 [pr-inventory.json](pr-inventory.json)。個別値は本文の旧状態より取得SHAを優先。

元台帳のsnapshotは保全manifestの参照元として不変に保持する。#284は現在6file/head467d7cb3/同head CI52244822910へ進んだため、現在値は[統合記録](PR284-INTEGRATION.md)と実PRを優先。旧headのテスト成功を最終headへ転記しない。

## 3. 優先PRの変更・検証・レビュー・残課題

| 対象 | 実際に進めたこと | 検証と残課題 |
|---|---|---|
| #502/#501 | 旧head8a441faa、1ahead/11behind、4file360行を現mainへ分離。依存修正との結合head6265db1bをremote独立branchへ保存 | 同SHAローカルMTT8、security11、audit全402/prod54両0、tier13016pass1skip、safety50/54/65/66、lint/build成功。独立31assertions/257合成観測成功。GitHub standard QAは10success/8cancelled/1取消由来aggregateFAILで未完。無料枠の課金なし証拠を取得できず停止。MTT8自体はworkflow未接続でローカル実施のみ。現main publicMTT/paidTransition producer不在、実controllerbridge/学習契約/強度/正式採用は未完 |
| #679 security | parse5 8.1.1、selector-parser7.1.8の最小dev overrideとregressionを作成e939701a。結合6265へ採用 | production lock58path完全不変（OSV54uniqueとは定義別）、Node22互換/独立11成功。旧FAIL/cancelを保全 |
| #508 / D44 | 現82ahead/81behind・93file・競合を取得。218362byte既存bundleをD34件に再利用し、362040byte追加bundleで残D10＋#456を保存 | 隔離bare repoで45head/45全tree・442file参照/194blob一致、fsck成功。[保全と復元手順](research-preservation/RESTORE.md)。元main/dirty/研究作業不変、学習/collectionなし。未commit/外部研究原本全体の完全保全や一括採用ではない |
| #417/#509/#456 | 公開main43959429一致、#509採用と#456buffer4file同blobを独立確認。実際の物理iPhone16サービス照会に成功、Safari session作成も試行 | Safari接続はMGX navigate前にHTTP500で失敗。アプリ検査/実指操作0、#417open/blocked維持。12/21のscripted DOM証拠と分離し、今回のアクセス失敗をアプリfreeze再現や解消としない |
| #298/#295 | 旧純Gateで同一担当名の末尾空白を使う自己review回避を再現。2fileだけ3328a31cへ分離しtrim比較と8回帰を追加 | before3新規回帰fail→after28pass、独立28pass、lint/build。runtime接続・実人間識別/証拠真正性・同SHA CI・戦略認定は未完。正式Coach0/4という最新取得記録を維持 |
| #123/#304/#350/#357 | v1完成条件、履歴→Replay→Drill/保留Gateへの貢献を対応付け。競合/旧baseを分離対象として記録 | 学習ループ完成/実機/ユーザー価値/戦略根拠の認定は未完。#304はUIとworkflowを分けるB、#350競合B、#357親#349を確認後B |
| #284/#184 | 元2fileをbc52b855へ分離後、既存PRを最終467d7cb3へ通常mergeで更新。security/docを含む6fileで元履歴保全、Draft解除 | 最終headでtier1 3018pass/1skip、安全50/54/65/68、parser11、build/lint/ONNX成功。独立35状態151検査と別provider code/doc0。CI52244822910は進行中。モデル契約/実EV/物理確認は別Gate |
| #430/#433 | 元4fileを現mainへ分離69ab348d。MTT180ms、Cash450/Board380保持。unit5とsafety50/54/65/66、build/lint成功 | 独立16assertions+unit5。local production buildのSHA一致、45entrant開始callback2.7ms/firstHand12ms/firstHero720ms/pageErrors0（単発Chromium）。実機readability/長時間切替/sameSHA CI/securityは未完 |

全候補のSHA/branch/compare/CIは [candidate-evidence.json](candidate-evidence.json)。正式GitHub review投稿0、子コンテキストQMは [qm-review.md](qm-review.md)。独立性の制約も同報告に記録。

## 4. AI役員別成果と未完了

[EXECUTION-TRACKER.md](EXECUTION-TRACKER.md)で「候補」「引受」「着手」「作成/検証」「独立確認」を分離。AI-001/002は登録active、CTO/CMO/CFO/Legalは未登録。新役員を登録したり肩書だけで稼働実績を作らない。既存Developer/QM責務と調査文書担当が本セッションの実作業を引受済み。

Chief: 全体集計と欠落検査、既存Claude実生成を実施。自由生成2稿はevidence逸脱を独立検出して不採用、原本保全。限定要約を別生成して独立確認対象にした。生成/保存/配送/定期成功を分離。Developer: #502/security/Coachの変更branch、#284最終PR更新。QM: 差分・合成特性・security・台帳の独立確認と最終head別provider review。CIO観点: 研究来歴/HOLD/費用/停止線、45head実復元。CMO観点: #507公開SHA更新と5名計画。CFO観点: 請求1件のみ確認、月間合計未確認。初回CIは費用確認不足から取消したが、追加調査でPUBLIC標準runner/通常artifact/cache10GB固定の無償条件を確認し、全社請求未取得を今回CIの一律停止へ拡張した判断を修正。最終#284 CIを再開した。全口座のActions請求0を確認したとはしない。Legal観点: 公式15出典、採用版/実account条件未確認。

## 5. MGX v1完成への進捗

完成条件の正本は[#123](https://github.com/Koki-Minoda/badugi-app/issues/123)、限定Coachは[#295](https://github.com/Koki-Minoda/badugi-app/issues/295)。本実行は品質Gateの欠陥を除き、履歴/練習PRの採用範囲を狭めた準備。公開プレイ機能・完成Gateを増やしたとは数えない。残る優先は実機安定/Cash-MTT、v1 Play/UI、根拠付き限定Coach・学習ループ、重点種目実controller評価。全37種目拡張や研究実験本数を完成指標にしない。

## 6. 研究・CEO競技学習・顧客検証

[研究/学習資料](mgx-research-and-learning.md)に#515/#517/#518/#619〜622を整理。Labは#676等まで進行しており同作業を重複起動しなかった。既存30万学習環境ベンチ、known HUのコスト外挿、数値15万pair（actualHands0）を実controller独立30万評価と分離。独立評価の来歴/用途/未開封/排他予約/凍結設計/資源/停止条件を準備したが新runなし。

CEOはBadugi/2-7 TDを優先する既存認定教材/手動reviewによる初期測定と理由→次演習→再テストの最小票を用意。本人の学習時間/成績/効果は未取得。顧客は[#507資料](mgx-customer-validation-507.md)で開始/対局/履歴/復習/再利用を確認する5名計画、質問/観察/記録/判断基準/同意削除案を準備した。顧客試用・連絡・価格確定は未実施。AI強度と本人上達と売上を別指標にした。

## 7. 12/31までにできる範囲と根拠

全件の一次方針・阻害・次担当役割・次行動は今回作成/独立照合済み。12/31に新規PRとhead/CI/main/releaseを再取得し、状態を更新して最終分類を確定する。必要な4file分離・依存修正・純Gate修正は実装済み。#284の最終head検証・独立reviewとGitHub QAへ進み、委任された通常mergeを順次実行する。公開repoの無償条件を対象workflowで確認しCIを再開した。設定変更で日次枠を準備したが次run成功を保証しない。研究保存/代替採用の根拠を明示し、統合不能も理由を残す。

全PR統合、MGX v1全Gate、物理原症状解決、Coach認定、30万実controller独立評価、初見5名実施の年内完了を裏付ける証拠はない。期限のためGateを省略しない。

## 8. 1月への持越し案

#417実タッチと原因特定、#430/#284/#304等最小採用、#295の真正な独立review/evidence接続、実controller MTT producer、来歴適格化後の30万評価、顧客試用と学習測定、総事業費実績を持越す可能性が高い。理由は実機アクセス・人間戦略review・未接続契約・実account/記録欠測であり、実装者側の残作業をCEOへ押し付けない。既存研究ロードマップの2〜3月工程を無断前倒ししない。2027-01-08の残課題再点検を提案する。

## 9. CEO承認・判断

承認/実行済み: 日次実行model限定変更を適用し、model/updated_at以外不変を確認。追加で、検証・独立レビュー完了対象のmain統合までCEOが明示委任した（merge実行はまだ0）。通常mergeの再承認は求めない。現在の回答待ちはmainに連動する既存自動本番配備の追加作用1点。

費用: GitHub account billing読取のHTTP404/user scope不足はそのまま。対象PUBLIC repo/standard Ubuntu/通常artifact/cache10GB固定に適用する無償条件は別途確認し、今回PR CIを再開した。新規課金設定操作/契約0、全口座の当月請求額と旧run実額は未確認で、MGXへ誤帰属しない。予算増額は提案しない。

後続の判断資料: #493/#456のclose可否（採用根拠・研究保全先確認後、branch削除は不要）、5名試用の外部連絡担当/対象・日程/保管責任者/削除窓口/録画、利用可能な既存学習・契約記録の所在が解消できない場合の最小指定。追加費用案0。

#502/Coach/モデル採用の未完Gateを省略した受入要求は行わない。#284のmain統合は委任済み条件に従いMGXのprotected checks/全QA/独立reviewを確認する。[verification-status.md](verification-status.md)のWEを含む初期17項目を全PASSとはせず、WEのRuntime/本番品質やモデル採用まで承認されたとはしない。

## 10. 出典・成果物・保存状態

- 全PR: [#678](https://github.com/Koki-Minoda/badugi-app/issues/678)、[台帳](PR-INVENTORY.md)、[最終再取得](final-pr-recheck.json)、[独立検査](inventory-independent-check.json)、[read-only検証スクリプト](verify_snapshot.py)。
- 実装: [#501](https://github.com/Koki-Minoda/badugi-app/issues/501)、[#502](https://github.com/Koki-Minoda/badugi-app/pull/502)、[#679](https://github.com/Koki-Minoda/badugi-app/issues/679)、[結合CI](https://github.com/Koki-Minoda/badugi-app/actions/runs/52212862067)、[準備報告](502-preparation.md)、[ローカル代替可否](502-local-qa-alternatives.md)。旧失敗/cancel evidenceも保存。
- 研究保存: [#508](https://github.com/Koki-Minoda/badugi-app/pull/508)、[manifest](508-preservation-manifest.json)、[bundle](pr508-relative-to-main.bundle)。
- 品質/製品: [#417](https://github.com/Koki-Minoda/badugi-app/issues/417)、[#509](https://github.com/Koki-Minoda/badugi-app/pull/509)、[#123](https://github.com/Koki-Minoda/badugi-app/issues/123)、[#295](https://github.com/Koki-Minoda/badugi-app/issues/295)、[QM](qm-review.md)。
- 公開版: [release.json](https://mgx-poker.com/release.json)、commit43959429（取得時の一致）。
- 会社資料: canonical OS `04_Operations/SPRINT-REPORTS/CANDIDATE/CHIEF/year-end-20261228/` の役員/運用/費用/規約/Claude本文・品質レビュー。財務詳細と全local worktree一覧は内部localのみ。会社方針・Knowledge/Decisionへ自動昇格しない。

既存canonical各repoはdirty、MGX155worktrees中50dirty、WE136中14dirty、OS6中1dirtyを初回確認。取得後に作成した本タスクworktreeは別増分。元変更・研究資産を保全し、専用worktree/branchへ新成果物だけ保存。remote mainはMGX43959429、WE cdd15c46、OS0903cb0。local HEADと取得日時/参照先をOS evidenceに記録し、旧localや同期mirrorを現在mainとして扱わない。保存/commit/remote反映とmain/公開/配送は別々に最終確認する。

## 17:22:32 JST 現況追補（旧記述より優先）

[時刻付きcurrent-state overlay](CURRENT-STATE-20261228T082232Z.md) / [全65件JSON](CURRENT-STATE-20261228T082232Z.json)。open65（元64＋security-only#681）、Draft64/Ready1。元64の現分類はA2/B12/C2/D44/E4/F0/未分類0、追加681はA1。#284はDraft/HOLDへ変更し、live slot24 potと参照Python drawhistory・active model来歴未固定を解除Gateとした。#681 headc1a023abはReadyだがCI未合格、取得時qualityとmobile-webkitに実FAIL、他4QA進行中。quality単独再実行API要求はrun進行中の403で拒否され追加実行0。main/release43959429、今回main統合/配備0。旧Ready/進行中/A3表記は各節の取得時点に限定し、現在判断へ転記しない。c598 localは15/18でHOLD停止、#417実機接続未成立。これは最終報告ではない。
