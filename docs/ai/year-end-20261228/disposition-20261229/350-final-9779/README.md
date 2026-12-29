# PR350 最小7ファイル・固定9779のレビュー証拠

既存PR350を再利用し、実main M1 b63837e2へ旧履歴を保って通常mergeした。main比7fileだけを採用候補とする。
既存remote branchは977959822a8effe935ad4ec64a3ea28f5d718bddへguardedpush・照合済み、Readyへ更新。
同sourceのlocal17commandは全exit0、独立QM/別provider code/design blocking0。新全18PRCI52430747292と100hand限定3caseは**まだ未完**。
M1自身の18QA/配備/public確認も別の未完工程であり、次main統合を先行しない。

## 必要差分と未採用範囲

history4file（overlay自身ID/HAND_END・canonical表示参照）、Replay安全2file（canonical badugi/D03・欠損/未知/競合labelの未認定legacy推定を保留）、既存履歴検査入口1行。
旧table/Practice/modalを一括採用せず、元300/304は採用先の統合証拠後に整理する。branch/研究Evidence/旧sourceは保持する。
認識済み他variantが同indexへ混在し得る既存legacyリスクは残り、varianttagが内容まで保証すると拡大しない。

## 証拠

- [実装・before/after・範囲・戻し方](REPORT.md)、[不変候補](candidate.json)、[元slice blob照合](SLICE-EQUALITY.json)
- [同head local17件の実exit/hash](local-qa-checks.json)、[旧M1 sourceの失敗](before-M1-checks.json)
- [独立QMとprovider所見の補足](qm/QM-FINAL-REVIEW.md)、[provider原本文](qm/provider-review.md)、[providerの固定入力/原出力hash](qm/provider-receipt.json)
- [正規history CI入口の実出力](prci/history-entry-receipt.json)、[PR合成merge checkoutのtree照合](prci/history-checkout-source-proof.json)
- [圧縮した7file原diff](seven-file.diff.gz)、[M1へ戻す原patch](rollback-to-M1.patch.gz)
- [PR350](https://github.com/Koki-Minoda/badugi-app/pull/350)、[新PRCI](https://github.com/Koki-Minoda/badugi-app/actions/runs/52430747292)

資料の略記「Node14」はnode:testの**回帰14件**を表し、Node.js v14を使った意味ではない。作者local環境はNode22.24.0、完了history CI環境はNode22.23.5で区別する。
32Vitest+14Node回帰は実CI入口で成功したが、全18QAや実100handを補完しない。17commandは会社AVGP17Gateの意味ではない。
#299の100hand再実行、#302の全UI、#417物理iPhone、Coach/戦略/強度/本人学習効果は個別未完を維持する。
旧QA/作者引継ぎ文書は各取得時点の原本。rootが後で行ったpush/Ready/観測の時系列は新receiptで追加し、原本を書換えない。
認証raw/provider入力・rawJSON・privateDB/trace/画像/研究payloadは公開しない。
