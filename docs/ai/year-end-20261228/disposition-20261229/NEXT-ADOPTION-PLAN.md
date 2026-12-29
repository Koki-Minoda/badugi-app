# 次の必要差分採用 — 2026-12-29

57件はclosed verified、残5件は297/300/304/350/357。細分化した必要部分だけを扱う。code候補のsourceはreview-only branchesへguardedpush・remote同SHAを確認。新規PR0、本番設定変更0。

1. **357**: current24fの同head全18QAを満たしてから通常merge。既存qualityは実成功、残scopeは未完。旧D129の実FAILは保全。newmainの18QA/deploy/publicは統合後別確認。
2. **350へ最小履歴/復習6fileを集約**: history46d66201（300のoverlay自身ID＋同HAND_END履歴、304のcanonical参照1行）とreplayc6fa0091（Badugiの未認定legacy推定抑制とrender回帰）を、357統合後の実mainから再構成。ファイル競合/新保存形式なしを独立設計確認。最終SHAでlocalQA/別provider/全CIを揃える。旧350のnewtable/Practice置換・旧304のdialog等は採らず保存。採用先350を実証後に元300/304提案を整理する。
3. **297**: 旧dispatch-only/push不可を採らず、mainpush/dispatch/18QAを保ったdeploy job+nightly共有lock。single pending案13294は新crossworkflow pending取消でHOLD、両queue:maxの2e5fへ是正。localactionlint未対応FAILは不変保持（新必須Gateへの自己昇格もPASS/N-A化もしない）。既存必須Gate＋GitHub本体解析による確認経路を独立査定したが、実native解析/全CI/実scheduler同時動作と本番設定承認は未完。採用前に具体的影響/rollback/残Gateを揃えてHuman CEOが設定範囲を判断する。通常code統合の前回承認を設定変更へ拡張しない。

Review-only sources: [history46d](https://github.com/Koki-Minoda/badugi-app/commit/46d662015e57eb8a4611919bdddcc2f2066cf60c) / [replayc6fa](https://github.com/Koki-Minoda/badugi-app/commit/c6fa0091450772c74137acc80ae8206a54a63ad7) / [lock2e5f](https://github.com/Koki-Minoda/badugi-app/commit/2e5f34bbbdb275e2bb5b2272bbbc41c36382ff74)。候補公開はapp公開/配備/採用の証明ではない。

GitHub仕様の正本: [concurrency](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency)。queue:maxは最大100pending、待機開始順FIFOでdispatch順保証ではなく、100件満杯の新規はcancel。outer main/ref既存singleは変更しない。actionlint最新stable[1.7.12](https://github.com/rhysd/actionlint/releases/tag/v1.7.12)はこのqueueを認識しないことを実確認。待機中の配備/既存source/夜間QAを勝手にcancelする新処理は作らない。

[CF1の顧客claim追補](cmo-cf1/507-CF1-CLAIM-ADDENDUM.md)は現在公開の3mergeのみを扱い、新候補を実装/公開済みとしない。顧客接触・価格・広告・研究評価・モデル/Coach正式認定0。
