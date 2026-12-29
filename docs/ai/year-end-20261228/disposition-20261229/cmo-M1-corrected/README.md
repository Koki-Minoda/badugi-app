# #507 source範囲の訂正と公開M1追補

#357の対象は練習用仮定モデルbadugiFinalDrawと比較tool badugiEquityのrank単位/cachekey、および2回帰fileだけ。実対局controller修正やモデル採用ではない。

[公開M1追補](507-M1-PUBLIC-ADDENDUM.md)を現在版の内部claim資料とする。M1の18mainQA/deployと公開identity/healthは確認済みだが、別のProductionNightlyは失敗を調査中で全PASSとはしない。5名台本はsourceを記録して実施する準備で、顧客接触・価格・広告・研究・本人学習/売上成果は0。

## 旧記録の扱い

旧CF1時点CURRENT-CLAIMS-RECEIPT.json（SHA24b682777e...）は既に親cmo-cf1/に公開されており、そのcandidate357のcontrollerという広すぎるscopeを訂正する。旧公開receipt/manifestはそのまま保持し、[別名のscope訂正版](CF1-CLAIMS-RECEIPT-SCOPE-CORRECTED.json)を追加した。HTTP観測のCF1時刻・公開SHAの事実は変更していない。
M1 MDの旧controller表現は未公開草案だった。agentの[訂正receipt](M1-CLAIM-SCOPE-CORRECTION.json)のUNPUBLISHEDというstatusを、既に公開済みのCF1 receiptまで拡張しない。

[固定4fileのsource照合](SOURCE-SCOPE-VERIFICATION.json)は、localにM1 objectが無い事実を記録し、M1と全tree一致の24fを使ってCF1→24fで確認したもの。M1そのもののGitHub parents/treeとroot公開確認は[357-public-M1](../357-public-M1/README.md)を参照する。
