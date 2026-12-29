# #357 M1統合・配備・公開確認

実main **b63837e23060b2e42651a873c44a4a01853e9d39**、source head24f、parents CF1/24f、treeae15113b。
新main自身の18QAと実deploy162217652928が成功し、backup CF1→M1/statusPASS、03:15:52Zのroot独立GETでrelease.json/HTMLmeta=M1、health prod/db okを確認した。

対象の4ファイルは `src/ui/personalResults/badugiFinalDraw.js` と回帰、`src/ui/tools/badugiEquity.js` と回帰。
練習の仮定モデル/比較ツールのT/J rank単位修正と、同じcachekeyを作る局所最適化である。実対局controller/モデル採用/戦略認定の変更ではない。

- [root最終receipt](root-final-receipt.json)、[fresh CI/deploy照合](root-ci-verification.json)、[root独立公開GET](root-public-verification.json)
- [独立監視まとめ](WATCH-SUMMARY.md)、[masked prefixのobserver flag補足](deploy-evidence-analysis.json)、[実Node別記録](runtime-and-test-summary.json)
- [実main18QA/deploy run](https://github.com/Koki-Minoda/badugi-app/actions/runs/52429373246)、[PR357](https://github.com/Koki-Minoda/badugi-app/pull/357)

公開確認は即時のidentity/healthで、物理iPhone・公開実対局・長期安定・完全restore訓練・Coach/AI強度/本人学習認定を含まない。
qualityはNode22.24.0、core5両jobは22.23.5で区別する。旧D129の実FAILと取消結果は保持しておりM1へ転記していない。

本snapshotでは統合4/公開確認4/closed unmerged58/open3。#350の7fileは別候補であり、100hand初回frameworkFAILと是正後3case検証をこの公開実績へ混ぜない。
新source350の全18CI/是正後100hand3caseと公開は未完、元300/304も未close。
枝/研究原本の削除0。backup所在地/原SSHlog/DB/認証raw/画像/traceは公開しない。
