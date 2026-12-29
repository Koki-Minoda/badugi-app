# Badugi・2-7 TD 基礎初期測定：既存12問の選定

2026-12-29作成。公開M2 `9d6053b04220d2755ed8e3c204c9d9558df94b94` の既存公開quizを選んだ対戦外学習用紙。**ルールと役比較の基礎だけ**を測り、ベット／交換戦略、Coach認定、大会での強さを採点しない。研究のteacher・holdout・未使用配札を使わず、新問・新実験も作っていない。今回は問題選定・根拠確認の準備で、本人の解答・学習時間・成績は未取得。

元資料は [drawRuleQuestions.js](https://github.com/Koki-Minoda/badugi-app/blob/9d6053b04220d2755ed8e3c204c9d9558df94b94/src/ui/learning/drawRuleQuestions.js) と [quizCatalog.js](https://github.com/Koki-Minoda/badugi-app/blob/9d6053b04220d2755ed8e3c204c9d9558df94b94/src/ui/learning/quizCatalog.js)。元の[2026-09-13 QA/QM](https://github.com/Koki-Minoda/badugi-app/blob/9d6053b04220d2755ed8e3c204c9d9558df94b94/reports/learning-entry/LEARNING-PROGRESS-QA-QM.md)は自己レビューであり、第三者の戦略認定ではない。今回の基礎解答の確認範囲は別のレビューに記録する。

先に本紙だけを使い、答えと理由・確信度を記録する。終了後に [解答・根拠](ANSWER-KEY.md) と照合する。分からない／条件が足りないと考えた場合は「保留」と理由を書いてよい。S=♠、H=♥、D=♦、C=♣、A=Ace。

## Badugi：6問

| 記録ID／既存question ID | 問い | 回答形式 |
|---|---|---|
| B01／rules-badugi-cards | Badugiの配牌は何枚か | 枚数＋理由 |
| B02／rules-badugi-valid | 4枚すべてを有効にするランク・スートの条件は何か | 条件を説明 |
| B03／badugi-0 | AS・2H・3D・4Cの有効枚数の最大は何枚か | 枚数＋有効な組合せ |
| B04／badugi-1 | AS・2S・3S・4Sの有効枚数の最大は何枚か | 枚数＋有効な組合せ |
| B05／badugi-2 | AS・AH・3D・4Cの有効枚数の最大は何枚か | 枚数＋有効な組合せ |
| B06／badugi-4 | AS・AH・2S・2Hの有効枚数の最大は何枚か | 枚数＋有効な組合せ |

## 2-7 Triple Draw：6問

| 記録ID／既存question ID | 問い | 回答形式 |
|---|---|---|
| T01／rules-td-draws | 交換の機会は最大何回か | 回数＋理由 |
| T02／rules-pat | stand patは何をすることか | 交換枚数と動作を説明 |
| T03／rules-27-ace | 2-7ローでAは低いカードか、高いカードか | 選択＋理由 |
| T04／rules-27-straight | 2-7ローの比較でストレートを無視できるか | 可否＋理由 |
| T05／compare-1-27 | 左7S・6D・5H・4C・3Sと、右8S・6C・4D・3H・2Cはどちらが強いか | 左／右／同点＋理由 |
| T06／compare-2-27 | 左8C・7D・4H・3S・2Cと、右8D・6H・5S・4C・3Dはどちらが強いか | 左／右／同点＋比較順 |

記録・採点・再テストの扱いは [測定手順](MEASUREMENT.md) を参照。実際の対戦中や大会中の外部AI利用には使わず、大会の規則に従う対戦外学習に限る。
