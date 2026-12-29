# #507 公開cf1への限定追補（内部草案）

取得UTC 2026-12-29T00:52:11.986780+00:00。既存`mgx-customer-validation-507.md`の5名台本・質問票・同意/保持案を維持する。旧文書の公開439は履歴とし、今回GETしたrelease.jsonは`cf1b822ec985794ba0956112f27ca3a0518b8af1`、buildTime `2026-12-28T15:22:32.043Z`。実装source/配布identity/顧客実操作を区別する。今回、顧客試用・ブラウザー自動対局・撮影は実施していない。

| 差分 | 実装済み・公開確認 | 顧客向けに言える範囲 | 研究/未確認 |
|---|---|---|---|
| #681 dev依存/ModeButton | 公開cf1内のpackage/lock・parser回帰、MainMenuScreen内hover幾何変形除去。先行main QA/配備証拠と今回release GETあり | モード選択ボタンの操作位置を変形させない修正を含む版 | 新たな安全保証や物理iPhoneフリーズ解消、全タッチ安定のclaimは不可 |
| #430 MTT待機 | [npcAutoActionTiming.js](https://github.com/Koki-Minoda/badugi-app/blob/cf1b822ec985794ba0956112f27ca3a0518b8af1/src/ui/utils/npcAutoActionTiming.js)でMTT180ms、Cash450ms、board380ms | ローカルMTTのCPU自動操作待機設定を短縮 | 実端末で対局全体が何倍速い、読みやすい、強くなるという効果は未確認 |
| #502 4Python scaffold | 公開commitに隔離contract/warm-startとそのtestがある | 顧客機能追加としての強度・専門モデルclaimは行わない | runtime未接続、正式採用0、実producer/controller/自然戦強度は未認定 |

#357候補24f、history候補46d、replay候補c6faは未公開。現publiccf1の機能へ数えない。短SHAはroot指定の候補識別子であり、採用後にはfull commit・公開release/HTML・実際の導線を再確認する。物理#417解消/AI強度/Coach認定/学習効果/売上の主張は引き続き不可。

## 既存5名試用で変える観察欄だけ

- 開始: participantごとの公開commitにcf1を記録。モードボタンの中心/端付近で意図しない移動・二重操作・選択違いが起きるかを通常タッチ/ポインター別に記録する。新しい説明で誘導しない。#417は別の原症状として記録する。
- 対局: MTTのCPU待機の読み取りやすさ/待たされ感を発言として記録し、Cashと区別する。180msは設定値であり実際の応答時間とは別欄。進行不能時停止という既存基準を維持する。
- 履歴/復習/再利用: 既存台本を変更しない。未公開history/replay/357の改善を先に説明しない。採用後の別公開SHAでのみ同じ課題を再確認する。
- 誤解確認: 「MTT専門AIが正式採用された」「Coachが戦略の正解を保証する」と受け取っていないかを終了質問で確認し、不明は保留する。cf1での成績を学習効果や販売実績へ転用しない。

観察項目の追加だけであり、参加者構成/2分・1分等の既存基準/同意/30日保持案/外部連絡承認は変更しない。新しい顧客接触や募集、価格確定、広告、支出は実施していない。MGX固有資料として本追補はMGX用、会社OSには必要なら参照を置く。
