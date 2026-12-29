# Nightly52434230698後の独立運用判定

**9779候補のコード回帰は未証明。一方、現public incident/release Gateを未達のままM2自動配備へ進めることは支持しない。** 既存範囲で公開済みM1のfull Nightlyを先に確認する順序を推奨する。QMはread-only確認のみ、新test/provider/GitHub操作0。

## 失敗とsourceの分離

現runは03:42:59Z terminal failure、7QA=5success/2failure（live-product source/public不一致guard、Hidugi desktop browser/API502）、notifier追加failureで全8jobs=5success/3failure。notifier metadataの「Production QM failed; updated issue #291.」は既存workflowのcore.setFailed経路と一致する。通知job失敗はもう1つのゲーム回帰と重複計上しない。元run/個々のFAILは保存する。

run sourceはM1b63837e、Hidugi開始時servedはCF1cf1b822。途中にM1配備が重なった。9779は未統合/未公開のため、このrunだけで9779変更の新回帰を証明できない。7console502とPOST batch502×1/GET stats502×6は実際のAPI失敗で、ゲームルールassertではない。10行のmetadataだけで「10hand QA成功」ともしない。API要求ごとの時刻・当時のserver identity・POST保存成否は不明、配備が原因とも無関係とも確定しない。現在のM1 health okは当時のPOST成功やデータ保全を証明しない。

候補9779のsource review/全18PR CI/限定3×100hand QAは成立している。しかしそれは現在本番の失敗をPASSへ補完する証拠ではない。#291と#296、原因/POST成否/旧QA accountのcleanup・影響範囲の未確認は保持する。実顧客データの損失や継続的API障害の兆候が見つかれば通常作業をblockし、既存障害・承認境界で扱う。

## 既存規約による順序の制約

固定9779で不変の `docs/testing/MGX_PUBLIC_GAMES_QM.md`:44–51は、missing case/P0/P1でreleaseをblockし、修正後full matrixを確認するまでincidentを閉じないと規定する。workflowのnotifyも「later full pass」まで#291を保持する。本番API失敗を現public未達incidentとして残している間、healthだけで解除して無関係なM2を先に自動配備するのは、このrelease Gateを自己免除する危険がある。通常main/auto prod委任は未達品質Gateの免除・障害リスク受容へ自動拡張されない。

同docの古いmanual deployment表現は、現deploy workflowのmain push経路とHuman CEOの明示委任で更新された運用に従う。古い表現を理由に既委任を撤回するものではない。反対に、incident ruleの免除まで承認されたという証拠もない。日付付き過去PASS報告や初期server setup例を現時点の合格/直接SSH変更権限にしない。

### 支持する既存経路

1. 終了した現run・artifact・時刻/各SHA・#291再open/comment8173272533を保全。現在API/公開M1・QAアカウント/POST影響の安全なmetadataをtriageする。個別failed job rerunや古いCF1部分PASSの転記はしない。
2. **公開済みM1に対する既存full7QA Nightlyを1回**、fresh source/public identity・API health・repo/既存費用条件・active run/配備なしを確認して実施する。これは未配備/混在CF1状態を再現するretryではなく、配備済みM1という変更済み条件の通常post-M1検証。rootは実行中の別配備/dispatchを重ねず、入力/範囲/Gatesを変えない。7QAとnotifierを含む全runの実結果を再確認し、#291のlater-full-pass条件を満たすか判断する。未実施をPASSにしない。
3. M1でfull gate成立後、fresh main/base/head9779/CI/threads/protection/backup・rollback経路・公開/API状態を再照合して、既委任の通常M2 mainmerge/auto deployを順序化する。現HTTP/P0/P1継続・source乖離・未確認rollback等があればblockする。
4. M2配備後は実mainの全QA/配備成功、release/HTML/meta/health等の実SHAを確認し、**既存ProductionNightly full7QAを1回**新しい公開SHAに束縛して確認する。M1の成功をM2へ転記しない。このpost-M2検証も通常の既存経路であり、設定/モデル/予算変更ではない。

M1 full passが成立する前のM2 auto-deploy先行案には条件付き支持を出さない。追加の一部smokeだけやAPI healthだけでは既存full incident Gateを代替しない。上記はHumanへ中間QA/debug/免除を求めず、AIが既存経路で完了させる順序である。

## full Nightlyと承認境界

現workflowは6job定義のうちlive-ai-telemetry standard/pro matrix2を含む計7QA、別notifier1。全公開scope・WebKit・Chinese・live product・telemetry両tier・tournamentを保持し、failed jobだけの再実行/範囲縮小/skip追加をしない。新runのsource/public/開始終了・各jobとcase・notifierのissue作用を検証する。full passで既存notifierが#291を閉じても、過去POST保存成否や根本原因を解明済みとは記載しない。

既存workflow_dispatchを使う単発post-deploy QAは、元から存在する運用検証とuserの実行指示/既委任内と判断する。既存のQA test account/cleanupとissue通知の作用はあるため「本番read-only試験」とは呼ばず、実顧客への連絡/本番アカウント操作へ拡張しない。別providerの新source実装レビューを要するコード/設定変更は今回行わない。失敗/不一致時は自動retryせずblockし、旧POSTの無権限再送も行わない。

sharedlock案2e5/#297・probe2aecのprovider未達は未解除。新prod設定、承認/規約、料金/契約、モデル正式採用、未使用研究データを扱う権限は追加しない。運用順序による一時的な非重複は恒久排他の保証ではなく、#296は残る。

## 参照

- [失敗run52434230698](https://github.com/Koki-Minoda/badugi-app/actions/runs/52434230698)
- [#291 comment8173272533](https://github.com/Koki-Minoda/badugi-app/issues/291#issuecomment-8173272533)、[#296](https://github.com/Koki-Minoda/badugi-app/issues/296)
- 現workflow `.github/workflows/production-live-nightly.yml`:4–15/167–195/239–335
- 現public QMルール `docs/testing/MGX_PUBLIC_GAMES_QM.md`:44–51
- OPS004 §2(5)/§7/§9/§10、FRC Section2（同じ失敗の盲目的retry/validation未修正/非冪等POST再送を禁止）
- hidugi-progress-safe-metadata.json / hidugi-safe-failure-correlation.json / limited-artifact-download-receipt.json / terminal-summary.json / notify-failure-safe-metadata.json

raw/private URL query・token・account・DB・cardsは読取/公開を拡張しない。source/public/時刻/metadataの取得元と限界を保持する。
