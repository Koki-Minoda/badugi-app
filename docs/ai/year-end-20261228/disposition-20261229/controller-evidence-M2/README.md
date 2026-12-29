# 重点種目の実使用証拠と不足：M2 telemetry限定

2026-12-29、[公開M2の既存Nightly52473624266](https://github.com/Koki-Minoda/badugi-app/actions/runs/52473624266)で既に成功したstandard／pro各1 testを整理した。M2は `9d6053b04220d2755ed8e3c204c9d9558df94b94`。全Nightlyはこの文書作成時は未完であり、完了は別の最終受入を参照する。新しいtest・ゲーム操作・学習・評価・artifact payload取得は行っていない。

[8行のCSV](controller-evidence-M2.csv)／[根拠metadata JSON](controller-evidence-M2.json)はBadugi／2-7 TD×standard／pro×Cash／MTTの確認範囲を記録する。**8行が合格したという台帳ではない。** 全37種目×5難度の185組合せの完成や、既存Strongの追加37行の認定とも別である。

公開CSVはGitのtext表現に合わせ改行だけLFへ変換。QMが照合したCRLF原bytesは[original.gz](controller-evidence-M2.csv.original.gz)に保存し、[表現receipt](CSV-REPRESENTATION-RECEIPT.json)に両hashと8行・全field同一の確認を記録した。公開LF版のhashを元のCRLF版hashと同一には扱わない。

- 今回のtelemetry対象はChromiumのBadugi Cashと固定1卓6席Badugi Tournament。既存helperで公開UIを進めるが、controller関数名・呼出fileの同定をassertしていない。
- standardでは両modeに観測policy行があり、全policy行ONNX、fallback／heuristic／unknown 0、modelId=`model-badugi-standard-controller-v2-20261105`のassertが成立。exactIDは全rowsの集計`modelIds[expected]`とnonforced policy件数の一致であり、各policy行へのjoinやweight来歴の検算ではない。行数・分布・runtime weight hashは既存logに印字されず未確認。観測収集目標Cash8／Tournament6を達成数として数えない。
- proはexpected-ONNX lookupに定義がなく、観測行・source帰属と非unknown分類等のassertに限定。pro-overlay／ONNX／heuristic／fallbackのどれで成功したか、pro modelIdとfallback 0は未確認。
- legalActionsとillegalNormalizationRowsはreport項目だが、合法手との一致・illegal 0のassertは無い。pressure／value bet等の戦略品質も認定していない。
- 2-7 TDはこのtelemetryの対象外。今回の他CI／ブラウザ対局が成功していても、この表へcontroller／model／fallbackの認定を転記しない。

必要な次作業は既存[#124](https://github.com/Koki-Minoda/badugi-app/issues/124)の台帳へ今回の有限証拠を紐付け、重点種目についてcontroller実経路・modelId／weight hash・合法手／fallback・観測の意味を分けて確認すること。2-7 TDの[#184](https://github.com/Koki-Minoda/badugi-app/issues/184)来歴HOLD、MTT専門モデルの[#501](https://github.com/Koki-Minoda/badugi-app/issues/501)接続・評価・正式採用Gateは残す。#502の未接続4ファイルを採用したことを、既存telemetryが専用MTTモデルを使った証拠にしない。

新しいモデル評価は既存担当と固定source／データ用途／許可／停止条件を確認してから行う。今回の8行は研究の独立評価、AI強度、Coachの正解認定、本人の学習成果を測っていない。
