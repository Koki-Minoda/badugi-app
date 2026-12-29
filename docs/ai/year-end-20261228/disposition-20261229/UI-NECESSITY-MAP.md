# UI/学習 PR #357 / #304 / #350 必要差分の審査

Developer（Codex）、2026-12-29。比較基準はroot snapshot取得時00:06:41–00:07:04 UTCの実main/public **cf1b822ec985794ba0956112f27ca3a0518b8af1**（open62）。現在状態を旧PRのCIやbase metadataから推測しない。原PR headは357=32d93ccd、304=a34aade7、350=d153c6c7。元のdirty/local worktreeは触れていない。

L0 Constitution/Governance/Operating Principles/Decision index/PROJECT-TASK-SSOT、DR-G-009/010、canonical MGX AGENTSと対象CLAUDEを読取。Company OS規約/承認の変更なし。実装Issue正本は既存#354、親#295/#123。GH状態変更はroot担当として実施0。

## #357：採用候補を実装・検証済み

**現mainにも不一致が存在する。** legacy evaluateBadugiはrankNumber-1を返しT=9/J=10。badugiFinalDraw.jsの説明はT-or-betterだがkicker<=10でJも含む。比較toolもAce=1で指定されるlead/call上限へzero-based kickerを直比較する。既存Issue354と295がこの2箇所を明示しており、未認定戦略を認定する必要なく、既存の明示された仮定モデルと単位を整合できる。

候補 **1335a052c61fbf05587f78fb2fe093868a8af522**、base cf1。
worktree `/Users/koki/Documents/Codex/Worktrees/badugi-app/mgx-pr357-slice-20261229`。
branch `codex/mgx-pr357-slice-20261229`。**4files +26/-3**、App/history/Coach/registry/model変更0。

| Hunk | 現main | 採用内容と価値 |
|---|---|---|
| badugiFinalDraw bets cutoff | kicker<=10、Jを含む | <10へ変更、Tを含みJを除く。T-highという既存説明への整合 |
| badugiEquity rankHand.high | kicker（Ace=0） | +1で表示rank（Ace=1/T=10）へ単位変換。順位比較score/equity評価自体は不変、bet/call境界を整合 |
| final-draw regression | T/J境界なし | Issue295/354の既存固定fixtureでPat EV1.50を要求。旧1.18でFAIL |
| range regression | T/J boundaryなし | 確定手札のT/Jをbet/call両方で区別。旧J含有でFAIL |
| near-tie test fixture | 元practice最後のspotへ依存 | test専用の既存#357 fixtureに差替え、近接候補の性質を保持。applicationのpractice/retest/transfer問題配列は変更0 |

まず新規2回帰を旧cf1 sourceで実行し**2FAIL / filter対象外15SKIP**を保存。その後修正をcommitし、同headで**personalResults＋range 26/26、known50、RL66、lint0error/既存3warnings、build/diff成功**。原ログ/commands/hashは357-checks.jsonと357-old-regression.log。既存公開unit mockのみで、新しい研究評価や未使用データ収集をしていない。旧#357の22条件/110 EV列挙を今回の実測とは記載しない。

#123 G5/G6への貢献は、仮定と計算結果の取り違えを減らすこと。#295の現実レンジ適合・観測条件・独立戦略認定・confidence校正・実際の学習効果は未達のまま。正解/Scoreの認定、未接続Coachの公開、モデル採用、G5/G6完了を宣言しない。

元PRが#349 branchをbaseにしていても、必要な既存計算実装は現mainの実ファイルに存在する。#349全bulk mergeを前提にせずこの4fileだけ抽出した。元PR357を整理する場合も、候補の独立レビュー・採用実績をrootが残してから判断する。

## #304：静的に未反映の価値あり、bulk不要・今回は実装0

現main App.jsx:14159–14166は**currentHandHistoryRef.current.events＋slice(-5)**。元PRはcanonical **handHistoryRef.current.events**へ変更し、5件制限を外してhandIdを渡す。CurrentHandHistory componentは現mainに存在しない。つまり「すべてmain反映済み」とする根拠はない。

