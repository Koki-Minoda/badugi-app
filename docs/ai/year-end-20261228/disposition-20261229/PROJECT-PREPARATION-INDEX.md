# M2の顧客・学習・重点モデル確認の準備成果

2026-12-29。本番sourceはM2 `9d6053b04220d2755ed8e3c204c9d9558df94b94`。この差分はレビュー用のMGX文書と安全な管理metadataだけで、アプリ・workflow・model・本番設定は変更しない。新PRを増やさず既存evidence branchで参照する。

## 実施したこと

- [顧客検証507の資料](../mgx-customer-validation-507.md)を現公開M2へ更新し、9経路のsource存在と、今回採用した機能・未認定の主張を区別。5名の開始／対局／履歴／復習／再利用の台本、質問、観察、同意・保持案を維持した。実募集・連絡・試用は0。
- [基礎初期測定12問](learning-baseline/QUESTIONS.md)、[解答と根拠](learning-baseline/ANSWER-KEY.md)、[記録・次演習・再テスト](learning-baseline/MEASUREMENT.md)を既存公開quizから選定。[別QM agentの限定手動確認](learning-baseline/qm/LIMITED-BASIC-ANSWER-REVIEW.md)は12問の基本解答だけを受入。同providerの別agent確認であり、人間・別providerの戦略認定ではない。正式Coach認定0/4、本人の解答・学習時間・成績は未確認。
- [重点種目の8行台帳](controller-evidence-M2/README.md)は既存telemetryの実行契約と不足を整理。[独立確認](controller-evidence-M2/qm/SCOPE-AND-RUNTIME-REVIEW.md)で、実source・tier・各1test成功まで照合。Badugi standard／proの4行は2testに含む有限観測、2-7 TDの4行はこのtelemetry対象外。8行合格や185組合せ完成を意味しない。

## 証拠の表現と限界

[表現receipt](PREPARATION-REPRESENTATION-RECEIPT.json)は、QMが参照したmetadata／READMEの正確なbytesと後着の明確化を区別する。学習の[reviewed manifest](learning-baseline/source-manifest.reviewed-bytes.json)にあるPENDINGは生成時点の状態で、後着の[限定受入JSON](learning-baseline/qm/LIMITED-BASIC-ANSWER-REVIEW.json)と取得時刻を併せて読む。controllerの[旧README](controller-evidence-M2/README.pre-aggregate-clarification.md)は元QM hashと一致し、現READMEは集約model ID件数一致とper-row／weight来歴の違いを明示したもの。CSV／JSONの証拠範囲は変えていない。

M2自身の[18QA・配備](https://github.com/Koki-Minoda/badugi-app/actions/runs/52461532929)、検証backup、root／QMの公開identity・health確認は成立している。[M2公開full QA52473624266](https://github.com/Koki-Minoda/badugi-app/actions/runs/52473624266)の7QA＋通知全8は本資料作成時は未完。旧M1の全成功や今回既に完了した5系統を、残2系統と通知の成功へ補完しない。mainを固定して継続中。

生ログ・trace・DB・account／認証・teacher／holdout、記入済みの個人学習記録、全社費用資料をこの公開copyへ含めない。研究・モデル強度・Coach品質・本人学習・顧客価値は別指標。#417物理指入力、#184来歴、#501 MTT専門モデル接続、#295認定、#302全UIは未完のまま保持する。全PRの最終状態は既存[#678](https://github.com/Koki-Minoda/badugi-app/issues/678)の時刻付き棚卸しを参照する。
