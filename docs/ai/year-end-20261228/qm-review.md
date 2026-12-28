# MGX年内整理 — 独立QMレビュー（2026-12-28）

Status: 採用前レビュー証拠。Gate-7提出・製品品質認定・戦略認定ではない。

実施者: この依頼で分担されたQM実行コンテキスト。Company OSへ新社員を登録したものではない。#502実装担当および#298修正担当とは別コンテキストで確認した。同一モデル系列・同一依頼の子実行であり、人間の独立戦略レビュー、外部セキュリティ監査の代替ではない。

## 観測対象と鮮度

- GitHub API / pluginによる取得: 2026-12-28 02:44〜02:55 UTC（11:44〜11:55 JST）。原記録は `github-qm-snapshot.json`、CI job明細は `priority-ci-jobs.json`。
- 02:45:40 UTCのremote mainと公開 `https://mgx-poker.com/release.json` は両方 `43959429993f9d6cc7a1c6369b1b185a37852d55`。公開buildTimeは `2026-12-20T18:29:28.193Z`。公開UI操作は今回未実施。
- canonical checkoutの大量未保存差分は変更していない。#502の独立分離worktreeを読取・テストに使用した。
- CI成功、PR merge、配備job、release metadata一致、公開操作、物理実機の指操作、戦略妥当性を個別に扱う。

## 新規finding: #298自己レビュー判定の空白回避