| Hunk群 | 判定 | 必要性・依存・次の検証 |
|---|---|---|
| App canonical streamへの参照1行 | 部分採用価値高 | 実際のcanonical actionを表示するための差分候補。現legacyとの差は実ファイルで確認したが、今回NLHの実クリック再現は未実施。旧PRのlive test成功を現mainへ転記しない。単独でも既存stripの表示品質へ寄与し得るがengineごとの記録差の回帰が必要 |
| slice除去＋handId | sheet採用時に連動 | Appだけ解除してもlayout側にslice(-5)が残る。手のidentityと完全line表示を同時に扱う |
| CurrentHandHistory＋CSS＋desktop/mobile wiring | 一体の採用候補 | #123 G3の一押し履歴アクセス/Decision Firstに寄与。保存済み履歴とは別。native dialog focus/Tab/Escape/close/hand切替のtestと現行両layoutが必要 |
| handLineOpen→autoNextBlocked（両layout） | sheet採用の必須依存 | 開いている間の自動Nextで手が切り替わるのを防ぐ。desktopだけ採用しmobileを落とさない。focus trap/自動Next中断を実browserで再検証 |
| workflow追加browser spec | code採用後のQA対象 | 原workflow全体を過去baseから持ち込まない。現在の定義へ必要specだけ調整し、元の全scopeを保持 |
| 古いreports/ui JSON | 歴史保存 | exact old head evidence。新headのPASSとして採用しない |

依存する#302/#293/#123のUI判断は既存PR本文に記録済み。新しい戦略助言/学習認定とは独立の閲覧UI。ただし#304はApp/history/layoutを触るためrootへ先に報告済み、**この担当で実装・commitしていない**。rootのCoach Gate作業と分離した次候補で扱う。全9filesのbulk mergeは不要。

## #350：既存代替と未反映を分け、未認定助言は採用しない

現mainにはpracticeFromReview/practiceUrl/parsePracticeUrlと開始手札練習、Practice only（通常成績へ反映しない）表示、Replay画面/履歴復元が存在する。これらを新機能として二重実装しない。一方、BadugiReplayDecisionPreview/BadugiTrainingTable/BadugiPracticeTablePreviewは存在せず、通常卓と同じ見た目のunscored table viewは未反映。

| Hunk群 | 判定 | 必要性・依存・限界 |
|---|---|---|
| 開始手札引継の基本機能 | 既存代替あり | mainのpracticeTransferとPracticeScreenに存在。旧PR全体を採る理由にならない |
| source=replay provenance query | 将来table view採用時だけ部分価値 | 起点表示・専用view選択のためのmetadataで、単体追加だけでは顧客価値がない。保存/再利用の意味とuser isolationをtest |
| 完了Badugiの判断前手札/pot/公開actions表示 | 未反映、部分候補 | #123 G5のScore無し復習入口には価値。先のDRAWからHero手札を再構成、不足はUnavailable、相手は伏せる。actor/初期手札/公開情報境界・旧履歴欠損・未完了handの回帰が必要。Coachというfolder名だけで戦略認定済みとは扱わない |
| Badugi legacy Show Analysis/推定training除外 | safety候補、root Gateと要調整 | 現main ReplayScreenのderiveAnalysis/buildTrainingIndex/Show AnalysisはBadugiを一律除外しない。旧PRの非表示hunkは未認定推定値を正解扱いしない方向。ただしrootのCoach Gateの実接続範囲と重複を照合し、既存の正当な非Badugi機能を消さない。今回source変更0 |
| BadugiTrainingTable＋layout reuse＋App seat-layout抽出 | まとまった依存群 | 同じ卓表示を使うためのpresentation再利用。単なるDRY抽出や219行previewだけ先行して未接続にしない。screen/controls/stack状態・練習前後の本対局履歴/成績隔離とbrowser縦横QAが必要 |
| PracticeScreen置換 | 部分未反映、bulkしない | 既存の6人練習/controlsを丸ごと旧版へ戻さない。Badugi起点限定のrender分岐と既存draw/board layout/heroCardContent propsの契約を現mainで再構成する必要 |
| workflow/hand-history browser変更 | 後続QA | public release専用specを現workflowへ必要な分だけ結合。旧2915件等を今回PASSとしない |

元PRはunscored EV保留を掲げており、その閲覧部分と戦略採点を分けることは妥当。ただし採点/推奨の新規接続・根拠不明drill/未接続Coachは採用対象外。#295認定をUIの実装実績で代用しない。現段階でこの担当の#350実装/QA/接続は0。

## 引渡し・制約

#357は独立candidate/local検証まで完了、QM/provider/fullCI/配備は未実施。#304/#350はhunk審査まで。rootが必要順序・採用/不採用・元PR整理を管理する。GitHub push/create/ready/close/merge/full18CI/provider reviewはこの担当で0。研究data・学習・モデル置換・実機操作0。original diffs、snapshot参照、Issue123/295/354原文はこのdirectoryに保存。将来参照用の旧証拠/branchは削除していない。