対象: [coachQualityGate.js at d5103943](https://github.com/Koki-Minoda/badugi-app/blob/d5103943efe2ab5975d225298d23c43f3cbe3071/src/ui/coaching/coachQualityGate.js)。

**修正必要（P2）**: implementer=`builder`、independentReview.reviewer=`builder ` のように末尾空白がある同一名は、現行の文字列完全一致比較を通過し `eligible=true` となる。文字列が空白のみかの判定ではtrimするが、自己レビュー比較はtrimしていない。新規Score利用者の認定前契約で自己承認を拒否するという要件に反する。現公開版にはこのPRは未統合。

再現は `check_coach_identity.mjs`、結果は `coach-identity-result.json`。元sourceを取得し拡張子だけmjsにした `coachQualityGate.mjs` を実行した。再現コマンドの終了codeは1。すべて合成fixtureであり、本物の人間承認を偽装した記録ではない。

修正担当はroot Developer。必要差分は両者のtrim済み識別子の比較と回帰。恒久的には表示名ではなく信頼されたreviewer ID・証拠への結合が必要だが、その仕様拡張・人間戦略承認を本修正で代用しない。QMはこの実装を編集していない。修正後の独立再確認は追補に記録する。

## #502 現main分離候補の独立確認

- base: `43959429993f9d6cc7a1c6369b1b185a37852d55`
- candidate: `750b8ed53503cdc9b9efa3e5110638ba7180ebcb`
- path: `/Users/koki/Documents/Codex/Worktrees/badugi-app/mgx-502-main-preparation-20261228`
- 差分: 新規Python 4ファイル、360行のみ。96 base features + 16 public MTT featuresの契約、固定賞金scheduleからのterminal outcome、独立DQN初期化とテスト。製品controller、registry、ONNX、公開model、Workflow Engineを変更しない。
- 静的確認: schema/phase/合法mask一致、public pot/stack整合、整数境界、未確定順位の採点保留、source parameterのcloneとoptimizer状態新設を確認。network/file/subprocess操作やcheckpoint deserializationは新規4ファイルにない。既存DQNAgent依存の安全性全体を認定したものではない。
- 独立実行: `PYTHONPATH=src /Users/koki/Documents/Codex/MGX-RL-Artifacts/.venv-d03-eval-20261123/bin/python /tmp/enishi-yearend-20261228/qm/check_502_properties.py`。31 assertions PASS、257合成観測。chip単位の同率変更、seat順序、未使用private field追加に対する不変、全18順位の賞金照合、未確定保留、任意contextで初期Qと合法mask選択の中立、元model非変更を検査。結果 `502-independent-properties.json` はsource SHA256も含む。
- 元実装の8testsはDeveloperの実行証拠。独立31assertionsとは重複計上しない。学習・自然対戦・holdout消費は行っていない。
- 残Gate: 同一最終SHAのCI/security、実controller bridge接続・観測来歴・fallback/合法手・決定deadline、freezeされた評価設計、独立戦略評価、モデル正式採用、人間の統合/配備承認。現mainにbridge producerがないため、4ファイルだけで専門モデルが製品接続済みにはならない。
- Developerからmainと共通lockのdev依存2 advisoriesを受領。今回QMはOSV通信を重複実行していない。security PASSとしない。依存変更でheadが変わる場合、上記31assertionsの証明対象SHAとは区別して再検証する。

## 優先PR別の現状と統合前条件

| 対象 | 最新head / base | 独立確認・現在のCI | 次の条件 / 方針候補 |
|---|---|---|---|
| [#509](https://github.com/Koki-Minoda/badugi-app/pull/509) | head `b2869b36`、merge `43959429` | merged。main CI [50655547959](https://github.com/Koki-Minoda/badugi-app/actions/runs/50655547959) 19jobs成功、deploy含む。今回の公開metadataはmergeと一致 | diagnostic retention採用済み。#417原因解決と扱わない |
| [#456](https://github.com/Koki-Minoda/badugi-app/pull/456) | `288d3baa` / #423 branch `c15e3072` | boundedDiagnosticBufferとcpuDecisionTraceCoreのblobがmainと完全一致（`25cdc6a3…` / `96cda8c5…`）。App全体には別差分あり | C候補。修正の代替採用は#509、pressure証跡は保持。22files一括merge不要。close/deleteは別承認 |
| [#430](https://github.com/Koki-Minoda/badugi-app/pull/430) | `d5e2e55c` / main `45c7a366` | mergeable true。exact-head CI [44871855203](https://github.com/Koki-Minoda/badugi-app/actions/runs/44871855203) QA18成功、deploy skipped、GitHub review0件。sourceはMTT180ms/Cash450ms/Board380ms | A候補。現main適用後同SHA再検証、MTT長時間の読みやすさ・実機の待ち時間確認。初回Hero turn短縮は戦略強度ではない |
| [#341](https://github.com/Koki-Minoda/badugi-app/pull/341) | `53f1e99c` / main `0ab28b73` | 診断CI [43854011516](https://github.com/Koki-Minoda/badugi-app/actions/runs/43854011516)成功。Linux cold context progress112/0 failuresまでlog確認、30 repeated controller cases PASS、cgroupCurrent=null。通常CIはcancelled | D候補。診断結果とartifactを保存、根本原因確定とは言わない。#200は監視継続 |
| [#298](https://github.com/Koki-Minoda/badugi-app/pull/298) | `d5103943` / main `9ee9609b` | mergeable false。exact-head [41387166105](https://github.com/Koki-Minoda/badugi-app/actions/runs/41387166105)8成功/9cancelled。GitHub review0。上記新規findingを実測 | B候補。Coach契約を最小分離修正し、古い320行台帳の成果値を現公開版のPASSへ転記しない |
| [#304](https://github.com/Koki-Minoda/badugi-app/pull/304) | `a34aade7` / main `810ad6f7` | mergeable true。exact-head [44008433882](https://github.com/Koki-Minoda/badugi-app/actions/runs/44008433882)QA18成功/deploy skipped、review0。静的にhandId紐付け、modal隔離/閉じる/Tab focus、onOpenChange経由auto-next抑止を確認 | A候補。現mainとの統合後同SHA browser/回帰・独立UI評価。物理触操作と完全Decision First redesignは未完 |
| [#350](https://github.com/Koki-Minoda/badugi-app/pull/350) | `d153c6c7` / main `810ad6f7` | mergeable false。exact-head [44003039403](https://github.com/Koki-Minoda/badugi-app/actions/runs/44003039403)QA18成功/deploy skipped、review0。静的に判断前framesのみからHero cards復元、相手cardsはnull、欠損pot/cardsは記録なし、EV採点保留を確認 | B候補。App/layout競合を解消しReplay/練習導線だけ分離。通常対局の履歴・成績非変更を同SHAで検証。正式Coach認定ではない |
| [#357](https://github.com/Koki-Minoda/badugi-app/pull/357) | `32d93ccd` / #349 branch `befdf20c` | mergeable trueは現在baseに対して。headのpull_request CIは0runs、review0。静的にAce=0のT/J境界を二経路で修正 | B候補。mainに#349経路があるか照合し必要差分のみ採用。T/J境界と独立列挙の再確認。仮定した相手rangeの実戦妥当性は別Gate |

## #417 物理iPhoneの最小確認計画

[Issue #417](https://github.com/Koki-Minoda/badugi-app/issues/417)はopen/blocked、最終更新2026-12-21。QA accountとエミュレーターのみの成功を、通常profileの実指操作成功に置き換えない。

既存証拠: 12/21に同公開SHA `43959429`、iPhone16 Safari27.2 portrait、scripted DOM activationでBadeucey→Badugi 7切替・15hands完了。fresh history3回、約10MB合成history後2回、Hero BET/DRAW中のcash-out各1回。WebKit emulationではCash/MTT中断再開/reload計14hands完了。WebDriver touchは初期Cashボタンでtext選択し、script/screenshotには応答した。これをフリーズと分類していない。

AI側で準備できる最小チェックシート（実行結果は未記入）:

1. release SHA、iOS/Safari版、Safari tab / ホーム画面app、portrait/landscape、通常profileかQA profileかを記録。既存ユーザーデータは消去しない。
2. 通常の指操作でBadeuceyを開始し、報告時と同じ終了点からBadugiへ切替。終了点が不明なら結果→精算、Hero BET中→精算、Hero DRAW中→精算を各1回。各destination handを完了する。
3. 各切替前後にmode（Cash/MTT）、phase、actor、表示ボタン、時刻を記録。反応しなくなったらreload前にスクリーンショット、QA panelが応答すればFreeze Reportをexport。credentialsや全履歴を外部共有しない。
4. 同じexit pointで再現した場合だけ短い反復を行い、通常profileとfresh QA profileを比較。物理端末上のDOM自動操作、WebKit emulation、実指操作の結果を別行にする。

解除条件: 元症状の再現証拠と原因に結び付いた修正、同条件before/after、現公開SHAで実指再確認。今回端末へ接続・操作はしていない。CEOへ中間E2Eデバッグを要求するものではなく、端末アクセスを持つ既存実機担当に渡す計画。実機担当の引受は未確認。

## MGX v1 / Coach / 学習ループへの寄与と残Gate

[#123](https://github.com/Koki-Minoda/badugi-app/issues/123)の現行G0〜G7を使用し、全37ゲーム×全難度RLを完了条件に戻さない。#304はG3/G4の履歴導線、#298は完成範囲/台帳とG6保留契約、#350はG5のReplay→Drill導線、#357はG6の説明と計算前提の一致へ寄与する。これらを統合してもG5/G6完了とはならない。

[#295](https://github.com/Koki-Minoda/badugi-app/issues/295)の認定4候補は取得できた最新記録で0件。Badugiの推論/CPU導入はCoach戦略認定と別。未知局面・scope逸脱・不明な交換枚数/stack・説明根拠欠損では正式採点保留。#298のgateは新規consumer向けで既存preview全経路には未接続。数値閾値は初期案であり、正式測定前の計画固定と独立した人の戦略レビューが必要。

モデル局所比較、仮定EVの独立列挙、自然対戦、未使用データでの独立評価、人間対戦、CEO本人の改善を別の証拠として残す。CI/合法手/モデルサイズ一致だけで強さ・GTO・学習効果を断定しない。

## 今回未実施のGateと担当

- GitHub recorded independent review: 上記open優先PRは0件。今回の子実行レビューはローカル成果物であり、GitHub正式Review投稿はしていない。
- 同一最終headのCI/security: Developerが準備。依存failureをPASSへ置換しない。
- Live controller / fallback / legality / deadline / MTT session safety: Developer、現行bridgeと機能別自動検査が必要。
- 物理iPhone通常profileの指タッチ/原症状: 実機アクセス担当、引受未確認。
- 初見5人と視覚仕上げ: 顧客検証担当、未実施。
- Coachの人間独立戦略レビュー、凍結未見dataset、confidence校正: #295担当/Reviewer、未完。
- merge、prod deploy、model正式採用、PR close/delete: 個別対象の証拠を揃えた後、既存Human Gateに従う。今回実施していない。

AVGP Section6の17項目を今回すべてPASSにしていない。Workflow EngineのDB/RPC/Discord/E2E/recoveryは今回変更対象外で未実施。この報告をGate-7 Acceptance要求として扱わない。研究保留データは消費せず、既存障害を新規障害として水増ししていない。

## 追補: Coach修正の独立再確認

修正候補 `3328a31c8f2c1c968a356161b61cb2ba6c5305e9`、baseは現main `43959429`。#298からpure contractと既存testだけを分離し、implementer/reviewerをtrimして比較する。App/runtime接続・confidence閾値・人間承認を変更しない。root Developerが実装しQMは編集していない。

元#298 headとの2ファイルdiffを独立比較し、normalize済み実装者IDの生成/自己review比較と8追加回帰のみであることを確認した。独立実行 `node_modules/.bin/vitest run src/ui/coaching/__tests__/coachQualityGate.test.js --silent=passed-only` は28/28 PASS。元の独立再現probeをcandidateへ向けた `check_coach_identity_fixed.mjs` も `eligible=false` / `保留` / `independent-review-required`、exit0。結果 `coach-identity-fixed-result.json`。**元#298の欠陥は保持され、別候補で修正確認済み**という状態であり、#298統合済みとはしない。

初回のQMコマンドは `--project=tier1` を付けたためcoachingが設定上excludeされ「No test files found」exit1だった。source不具合と分類せず、project指定を外した正規コマンドで上記28件を実行した。未実行をPASSへ置換していない。

同SHA remote CI/security、既存consumer接続、正式認定datasetと独立した人間戦略reviewは残Gate。自己レビュー文字列正規化だけで人間の同一性や証拠の真正性が証明されるものではない。

## 追補: 開発依存security修正の独立確認

候補 `e939701aa57c37ae957fbb2553385454674865e7`（[Issue #679](https://github.com/Koki-Minoda/badugi-app/issues/679)）。Developer実装と別に公式[parse5 advisory](https://github.com/advisories/GHSA-wp8c-jm64-5g84)と[selector-parser advisory](https://github.com/advisories/GHSA-67xj-gfww-g738)を閲覧し、修正版8.1.1/7.1.8を照合した。前者は7.x→8.xのmajor overrideであり、jsdom CommonJS/ESM互換を重点確認した。

QMはNode22.20.0で `node --test scripts/ci/*dependency-security.test.mjs` を実行し11/11 PASS。Developerの22.24.0より古い22系で、jsdom→parse5、document/fragment/serialization、4種selectorケースを含む。既存workflowの同wildcardが追加testを実行することも確認した。

base対headのlockを独立解析し、production path records58件が完全同一、変更4recordsは全てdev（cssesc削除/entities/parse5/selector-parser）であることを確認した。この58は重複pathを含むlock記録数であり、DeveloperのOSV production54unique packagesと定義が異なる。監査抑制やprod/model/runtime変更はない。詳細 `security-independent-review.json`。静的reviewでblocking findingなし。同SHA remote CI完了とHuman Gateは残る。

結合MTT候補 `6265db1bb30deb32ea30e95c8ad2ccb7e8db916c` はsecurity候補の上に元MTT差分を適用した新head。QMが4Python fileを元 `750b8ed5` と完全同一であることをgit diffで照合し、**結合head上で**31assertions/257合成観測を再実行してPASS（`502-combined-independent-properties.json`）。旧headのCI成功をこのheadへ転記しない。同SHA CI/securityと実controller接続/評価は別の残Gate。

## 追補: 全64件台帳の独立照合

rootの `pr-inventory.json` / `PR-INVENTORY.md` を元 `pr-list.json`（取得済み64件）と独立照合。欠落0、余分0、重複0、未分類0。A3/B12/C2/D44/E3/F0で重複計上なし。各head/base SHA、Draft、ファイル数、snapshot main/release、必要項目、理由/担当/次行動/解除条件/見込みの非空を検査した。#493の逆適用一致と#508の93file/D分類も確認した。

分類はpolicyであり、Aの統合やDの研究完了の実績ではない。PR baseと現在mainのSHAが別欄にあり、旧CIを現main適用後へ転記しない限定表現もある。#304をBとしてUI/workflowを分離するroot方針は、QMの初期A候補より小さく採用範囲を絞る妥当な対応。

台帳の64件は当初取得の対象集合。今回新たに作る準備PRは別に件数/状態を記載し、全open PR総数を再取得した最終値と混同しない。新準備PRの存在を理由に元PRのclose/削除・研究採用を自動承認しない。

## 追補: #284 live draw pot修正

root Developer分離候補 `bc52b855aed335e1468a5f4b4efffb17c1f373f1` を独立確認。現mainから2ファイル+48/-3、元PR head8d1470c5との対象2files差分0。D01/D02/S01実engineのraise/reraise/call/collection前後と3seat foldを、chip保存則から独立算出して35状態151assertions PASS。正規Vitestで実在2files36tests PASS。実controllerのaction前payload時点とcollected+live bets意味を静的確認した。blocking findingなし。詳細 `draw-pot-independent-review.md`、script `check_draw_pot.mjs`、結果 `draw-pot-independent-result.json`。

controller plain Node importの既存WASM loader失敗は正規Vitest環境の結果と区別した。生engine・UI snapshot・外部hydrateの形を混同せず、任意の不完全snapshot復元を認定しない。remote CI、security候補との結合新head、ONNX/controller E2E、実EV/モデル採用、物理端末は別の残Gate。

## 追補: #430 MTT待機短縮

root Developer分離候補 `69ab348dd6f7cf7d0cf5b94d72972f9506098ed5` を独立確認。現mainから元PRと同じ4files。Appはimport/delay式だけを逆変換するとbase全文と完全一致し、callback・cleanup・isTournament依存・actor/controller安全guardは不変。Cash450/Board380/MTT180、NPC all-in DRAW即時とHero/BET非変更を独立16assertionsでPASS、既存unit5/5 PASS。blocking findingなし。詳細 `mtt-wait-independent-review.md`、script `check_mtt_wait.mjs`、結果 `mtt-wait-independent-result.json`。

QMはrootのlocal preview browser測定を重複実行せず、public URLへ操作していない。full Appのmode切替/長時間/実機readability、同SHA CI/securityは未確認であり、#417解消や推論速度・戦略強度改善を主張しない。
