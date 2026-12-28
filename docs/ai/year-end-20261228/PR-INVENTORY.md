# MGX 未統合PR年内対応台帳 — 2026-12-28

対象 [#678](https://github.com/Koki-Minoda/badugi-app/issues/678)。取得完了 `2026-12-28T02:46:43.769004+00:00`。open 64件、Draft 64件。未分類0。分類は対応方針であり、Human Gate/統合完了の宣言ではない。

GitHub mainと公開release: `43959429993f9d6cc7a1c6369b1b185a37852d55`。canonical local main `9a931caccdeced00b6b764986f18d31a868757f4` は正本に使わない。機械可読完全版 [pr-inventory.json](pr-inventory.json)。

| 方針 | 件数 |
|---|---:|
| A. 優先統合 | 3 |
| B. 部分採用 | 12 |
| C. 代替・統合済み | 2 |
| D. 研究保存 | 44 |
| E. 保留 | 3 |
| F. 終了候補 | 0 |

## 一覧

| PR | 方針 | main ahead/behind | files | 競合 | CI rollup | 次行動 |
|---|---|---|---:|---|---|---|
| [#18](https://github.com/Koki-Minoda/badugi-app/pull/18) Document MGX-SEC-001 dependency triage | D | 1/731 | 2 | MERGEABLE | {} | 現main監査との差を文書化し、旧audit JSONを現行値へ上書きしない。 |
| [#263](https://github.com/Koki-Minoda/badugi-app/pull/263) Audit 10-Game Beginner and Standard model usage | B | 8/232 | 39 | CONFLICTING | {"SUCCESS": 16, "SKIPPED": 1} | 39ファイルの履歴証拠とadapter差分を分け、#265と必要入力を突合。 |
| [#265](https://github.com/Koki-Minoda/badugi-app/pull/265) Derive partial live 10-Game board and Stud betting context | B | 3/229 | 4 | MERGEABLE | {"SUCCESS": 15, "CANCELLED": 2} | 実controller現行入力・合法手・金額を突合し純producerだけ採用候補へ。 |
| [#266](https://github.com/Koki-Minoda/badugi-app/pull/266) Gate bounded Windows 10-Game training probes | E | 2/232 | 4 | MERGEABLE | {"SUCCESS": 16, "SKIPPED": 1} | 既存#127担当でread-only現host再計測後、保存先/RAM/restore条件を満たすまでblock。 |
| [#281](https://github.com/Koki-Minoda/badugi-app/pull/281) Align board RL fixture replay with evaluation context | E | 2/208 | 2 | CONFLICTING | {"SUCCESS": 16, "SKIPPED": 1} | street均衡とreward問題の限定設計を先行。過去candidateを公開しない。 |
| [#283](https://github.com/Koki-Minoda/badugi-app/pull/283) Align isolated draw training observations with browser input | E | 2/206 | 4 | MERGEABLE | {"SUCCESS": 16, "SKIPPED": 1} | #184と現研究の重複を照合し、D01/S01契約と合法性を限定検証。 |
| [#284](https://github.com/Koki-Minoda/badugi-app/pull/284) Fix live draw pot input for uncollected street bets | A | 1/206 | 2 | MERGEABLE | {"SUCCESS": 16, "SKIPPED": 1} | 現mainで回帰を先行実行し最小分離。controller/chip-EV・security・同SHA CI/QMへ。 |
| [#297](https://github.com/Koki-Minoda/badugi-app/pull/297) Serialize production deployment and live nightly QA | B | 2/191 | 3 | CONFLICTING | {"SUCCESS": 16, "SKIPPED": 1} | 現workflowのproduction lockとqueue仕様を突合し不足だけ分離。設定変更/配備は別Gate。 |
| [#298](https://github.com/Koki-Minoda/badugi-app/pull/298) Establish MGX v1 Core gates, Play comparisons and scoped Coach qualification | B | 7/191 | 33 | CONFLICTING | {"SUCCESS": 8, "CANCELLED": 9} | #295既存Issueでpure Gateと回帰を別branchへ分離修正。Core/Coach認定は未完。 |
| [#300](https://github.com/Koki-Minoda/badugi-app/pull/300) Verify immediate next-hand results by overlay identity and saved history | B | 2/191 | 3 | CONFLICTING | {"SUCCESS": 16, "SKIPPED": 1} | 現main既存QAとassertionを突合し有効なテストだけ分離。 |
| [#304](https://github.com/Koki-Minoda/badugi-app/pull/304) Move the current hand line into a shared Decision First history sheet | B | 2/77 | 9 | MERGEABLE | {"SUCCESS": 18, "SKIPPED": 1} | UIとworkflowを分け、現mainに必要な履歴sheet差分のみ。#302/実タッチQAへ。 |
| [#322](https://github.com/Koki-Minoda/badugi-app/pull/322) Stabilize draw-phase browser QA across BET to DRAW transition | B | 1/88 | 1 | CONFLICTING | {"SUCCESS": 18, "SKIPPED": 1} | 現mainの待機/assertionと突合し、実failureを再現して必要差分だけ採用。 |
| [#331](https://github.com/Koki-Minoda/badugi-app/pull/331) Measure D03 Phase 0 controller throughput and compute budget | D | 1/85 | 3 | MERGEABLE | {"SUCCESS": 3, "FAILURE": 15, "SKIPPED": 1} | 当時条件/原本を保存し#518/#536の新実測と比較、再benchmarkを重複しない。 |
| [#341](https://github.com/Koki-Minoda/badugi-app/pull/341) Diagnose intermittent WebKit ONNX initialization failure | D | 2/81 | 2 | MERGEABLE | {"SUCCESS": 1} | #200現main対策と旧失敗traceを突合し研究証拠を保全。 |
| [#344](https://github.com/Koki-Minoda/badugi-app/pull/344) Resume isolated Badugi Iron learning with sealed continuation gates | D | 3/81 | 5 | MERGEABLE | {"SUCCESS": 18, "SKIPPED": 1} | #343既存原本にchain/SHAを接続し、旧plan再実行を止める。 |
| [#346](https://github.com/Koki-Minoda/badugi-app/pull/346) D03 Iron: exact checkpoint handoff for next 100k isolated hands | D | 6/81 | 8 | MERGEABLE | {"SUCCESS": 18, "SKIPPED": 1} | #344依存を記録しmodel/GO/失敗原本を保全。新学習を重複しない。 |
| [#347](https://github.com/Koki-Minoda/badugi-app/pull/347) D03 Iron: freeze alternative RL curriculum from 100k checkpoint | D | 8/81 | 3 | MERGEABLE | {} | 旧比較の中間値を採用判定へ流用せず保存。 |
| [#348](https://github.com/Koki-Minoda/badugi-app/pull/348) Iron gate: add precommitted per-cell conservation bounds | B | 2/77 | 3 | MERGEABLE | {"SUCCESS": 18, "SKIPPED": 1} | #510/#620現gateとの重複を比較しnumeric修正だけ分離可否判断。 |
| [#350](https://github.com/Koki-Minoda/badugi-app/pull/350) 公開用のBadugi Replayと開始手札の練習を追加 | B | 5/77 | 15 | CONFLICTING | {"SUCCESS": 18, "SKIPPED": 1} | 根拠が確認できる練習だけ候補へ分離し#295未知/保留/人間reviewを先行。 |
| [#351](https://github.com/Koki-Minoda/badugi-app/pull/351) D03 Iron: freeze next balanced 20k training continuation | D | 11/81 | 1 | MERGEABLE | {} | invalidated outputとfresh v3結果を混同せず後継checkpoint関係を保存。 |
| [#353](https://github.com/Koki-Minoda/badugi-app/pull/353) Iron evaluation: scan recorded training hand seeds | B | 2/77 | 2 | MERGEABLE | {"SUCCESS": 18, "SKIPPED": 1} | #408およびLab共通台帳の現実装と比較し不足の衝突拒否だけ分離。 |
| [#357](https://github.com/Koki-Minoda/badugi-app/pull/357) Make the final-draw drill use the stated T-high betting threshold | B | 2/70 | 4 | MERGEABLE | {} | #349由来を確認し4ファイル中純drill差分と前提を分離。戦略正解認定は別。 |
| [#358](https://github.com/Koki-Minoda/badugi-app/pull/358) D03 Iron: freeze next isolated cycle from checkpoint27 | D | 12/81 | 1 | MERGEABLE | {} | 原本と#359の選択結果でchainを記録し旧run重複なし。 |
| [#359](https://github.com/Koki-Minoda/badugi-app/pull/359) Freeze next isolated Badugi Iron 20k cycle from checkpoint31 | D | 14/81 | 1 | MERGEABLE | {} | 停止理由・失敗原本を保存し同条件再実験を避ける。 |
| [#360](https://github.com/Koki-Minoda/badugi-app/pull/360) D03 Iron: isolate no-anchor 5k cause experiment | D | 15/81 | 1 | MERGEABLE | {} | mode別結果と限界を保存し未知相手/HOLD解除と混同しない。 |
| [#361](https://github.com/Koki-Minoda/badugi-app/pull/361) D03 Iron: add unseen-opponent controller evaluation suite | D | 19/81 | 7 | MERGEABLE | {} | #386等後続制約を優先してholdout再使用を禁止、古いcollecting記載を訂正候補へ。 |
| [#386](https://github.com/Koki-Minoda/badugi-app/pull/386) D03 Iron: freeze constrained continuation rate | D | 20/81 | 3 | MERGEABLE | {} | HOLD理由を原本と接続しunknown-v1再利用なし。 |
| [#387](https://github.com/Koki-Minoda/badugi-app/pull/387) D03 Iron: freeze low-rate Pro-anchor diagnostic | D | 21/81 | 1 | MERGEABLE | {} | 前後cycleの結果と結び、未完/旧planの再起動なし。 |
| [#390](https://github.com/Koki-Minoda/badugi-app/pull/390) Draft: normalize occupied-seat Badugi observations for Iron candidates | D | 22/81 | 2 | MERGEABLE | {} | Lab現96入力契約との重複を照合しprototypeとして保存。 |
| [#391](https://github.com/Koki-Minoda/badugi-app/pull/391) D03: isolate K-high pat first-street raise diagnosis | D | 23/81 | 2 | MERGEABLE | {} | 開発相手条件と負cellを保全し公開raise chartへ転用しない。 |
| [#392](https://github.com/Koki-Minoda/badugi-app/pull/392) D03: isolate nine-low first-street value raise diagnosis | D | 24/81 | 2 | MERGEABLE | {} | 相手分布の欠陥と原本を保存し局所改善を強さと扱わない。 |
| [#394](https://github.com/Koki-Minoda/badugi-app/pull/394) Draft: add hand-aware known-development Badugi opponents | D | 25/81 | 2 | MERGEABLE | {} | 後続#401/Labの相手管理に重複接続し研究保存。 |
| [#395](https://github.com/Koki-Minoda/badugi-app/pull/395) Draft: add actor-visible Badugi range belief prototype | D | 35/81 | 11 | MERGEABLE | {} | #397/#398/#477の依存を保存し公開action overrideしない。 |
| [#397](https://github.com/Koki-Minoda/badugi-app/pull/397) D03 candidate conditional action likelihood (development only) | D | 37/81 | 5 | MERGEABLE | {} | #398後継と入出力の差を記録し既存研究へ接続。 |
| [#398](https://github.com/Koki-Minoda/badugi-app/pull/398) D03 candidate public-history profiled action likelihood | D | 40/81 | 7 | MERGEABLE | {} | public/private境界と校正未確認を保存。 |
| [#399](https://github.com/Koki-Minoda/badugi-app/pull/399) D03 Iron: isolated paired legal-action EV diagnostics | D | 41/81 | 2 | MERGEABLE | {} | M3/M4と用途を分離し既使用条件の原本のみ保全。 |
| [#401](https://github.com/Koki-Minoda/badugi-app/pull/401) Isolate hand-aware opponent curriculum for Iron training | D | 43/81 | 4 | MERGEABLE | {} | #400と自然gate HOLDの現原本へ接続し新学習を重複しない。 |
| [#403](https://github.com/Koki-Minoda/badugi-app/pull/403) Candidate DRAW context and isolated PAT-response opponents | D | 45/81 | 4 | MERGEABLE | {} | #475/#477依存と私的情報不変検証の適用範囲を保存。 |
| [#406](https://github.com/Koki-Minoda/badugi-app/pull/406) Record public PAT response history for Iron diagnosis | D | 47/81 | 5 | MERGEABLE | {} | #403依存と実controller公開時点を保存しLab履歴検算と重複確認。 |
| [#408](https://github.com/Koki-Minoda/badugi-app/pull/408) D03: reject aliased deck seeds before frozen evaluation | B | 1/57 | 2 | MERGEABLE | {"SUCCESS": 17, "FAILURE": 1, "SKIPPED": 1} | #353/Lab #517/#667等の衝突照合を優先し不足部分だけ分離。 |
| [#412](https://github.com/Koki-Minoda/badugi-app/pull/412) D03: add proactive decision leak discovery audit | D | 47/81 | 3 | MERGEABLE | {} | #411原本、#413/#460後継と結び研究保存。 |
| [#413](https://github.com/Koki-Minoda/badugi-app/pull/413) D03: compare fold policies across all post-draw streets | D | 48/81 | 6 | MERGEABLE | {} | 正負cellと選択条件を原本で保持、研究採用と本番分離。 |
| [#430](https://github.com/Koki-Minoda/badugi-app/pull/430) Shorten local MTT CPU action waits | A | 1/51 | 4 | MERGEABLE | {"SUCCESS": 18, "SKIPPED": 1} | #417/#433と優先接続。現main最小適用→timer回帰→Cash/MTT実機確認。 |
| [#456](https://github.com/Koki-Minoda/badugi-app/pull/456) Bound browser diagnostics and measure repeated mobile switching | C | 2/50 | 22 | MERGEABLE | {} | 実装の二重統合を避け、pressure診断証拠を保存してclose可否はCEOへ。#417未解消。 |
| [#460](https://github.com/Koki-Minoda/badugi-app/pull/460) D03 Iron: candidate first-draw count guard | D | 46/81 | 2 | MERGEABLE | {} | #459とselected safety範囲を保存し公開policyへ転用しない。 |
| [#475](https://github.com/Koki-Minoda/badugi-app/pull/475) Screen actor hand seeds for rare Badugi predraw ranges | D | 47/81 | 2 | MERGEABLE | {} | #476原本と用途を照合し未使用seedを新規消費しない。 |
| [#477](https://github.com/Koki-Minoda/badugi-app/pull/477) Draft: split rare five-low Badugi opponent range | D | 52/81 | 10 | MERGEABLE | {} | #478現原本とpublic routeを照合、研究保存と製品障害を分離。 |
| [#480](https://github.com/Koki-Minoda/badugi-app/pull/480) [Draft] D03 M2 opening-hand stratification contract | D | 1/11 | 2 | MERGEABLE | {"SUCCESS": 17, "FAILURE": 1, "SKIPPED": 1} | #482/#508依存と有限cap・衝突監査未完を保存。 |
| [#481](https://github.com/Koki-Minoda/badugi-app/pull/481) D03: exact one-draw distributions for all starting-hand keeps | D | 1/11 | 8 | MERGEABLE | {"FAILURE": 1, "SUCCESS": 17, "SKIPPED": 1} | 7.1MB原本とmap監査を保全、#484依存を記録し再計算不要。 |
| [#482](https://github.com/Koki-Minoda/badugi-app/pull/482) [MGX D03] Add isolated M2 real-controller entry collector | D | 57/81 | 12 | MERGEABLE | {} | #508/Lab台帳との重複を整理しcollector実行承認とcode reviewを分離。 |
| [#484](https://github.com/Koki-Minoda/badugi-app/pull/484) D03: freeze actor-visible three-draw policy study design | D | 1/11 | 2 | MERGEABLE | {"SUCCESS": 18, "SKIPPED": 1} | #481依存、keep route/collector/seed/SHAの解除条件を保存。 |
| [#485](https://github.com/Koki-Minoda/badugi-app/pull/485) [MGX D03] Classify M2 seed collisions by source format | D | 59/81 | 2 | MERGEABLE | {} | #486〜492の後続scopeと統合して旧GOを再使用しない。 |
| [#486](https://github.com/Koki-Minoda/badugi-app/pull/486) Audit recorded Badugi hand-trace deck seeds | D | 60/81 | 2 | MERGEABLE | {} | #487全scanとの役割差とhashを保存。 |
| [#487](https://github.com/Koki-Minoda/badugi-app/pull/487) Index recorded Badugi hand-trace deck seeds | D | 61/81 | 2 | MERGEABLE | {} | #488/#489依存と未解決sourceを追跡し再fullscanしない。 |
| [#488](https://github.com/Koki-Minoda/badugi-app/pull/488) Index source-aware Badugi experiment deck exclusions | D | 62/81 | 2 | MERGEABLE | {} | 既存indexと#489残sourceの関係を保全、ゼロ交差をGO扱いしない。 |
| [#489](https://github.com/Koki-Minoda/badugi-app/pull/489) Audit residual M2 experiment and schedule seeds | D | 65/81 | 2 | MERGEABLE | {} | #492後続とLab現provenanceを照合し旧unresolved件数を現在と断定しない。 |
| [#490](https://github.com/Koki-Minoda/badugi-app/pull/490) Summarize Badugi M2 opportunity deficits after safety collection | D | 60/81 | 3 | MERGEABLE | {} | sampling/plan/raw hashと#476を接続して研究保存。 |
| [#492](https://github.com/Koki-Minoda/badugi-app/pull/492) [MGX D03] Expand residual M2 root seeds across recorded hands | D | 67/81 | 2 | MERGEABLE | {} | #491現scopeと照合しfailed reservation/NO_GOを保持。 |
| [#493](https://github.com/Koki-Minoda/badugi-app/pull/493) test: keep hand-review result open during save E2E | C | 1/11 | 1 | MERGEABLE | {"SUCCESS": 18, "SKIPPED": 1} | 重複統合不要。証拠を提示してclose判断待ち、branch削除なし。 |
| [#494](https://github.com/Koki-Minoda/badugi-app/pull/494) [Draft] Run main-base CI for Badugi M2 opportunity collection and seed audits | D | 72/81 | 75 | MERGEABLE | {"SUCCESS": 18, "SKIPPED": 1} | 研究stack保存、#493採用済みを重複除去しCI成功をM2実行許可としない。 |
| [#495](https://github.com/Koki-Minoda/badugi-app/pull/495) [Draft] Record attempts and later predraw decisions for Badugi M2 pilot | D | 80/81 | 16 | MERGEABLE | {"SUCCESS": 18, "SKIPPED": 1} | #496/#508とcode重複を記録し新reservation/来歴確定なしで実行しない。 |
| [#496](https://github.com/Koki-Minoda/badugi-app/pull/496) [Draft] Validate the Badugi M2 priority pilot pipeline on main-base CI | D | 80/81 | 90 | MERGEABLE | {"SUCCESS": 18, "SKIPPED": 1} | #508後継と共通fileを保存しmainへ一括統合しない。 |
| [#502](https://github.com/Koki-Minoda/badugi-app/pull/502) [MGX D03] Initialize a separate Badugi MTT specialist | A | 1/11 | 4 | MERGEABLE | {"SUCCESS": 17, "FAILURE": 1, "SKIPPED": 1} | 既存#501で750b8ed5のCI/securityと独立QM、修正後head再CI。正式採用は別Human Gate。 |
| [#508](https://github.com/Koki-Minoda/badugi-app/pull/508) Verify the Badugi M2 high-price pilot on the main-based CI | D | 82/81 | 93 | CONFLICTING | {"SUCCESS": 18, "SKIPPED": 1} | SHA固定bundleと93file依存manifestを保存。#493等既採用とLab重複を分離し必要moduleだけ将来候補。 |

## 統合順序・依存と停止線

1. Security: main共通2 dev advisoryを独立branchで修正・検証。production audit 0という結果と全依存audit FAILを区別する。
2. #417/#433の実タッチ残Gateを維持し、#456の実装重複を#509採用証拠で整理。#430 MTT待機短縮と#284 pot入力の小差分は現main再現・回帰から進める。
3. #502は差分4ファイルが独立で、共有UI編集と衝突しないため並行準備を先行。750b8ed5で分離・検証済、同SHA CI/securityを満たすまでは統合不可。
4. #298の認定Gateを独立修正してから#350/#357の学習機能を検討。#304はUIとworkflowを分ける。#123/#295は全体品質の正本でありCI本数で完成判定しない。
5. #353/#408/#348は同evaluationモジュールとLab現実装の比較を先行。#495と#496は同head、#494→#496→#508は累積CI carrier。一括統合しない。
6. #508は研究保存を一次方針とし、旧seed/plan/未使用holdoutを消費しない。研究担当の#676等が進行中のため新規collectorやseed実験を起動しない。

## 全件詳細

### #18 — D. 研究保存

- 目的・価値: Document MGX-SEC-001 dependency triage。過去脆弱性対応の追跡。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/18](https://github.com/Koki-Minoda/badugi-app/pull/18)。取得 `2026-12-28T02:46:42.199015+00:00`、更新 `2026-08-11T02:32:17Z`、Draft=True。
- head `f1ea656d575c5c3168688f021d9746e2e0e310e0` (agent/mgx-sec-001-triage) / base `6a0cd89c6e78631b285a755bc723e47c5364e26c` (feature/d-04-next-actor-unify)。PR差分 2 files +96/-0。main比 1 ahead / 731 behind、MERGEABLE。
- 依存: base PR main/非open親。本文参照（依存とは限らない）[17]。
- main/公開版反映・重複: 旧36件集計と当時20件監査を保存する歴史証拠。現在の依存安全性を証明しない。 全patch逆適用=False、同blob 0 files。
- CI: checks未報告、bound head `f1ea656d575c5c3168688f021d9746e2e0e310e0`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。現main監査との差を文書化し、旧audit JSONを現行値へ上書きしない。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #263 — B. 部分採用

- 目的・価値: Audit 10-Game Beginner and Standard model usage。モデル使用の誤表示を防ぐ。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/263](https://github.com/Koki-Minoda/badugi-app/pull/263)。取得 `2026-12-28T02:46:41.489724+00:00`、更新 `2026-10-28T01:19:24Z`、Draft=True。
- head `5ccbba0cd7bb29cf12f34bbb119799d6bd80ce23` (codex/mgx-10game-rl-audit-20261027) / base `c03ae0b47504a7960d5b3416829b1bd290824b5d` (main)。PR差分 39 files +3395/-31。main比 8 ahead / 232 behind、CONFLICTING。
- 依存: base PR main/非open親。本文参照（依存とは限らない）[124, 125, 126, 127, 265, 266]。
- main/公開版反映・重複: 20route旧実測とstrict adapterの価値を分離。現main競合、board/Stud14route未接続。 全patch逆適用=False、同blob 0 files。
- CI: {'SUCCESS': 16, 'SKIPPED': 1}、bound head `5ccbba0cd7bb29cf12f34bbb119799d6bd80ce23`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。39ファイルの履歴証拠とadapter差分を分け、#265と必要入力を突合。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #265 — B. 部分採用

- 目的・価値: Derive partial live 10-Game board and Stud betting context。将来の合法な重点種目接続。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/265](https://github.com/Koki-Minoda/badugi-app/pull/265)。取得 `2026-12-28T02:46:41.292097+00:00`、更新 `2026-10-29T00:08:08Z`、Draft=True。
- head `9d4e6431ddd7978c37b810f4637d6bc6680b0115` (codex/mgx-10game-f03-producers-20261028) / base `43b9ead7a7dbd5ccbb6b9e46f17be3529dae3771` (main)。PR差分 4 files +332/-0。main比 3 ahead / 229 behind、MERGEABLE。
- 依存: base PR main/非open親。本文参照（依存とは限らない）[124, 125, 126, 127, 200, 267]。
- main/公開版反映・重複: read-only betting context。readyForModel=false、学習停止記録、CI cancel残。 全patch逆適用=False、同blob 0 files。
- CI: {'SUCCESS': 15, 'CANCELLED': 2}、bound head `9d4e6431ddd7978c37b810f4637d6bc6680b0115`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。実controller現行入力・合法手・金額を突合し純producerだけ採用候補へ。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #266 — E. 保留

- 目的・価値: Gate bounded Windows 10-Game training probes。研究資産保全と過大run防止。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/266](https://github.com/Koki-Minoda/badugi-app/pull/266)。取得 `2026-12-28T02:46:40.890371+00:00`、更新 `2026-10-27T23:43:16Z`、Draft=True。
- head `578daa15cf6882ead917b13c184e60710f3cf227` (codex/mgx-10game-f04-preflight-20261028) / base `c03ae0b47504a7960d5b3416829b1bd290824b5d` (main)。PR差分 4 files +264/-0。main比 2 ahead / 232 behind、MERGEABLE。
- 依存: base PR main/非open親。本文参照（依存とは限らない）[124, 125, 126, 127]。
- main/公開版反映・重複: Windows当時非system保存先なし・RAM不足。PowerShell実行未確認。 全patch逆適用=False、同blob 0 files。
- CI: {'SUCCESS': 16, 'SKIPPED': 1}、bound head `578daa15cf6882ead917b13c184e60710f3cf227`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。既存#127担当でread-only現host再計測後、保存先/RAM/restore条件を満たすまでblock。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #281 — E. 保留

- 目的・価値: Align board RL fixture replay with evaluation context。不適切教師学習の防止。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/281](https://github.com/Koki-Minoda/badugi-app/pull/281)。取得 `2026-12-28T02:46:40.625151+00:00`、更新 `2026-11-01T03:33:41Z`、Draft=True。
- head `94f620690736818a8e5313b3887cbce963b9550a` (codex/mgx-board-fixture-coherence-20261101) / base `e66853e335f1cba8bdd8a6bf4d9cf864193d0eaa` (main)。PR差分 2 files +133/-6。main比 2 ahead / 208 behind、CONFLICTING。
- 依存: base PR main/非open親。本文参照（依存とは限らない）[]。
- main/公開版反映・重複: flop-only replay候補はheld-out教師一致とfold recallで劣化。CI成功でも採用不可。 全patch逆適用=False、同blob 0 files。
- CI: {'SUCCESS': 16, 'SKIPPED': 1}、bound head `94f620690736818a8e5313b3887cbce963b9550a`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。street均衡とreward問題の限定設計を先行。過去candidateを公開しない。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #283 — E. 保留

- 目的・価値: Align isolated draw training observations with browser input。2-7 TDの学習runtime整合。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/283](https://github.com/Koki-Minoda/badugi-app/pull/283)。取得 `2026-12-28T02:46:39.762926+00:00`、更新 `2026-11-01T05:33:06Z`、Draft=True。
- head `9c69707ac5fd2946431b98c88bb450ea8c97671d` (codex/mgx-draw-observation-contract-20261101) / base `0e1a62b1a296fa2f5d8829e0c86af2e697b4058a` (main)。PR差分 4 files +195/-17。main比 2 ahead / 206 behind、MERGEABLE。
- 依存: base PR main/非open親。本文参照（依存とは限らない）[123, 125]。
- main/公開版反映・重複: browser-v1 96slot契約の是正候補。実controller EVとdeadline・異なる相手の比較未確認。 全patch逆適用=False、同blob 0 files。
- CI: {'SUCCESS': 16, 'SKIPPED': 1}、bound head `9c69707ac5fd2946431b98c88bb450ea8c97671d`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。#184と現研究の重複を照合し、D01/S01契約と合法性を限定検証。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #284 — A. 優先統合

- 目的・価値: Fix live draw pot input for uncollected street bets。2-7 TD等の誤pot入力を是正。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/284](https://github.com/Koki-Minoda/badugi-app/pull/284)。取得 `2026-12-28T02:46:39.617808+00:00`、更新 `2026-11-01T05:43:44Z`、Draft=True。
- head `8d1470c5de55504e9fcdaf7ba93da43791ef8699` (codex/mgx-draw-runtime-pot-20261101) / base `0e1a62b1a296fa2f5d8829e0c86af2e697b4058a` (main)。PR差分 2 files +48/-3。main比 1 ahead / 206 behind、MERGEABLE。
- 依存: base PR main/非open親。本文参照（依存とは限らない）[]。
- main/公開版反映・重複: live potに未回収street betを加える2ファイル。現在206behind、モデルinputが変わる。 全patch逆適用=False、同blob 0 files。
- CI: {'SUCCESS': 16, 'SKIPPED': 1}、bound head `8d1470c5de55504e9fcdaf7ba93da43791ef8699`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。現mainで回帰を先行実行し最小分離。controller/chip-EV・security・同SHA CI/QMへ。
- 12/31見込み: 12/30までに修正・同SHA検証を進め12/31に統合可否の記録。CI/security/独立QMが未通過なら統合見込み未確定。

### #297 — B. 部分採用

- 目的・価値: Serialize production deployment and live nightly QA。公開版検査と配備の競合防止。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/297](https://github.com/Koki-Minoda/badugi-app/pull/297)。取得 `2026-12-28T02:46:39.367029+00:00`、更新 `2026-11-02T02:24:31Z`、Draft=True。
- head `e3dc15d17dcca1135be0ec0b129349452c498cdd` (codex/mgx-v1-completion-20261102) / base `9ee9609bad95f4b555e2697fff3996cf889956ab` (main)。PR差分 3 files +23/-4。main比 2 ahead / 191 behind、CONFLICTING。
- 依存: base PR main/非open親。本文参照（依存とは限らない）[123, 291, 296]。
- main/公開版反映・重複: productionとnightlyのconcurrency差分。現在競合・191behind。 全patch逆適用=False、同blob 0 files。
- CI: {'SUCCESS': 16, 'SKIPPED': 1}、bound head `e3dc15d17dcca1135be0ec0b129349452c498cdd`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。現workflowのproduction lockとqueue仕様を突合し不足だけ分離。設定変更/配備は別Gate。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #298 — B. 部分採用

- 目的・価値: Establish MGX v1 Core gates, Play comparisons and scoped Coach qualification。根拠のないCoach認定を防ぐ。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/298](https://github.com/Koki-Minoda/badugi-app/pull/298)。取得 `2026-12-28T02:46:39.005765+00:00`、更新 `2026-11-02T04:13:01Z`、Draft=True。
- head `d5103943efe2ab5975d225298d23c43f3cbe3071` (codex/mgx-v1-foundation-20261102) / base `9ee9609bad95f4b555e2697fff3996cf889956ab` (main)。PR差分 33 files +8771/-14。main比 7 ahead / 191 behind、CONFLICTING。
- 依存: base PR main/非open親。本文参照（依存とは限らない）[123, 292, 293, 294, 295, 297, 300, 301, 303, 304]。
- main/公開版反映・重複: 33ファイル競合・CI cancel、Coach自己review whitespace bypassをQM再現。 全patch逆適用=False、同blob 0 files。
- CI: {'SUCCESS': 8, 'CANCELLED': 9}、bound head `d5103943efe2ab5975d225298d23c43f3cbe3071`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。#295既存Issueでpure Gateと回帰を別branchへ分離修正。Core/Coach認定は未完。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #300 — B. 部分採用

- 目的・価値: Verify immediate next-hand results by overlay identity and saved history。即時終局と履歴誤認の防止。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/300](https://github.com/Koki-Minoda/badugi-app/pull/300)。取得 `2026-12-28T02:46:38.203305+00:00`、更新 `2026-11-02T02:45:40Z`、Draft=True。
- head `5e2a379ac6cf48a518e1acc7e058d3833f403ad2` (codex/mgx-v1-cash-result-id-20261102) / base `9ee9609bad95f4b555e2697fff3996cf889956ab` (main)。PR差分 3 files +26/-12。main比 2 ahead / 191 behind、CONFLICTING。
- 依存: base PR main/非open親。本文参照（依存とは限らない）[123, 294, 299]。
- main/公開版反映・重複: 結果overlay identityと保存履歴を確認するQA。競合・191behind。 全patch逆適用=False、同blob 0 files。
- CI: {'SUCCESS': 16, 'SKIPPED': 1}、bound head `5e2a379ac6cf48a518e1acc7e058d3833f403ad2`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。現main既存QAとassertionを突合し有効なテストだけ分離。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #304 — B. 部分採用

- 目的・価値: Move the current hand line into a shared Decision First history sheet。1tapで判断履歴を確認。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/304](https://github.com/Koki-Minoda/badugi-app/pull/304)。取得 `2026-12-28T02:46:38.126833+00:00`、更新 `2026-11-17T03:12:26Z`、Draft=True。
- head `a34aade7195867656aad1149815625fbcb7d78f0` (codex/mgx-v1-decision-first-history-20261102) / base `810ad6f748c856769d4c3371b7717ef12b6d2ce2` (main)。PR差分 9 files +334/-34。main比 2 ahead / 77 behind、MERGEABLE。
- 依存: base PR main/非open親。本文参照（依存とは限らない）[123, 293, 298, 302, 303, 340]。
- main/公開版反映・重複: Decision First現ハンド履歴UI。App/workflow含む9ファイル・77behind。 全patch逆適用=False、同blob 0 files。
- CI: {'SUCCESS': 18, 'SKIPPED': 1}、bound head `a34aade7195867656aad1149815625fbcb7d78f0`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。UIとworkflowを分け、現mainに必要な履歴sheet差分のみ。#302/実タッチQAへ。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #322 — B. 部分採用

- 目的・価値: Stabilize draw-phase browser QA across BET to DRAW transition。ブラウザQA誤検出を減らす。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/322](https://github.com/Koki-Minoda/badugi-app/pull/322)。取得 `2026-12-28T02:46:37.896273+00:00`、更新 `2026-11-08T16:22:54Z`、Draft=True。
- head `63b4ea15a369534315bca7315dc324d479fce7f7` (codex/mgx-qa-draw-race-20261108) / base `b79198824bb74ca0db9c3d59b9797c3c0a23a887` (main)。PR差分 1 files +9/-8。main比 1 ahead / 88 behind、CONFLICTING。
- 依存: base PR main/非open親。本文参照（依存とは限らない）[321, 323]。
- main/公開版反映・重複: BET→DRAW transition QAの1ファイルだが競合・88behind。 全patch逆適用=False、同blob 0 files。
- CI: {'SUCCESS': 18, 'SKIPPED': 1}、bound head `63b4ea15a369534315bca7315dc324d479fce7f7`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。現mainの待機/assertionと突合し、実failureを再現して必要差分だけ採用。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #331 — D. 研究保存

- 目的・価値: Measure D03 Phase 0 controller throughput and compute budget。計算費用の判断根拠。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/331](https://github.com/Koki-Minoda/badugi-app/pull/331)。取得 `2026-12-28T02:46:37.316103+00:00`、更新 `2026-11-15T23:33:42Z`、Draft=True。
- head `912ff79388e9587a0a5b8ffde3d15eeff97eb889` (codex/mgx-phase0-performance-20261116) / base `dd571b0370f026171d5217a90fa9b70c4460a811` (main)。PR差分 3 files +394/-0。main比 1 ahead / 85 behind、MERGEABLE。
- 依存: base PR main/非open親。本文参照（依存とは限らない）[330]。
- main/公開版反映・重複: 当時性能・費用benchmark。CI15失敗、旧base85behind。 全patch逆適用=False、同blob 0 files。
- CI: {'SUCCESS': 3, 'FAILURE': 15, 'SKIPPED': 1}、bound head `912ff79388e9587a0a5b8ffde3d15eeff97eb889`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。当時条件/原本を保存し#518/#536の新実測と比較、再benchmarkを重複しない。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #341 — D. 研究保存

- 目的・価値: Diagnose intermittent WebKit ONNX initialization failure。iPhone障害切り分け。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/341](https://github.com/Koki-Minoda/badugi-app/pull/341)。取得 `2026-12-28T02:46:36.745465+00:00`、更新 `2026-11-16T11:01:16Z`、Draft=True。
- head `53f1e99c1fd141d12547d0897e5f40138cf41045` (codex/webkit-ort-init-diagnostic-20261116) / base `0ab28b739839c59d955b423858287ddde076be7e` (main)。PR差分 2 files +160/-0。main比 2 ahead / 81 behind、MERGEABLE。
- 依存: base PR main/非open親。本文参照（依存とは限らない）[200]。
- main/公開版反映・重複: WebKit ONNX初期化診断。1check成功はfull QAではない。 全patch逆適用=False、同blob 0 files。
- CI: {'SUCCESS': 1}、bound head `53f1e99c1fd141d12547d0897e5f40138cf41045`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。#200現main対策と旧失敗traceを突合し研究証拠を保全。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #344 — D. 研究保存

- 目的・価値: Resume isolated Badugi Iron learning with sealed continuation gates。再現可能な研究履歴。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/344](https://github.com/Koki-Minoda/badugi-app/pull/344)。取得 `2026-12-28T02:46:36.431884+00:00`、更新 `2026-11-16T14:39:22Z`、Draft=True。
- head `c5512cb93acb0e5140f359adbe92c948c4367b62` (codex/mgx-iron-phase2-training-20261116) / base `0ab28b739839c59d955b423858287ddde076be7e` (main)。PR差分 5 files +223/-7。main比 3 ahead / 81 behind、MERGEABLE。
- 依存: base PR main/非open親。本文参照（依存とは限らない）[343]。
- main/公開版反映・重複: 凍結継続planと隔離学習証拠。昇格証明なし。 全patch逆適用=False、同blob 0 files。
- CI: {'SUCCESS': 18, 'SKIPPED': 1}、bound head `c5512cb93acb0e5140f359adbe92c948c4367b62`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。#343既存原本にchain/SHAを接続し、旧plan再実行を止める。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #346 — D. 研究保存

- 目的・価値: D03 Iron: exact checkpoint handoff for next 100k isolated hands。研究handoffの追跡。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/346](https://github.com/Koki-Minoda/badugi-app/pull/346)。取得 `2026-12-28T02:46:36.259289+00:00`、更新 `2026-11-17T00:11:43Z`、Draft=True。
- head `5be0d6ceab941faebf013b2fa79844f1a3cec08e` (codex/mgx-iron-phase2-continuation-20261117) / base `0ab28b739839c59d955b423858287ddde076be7e` (main)。PR差分 8 files +369/-13。main比 6 ahead / 81 behind、MERGEABLE。
- 依存: base PR main/非open親。本文参照（依存とは限らない）[344]。
- main/公開版反映・重複: optimizer付き100k継続とcheckpoint chain。未知相手/本番認定なし。 全patch逆適用=False、同blob 0 files。
- CI: {'SUCCESS': 18, 'SKIPPED': 1}、bound head `5be0d6ceab941faebf013b2fa79844f1a3cec08e`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。#344依存を記録しmodel/GO/失敗原本を保全。新学習を重複しない。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #347 — D. 研究保存

- 目的・価値: D03 Iron: freeze alternative RL curriculum from 100k checkpoint。負の研究結果を再利用。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/347](https://github.com/Koki-Minoda/badugi-app/pull/347)。取得 `2026-12-28T02:46:35.589450+00:00`、更新 `2026-11-17T01:04:29Z`、Draft=True。
- head `476143ded45ce9b4249450ab2777c86eab0b5d48` (codex/mgx-iron-phase2-alternative-curriculum-20261117) / base `5be0d6ceab941faebf013b2fa79844f1a3cec08e` (codex/mgx-iron-phase2-continuation-20261117)。PR差分 3 files +45/-7。main比 8 ahead / 81 behind、MERGEABLE。
- 依存: base PR [346]。本文参照（依存とは限らない）[346]。
- main/公開版反映・重複: 別curriculum20kと旧Pro比較。後続#351/#358/#359へ連鎖。 全patch逆適用=False、同blob 0 files。
- CI: checks未報告、bound head `476143ded45ce9b4249450ab2777c86eab0b5d48`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。旧比較の中間値を採用判定へ流用せず保存。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #348 — B. 部分採用

- 目的・価値: Iron gate: add precommitted per-cell conservation bounds。誤った品質合格を防ぐ。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/348](https://github.com/Koki-Minoda/badugi-app/pull/348)。取得 `2026-12-28T02:46:35.104870+00:00`、更新 `2026-11-17T03:49:29Z`、Draft=True。
- head `bd6392aa4af8f98021e8cf3191c23d8a27b4277f` (codex/mgx-iron-cell-bounds-20261117) / base `810ad6f748c856769d4c3371b7717ef12b6d2ce2` (main)。PR差分 3 files +139/-15。main比 2 ahead / 77 behind、MERGEABLE。
- 依存: base PR main/非open親。本文参照（依存とは限らない）[]。
- main/公開版反映・重複: 未来plan限定cell-conservation bounds。旧float境界失敗を再採点しない。 全patch逆適用=False、同blob 0 files。
- CI: {'SUCCESS': 18, 'SKIPPED': 1}、bound head `bd6392aa4af8f98021e8cf3191c23d8a27b4277f`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。#510/#620現gateとの重複を比較しnumeric修正だけ分離可否判断。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #350 — B. 部分採用

- 目的・価値: 公開用のBadugi Replayと開始手札の練習を追加。復習から再練習へ接続。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/350](https://github.com/Koki-Minoda/badugi-app/pull/350)。取得 `2026-12-28T02:46:35.017904+00:00`、更新 `2026-11-17T02:26:47Z`、Draft=True。
- head `d153c6c7466e49230da6d242ce8c0f96f53699f3` (codex/badugi-unscored-replay-release) / base `810ad6f748c856769d4c3371b7717ef12b6d2ce2` (main)。PR差分 15 files +722/-102。main比 5 ahead / 77 behind、CONFLICTING。
- 依存: base PR main/非open親。本文参照（依存とは限らない）[295]。
- main/公開版反映・重複: Replay/開始手札練習、15ファイル競合、公開・Coach認定なし。 全patch逆適用=False、同blob 0 files。
- CI: {'SUCCESS': 18, 'SKIPPED': 1}、bound head `d153c6c7466e49230da6d242ce8c0f96f53699f3`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。根拠が確認できる練習だけ候補へ分離し#295未知/保留/人間reviewを先行。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #351 — D. 研究保存

- 目的・価値: D03 Iron: freeze next balanced 20k training continuation。seed再利用の防止。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/351](https://github.com/Koki-Minoda/badugi-app/pull/351)。取得 `2026-12-28T02:46:34.738472+00:00`、更新 `2026-11-17T03:26:47Z`、Draft=True。
- head `cd5e9042dca310f9a9e3024370540a7dbe6a9163` (codex/mgx-iron-alt-next-20261117) / base `476143ded45ce9b4249450ab2777c86eab0b5d48` (codex/mgx-iron-phase2-alternative-curriculum-20261117)。PR差分 1 files +10/-7。main比 11 ahead / 81 behind、MERGEABLE。
- 依存: base PR [347]。本文参照（依存とは限らない）[343, 347, 353]。
- main/公開版反映・重複: 旧continuation計画とrun25 collision失敗を含む研究。 全patch逆適用=False、同blob 0 files。
- CI: checks未報告、bound head `cd5e9042dca310f9a9e3024370540a7dbe6a9163`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。invalidated outputとfresh v3結果を混同せず後継checkpoint関係を保存。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #353 — B. 部分採用

- 目的・価値: Iron evaluation: scan recorded training hand seeds。評価データ分離を守る。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/353](https://github.com/Koki-Minoda/badugi-app/pull/353)。取得 `2026-12-28T02:46:33.801110+00:00`、更新 `2026-11-17T03:02:27Z`、Draft=True。
- head `3a3b345648e473e098d9f333c1cb2425b88ad6ab` (codex/mgx-training-trace-seed-audit-20261117) / base `810ad6f748c856769d4c3371b7717ef12b6d2ce2` (main)。PR差分 2 files +37/-0。main比 2 ahead / 77 behind、MERGEABLE。
- 依存: base PR main/非open親。本文参照（依存とは限らない）[343, 352]。
- main/公開版反映・重複: actual training trace seedの衝突監査。#408と同一evaluationファイル変更。 全patch逆適用=False、同blob 0 files。
- CI: {'SUCCESS': 18, 'SKIPPED': 1}、bound head `3a3b345648e473e098d9f333c1cb2425b88ad6ab`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。#408およびLab共通台帳の現実装と比較し不足の衝突拒否だけ分離。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #357 — B. 部分採用

- 目的・価値: Make the final-draw drill use the stated T-high betting threshold。問題文と採点条件の整合。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/357](https://github.com/Koki-Minoda/badugi-app/pull/357)。取得 `2026-12-28T02:46:33.564148+00:00`、更新 `2026-11-17T03:23:30Z`、Draft=True。
- head `32d93ccdc0b3277f42596cc170bb99339cf07ff2` (codex/mgx-final-draw-rank-354) / base `befdf20cd8e5e68b81f9e4346a4f39e2039cfd7d` (codex/mgx-personal-results)。PR差分 4 files +28/-3。main比 2 ahead / 70 behind、MERGEABLE。
- 依存: base PR main/非open親。本文参照（依存とは限らない）[295, 349, 354]。
- main/公開版反映・重複: T-high drill説明と閾値一致修正。baseが旧personal-results branch。 全patch逆適用=False、同blob 0 files。
- CI: checks未報告、bound head `32d93ccdc0b3277f42596cc170bb99339cf07ff2`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。#349由来を確認し4ファイル中純drill差分と前提を分離。戦略正解認定は別。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #358 — D. 研究保存

- 目的・価値: D03 Iron: freeze next isolated cycle from checkpoint27。実験の継承関係を保全。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/358](https://github.com/Koki-Minoda/badugi-app/pull/358)。取得 `2026-12-28T02:46:33.456745+00:00`、更新 `2026-11-17T03:27:02Z`、Draft=True。
- head `e2d4039bd104507f3c615add1565aca5cab5a75a` (codex/mgx-iron-next-cycle-20261117) / base `cd5e9042dca310f9a9e3024370540a7dbe6a9163` (codex/mgx-iron-alt-next-20261117)。PR差分 1 files +10/-8。main比 12 ahead / 81 behind、MERGEABLE。
- 依存: base PR [351]。本文参照（依存とは限らない）[343, 351]。
- main/公開版反映・重複: checkpoint27から旧cycle、#359が後継。過去の進行中記載は現在状態でない。 全patch逆適用=False、同blob 0 files。
- CI: checks未報告、bound head `e2d4039bd104507f3c615add1565aca5cab5a75a`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。原本と#359の選択結果でchainを記録し旧run重複なし。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #359 — D. 研究保存

- 目的・価値: Freeze next isolated Badugi Iron 20k cycle from checkpoint31。負の結果による研究費節約。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/359](https://github.com/Koki-Minoda/badugi-app/pull/359)。取得 `2026-12-28T02:46:33.148318+00:00`、更新 `2026-11-17T03:52:04Z`、Draft=True。
- head `5b3c6edf4407988134520d4604e3b5c6b5d735ec` (codex/mgx-iron-cycle3-20261117) / base `e2d4039bd104507f3c615add1565aca5cab5a75a` (codex/mgx-iron-next-cycle-20261117)。PR差分 1 files +28/-12。main比 14 ahead / 81 behind、MERGEABLE。
- 依存: base PR [358]。本文参照（依存とは限らない）[358]。
- main/公開版反映・重複: checkpoints32–35が開発比較で全体劣化、checkpoint31維持・同curriculum停止。 全patch逆適用=False、同blob 0 files。
- CI: checks未報告、bound head `5b3c6edf4407988134520d4604e3b5c6b5d735ec`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。停止理由・失敗原本を保存し同条件再実験を避ける。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #360 — D. 研究保存

- 目的・価値: D03 Iron: isolate no-anchor 5k cause experiment。改善仮説の限界を再利用。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/360](https://github.com/Koki-Minoda/badugi-app/pull/360)。取得 `2026-12-28T02:46:32.204448+00:00`、更新 `2026-11-17T04:20:35Z`、Draft=True。
- head `7c281b4750e6929264cfc9ed476ca39afb9e1715` (codex/mgx-iron-no-anchor-20261117) / base `5b3c6edf4407988134520d4604e3b5c6b5d735ec` (codex/mgx-iron-cycle3-20261117)。PR差分 1 files +10/-9。main比 15 ahead / 81 behind、MERGEABLE。
- 依存: base PR [359]。本文参照（依存とは限らない）[348]。
- main/公開版反映・重複: no-anchor5kは既知相手開発比較。独立finalではない。 全patch逆適用=False、同blob 0 files。
- CI: checks未報告、bound head `7c281b4750e6929264cfc9ed476ca39afb9e1715`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。mode別結果と限界を保存し未知相手/HOLD解除と混同しない。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #361 — D. 研究保存

- 目的・価値: D03 Iron: add unseen-opponent controller evaluation suite。未使用評価の独立性保全。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/361](https://github.com/Koki-Minoda/badugi-app/pull/361)。取得 `2026-12-28T02:46:31.991496+00:00`、更新 `2026-11-17T05:02:36Z`、Draft=True。
- head `a22722dc79d59717750da1e65e8f242d72602c35` (codex/mgx-iron-unknown-opponents-20261117) / base `7c281b4750e6929264cfc9ed476ca39afb9e1715` (codex/mgx-iron-no-anchor-20261117)。PR差分 7 files +184/-27。main比 19 ahead / 81 behind、MERGEABLE。
- 依存: base PR [360]。本文参照（依存とは限らない）[348]。
- main/公開版反映・重複: unknown-v1の旧逐次比較。後続ではrejected holdoutとして閉鎖。 全patch逆適用=False、同blob 0 files。
- CI: checks未報告、bound head `a22722dc79d59717750da1e65e8f242d72602c35`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。#386等後続制約を優先してholdout再使用を禁止、古いcollecting記載を訂正候補へ。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #386 — D. 研究保存

- 目的・価値: D03 Iron: freeze constrained continuation rate。局所利益と全体品質を分離。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/386](https://github.com/Koki-Minoda/badugi-app/pull/386)。取得 `2026-12-28T02:46:31.617312+00:00`、更新 `2026-11-17T09:16:50Z`、Draft=True。
- head `14a6eb7df56110b1f95f55a90b232e67ba914769` (codex/mgx-iron-constrained-update-20261117) / base `a22722dc79d59717750da1e65e8f242d72602c35` (codex/mgx-iron-unknown-opponents-20261117)。PR差分 3 files +100/-5。main比 20 ahead / 81 behind、MERGEABLE。
- 依存: base PR [361]。本文参照（依存とは限らない）[361]。
- main/公開版反映・重複: 低LR既知開発比較はcash劣化、事前ルールでcheckpoint31維持。 全patch逆適用=False、同blob 0 files。
- CI: checks未報告、bound head `14a6eb7df56110b1f95f55a90b232e67ba914769`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。HOLD理由を原本と接続しunknown-v1再利用なし。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #387 — D. 研究保存

- 目的・価値: D03 Iron: freeze low-rate Pro-anchor diagnostic。既存原因仮説の再利用。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/387](https://github.com/Koki-Minoda/badugi-app/pull/387)。取得 `2026-12-28T02:46:31.560710+00:00`、更新 `2026-11-17T10:01:16Z`、Draft=True。
- head `94420bc4210114ecd98d389a4c64f87d20ddf2fa` (codex/mgx-iron-anchor-rate-20261117) / base `14a6eb7df56110b1f95f55a90b232e67ba914769` (codex/mgx-iron-constrained-update-20261117)。PR差分 1 files +53/-0。main比 21 ahead / 81 behind、MERGEABLE。
- 依存: base PR [386]。本文参照（依存とは限らない）[386]。
- main/公開版反映・重複: Pro-anchor低LRの旧5k原因実験plan。製品採用証拠でない。 全patch逆適用=False、同blob 0 files。
- CI: checks未報告、bound head `94420bc4210114ecd98d389a4c64f87d20ddf2fa`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。前後cycleの結果と結び、未完/旧planの再起動なし。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #390 — D. 研究保存

- 目的・価値: Draft: normalize occupied-seat Badugi observations for Iron candidates。人数featureの意味を保全。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/390](https://github.com/Koki-Minoda/badugi-app/pull/390)。取得 `2026-12-28T02:46:30.373660+00:00`、更新 `2026-11-17T10:39:24Z`、Draft=True。
- head `ede13dd375d2e0b18a126656d3e8f414df07f7d7` (codex/mgx-iron-occupied-seat-observation-20261117) / base `94420bc4210114ecd98d389a4c64f87d20ddf2fa` (codex/mgx-iron-anchor-rate-20261117)。PR差分 2 files +141/-0。main比 22 ahead / 81 behind、MERGEABLE。
- 依存: base PR [387]。本文参照（依存とは限らない）[]。
- main/公開版反映・重複: occupied-seat observation v3候補。現学習/推論へ未接続。 全patch逆適用=False、同blob 0 files。
- CI: checks未報告、bound head `ede13dd375d2e0b18a126656d3e8f414df07f7d7`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。Lab現96入力契約との重複を照合しprototypeとして保存。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #391 — D. 研究保存

- 目的・価値: D03: isolate K-high pat first-street raise diagnosis。不確実な戦略の誤採用防止。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/391](https://github.com/Koki-Minoda/badugi-app/pull/391)。取得 `2026-12-28T02:46:30.077362+00:00`、更新 `2026-11-17T11:30:35Z`、Draft=True。
- head `e60903ed802ba4852544f50aaabde1e25d3ac829` (codex/mgx-iron-k-pat-first-street-diagnostic-20261117) / base `ede13dd375d2e0b18a126656d3e8f414df07f7d7` (codex/mgx-iron-occupied-seat-observation-20261117)。PR差分 2 files +48/-1。main比 23 ahead / 81 behind、MERGEABLE。
- 依存: base PR [390]。本文参照（依存とは限らない）[390]。
- main/公開版反映・重複: K-high pat初手raise局所比較、負cellあり普遍戦略でない。 全patch逆適用=False、同blob 0 files。
- CI: checks未報告、bound head `e60903ed802ba4852544f50aaabde1e25d3ac829`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。開発相手条件と負cellを保全し公開raise chartへ転用しない。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #392 — D. 研究保存

- 目的・価値: D03: isolate nine-low first-street value raise diagnosis。研究失敗の再利用。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/392](https://github.com/Koki-Minoda/badugi-app/pull/392)。取得 `2026-12-28T02:46:29.970404+00:00`、更新 `2026-11-17T11:43:49Z`、Draft=True。
- head `9217041d6187fe31054e43d4e0694d8829a75e14` (codex/mgx-iron-nine-low-value-diagnostic-20261117) / base `e60903ed802ba4852544f50aaabde1e25d3ac829` (codex/mgx-iron-k-pat-first-street-diagnostic-20261117)。PR差分 2 files +51/-6。main比 24 ahead / 81 behind、MERGEABLE。
- 依存: base PR [391]。本文参照（依存とは限らない）[391]。
- main/公開版反映・重複: nine-low初手raise診断。旧相手が手札無視でfoldなし。 全patch逆適用=False、同blob 0 files。
- CI: checks未報告、bound head `9217041d6187fe31054e43d4e0694d8829a75e14`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。相手分布の欠陥と原本を保存し局所改善を強さと扱わない。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #394 — D. 研究保存

- 目的・価値: Draft: add hand-aware known-development Badugi opponents。相手分布の来歴追跡。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/394](https://github.com/Koki-Minoda/badugi-app/pull/394)。取得 `2026-12-28T02:46:29.739106+00:00`、更新 `2026-11-17T12:14:45Z`、Draft=True。
- head `c740d6e2942b3e94d2741cf3fdb6049733a5f32e` (codex/mgx-iron-hand-aware-known-opponents-20261117) / base `9217041d6187fe31054e43d4e0694d8829a75e14` (codex/mgx-iron-nine-low-value-diagnostic-20261117)。PR差分 2 files +177/-0。main比 25 ahead / 81 behind、MERGEABLE。
- 依存: base PR [392]。本文参照（依存とは限らない）[392]。
- main/公開版反映・重複: 4種hand-aware既知開発相手、5k安全性のみ。 全patch逆適用=False、同blob 0 files。
- CI: checks未報告、bound head `c740d6e2942b3e94d2741cf3fdb6049733a5f32e`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。後続#401/Labの相手管理に重複接続し研究保存。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #395 — D. 研究保存

- 目的・価値: Draft: add actor-visible Badugi range belief prototype。range推定の知識保全。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/395](https://github.com/Koki-Minoda/badugi-app/pull/395)。取得 `2026-12-28T02:46:28.752420+00:00`、更新 `2026-11-17T22:54:10Z`、Draft=True。
- head `1ac951789c9b8c5ed8ef3172db83ee747928eaf7` (codex/mgx-badugi-public-range-belief-20261117) / base `c740d6e2942b3e94d2741cf3fdb6049733a5f32e` (codex/mgx-iron-hand-aware-known-opponents-20261117)。PR差分 11 files +1165/-0。main比 35 ahead / 81 behind、MERGEABLE。
- 依存: base PR [394]。本文参照（依存とは限らない）[394, 396]。
- main/公開版反映・重複: actor-visible range belief prototype、uncalibrated。 全patch逆適用=False、同blob 0 files。
- CI: checks未報告、bound head `1ac951789c9b8c5ed8ef3172db83ee747928eaf7`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。#397/#398/#477の依存を保存し公開action overrideしない。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #397 — D. 研究保存

- 目的・価値: D03 candidate conditional action likelihood (development only)。posterior検証の再利用。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/397](https://github.com/Koki-Minoda/badugi-app/pull/397)。取得 `2026-12-28T02:46:28.416726+00:00`、更新 `2026-11-17T23:00:15Z`、Draft=True。
- head `ac0985cbe88d7a30f94a8bedac67f4a554b8daae` (codex/mgx-badugi-conditional-range-20261118) / base `1ac951789c9b8c5ed8ef3172db83ee747928eaf7` (codex/mgx-badugi-public-range-belief-20261117)。PR差分 5 files +203/-16。main比 37 ahead / 81 behind、MERGEABLE。
- 依存: base PR [395]。本文参照（依存とは限らない）[395, 396]。
- main/公開版反映・重複: conditional likelihood開発用、独立強度未確認。 全patch逆適用=False、同blob 0 files。
- CI: checks未報告、bound head `ac0985cbe88d7a30f94a8bedac67f4a554b8daae`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。#398後継と入出力の差を記録し既存研究へ接続。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #398 — D. 研究保存

- 目的・価値: D03 candidate public-history profiled action likelihood。履歴推定の安全な研究。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/398](https://github.com/Koki-Minoda/badugi-app/pull/398)。取得 `2026-12-28T02:46:28.291740+00:00`、更新 `2026-11-17T23:52:41Z`、Draft=True。
- head `f545cd182b8bfce177a026ae7ecab85e50443369` (codex/mgx-badugi-history-profile-20261118) / base `ac0985cbe88d7a30f94a8bedac67f4a554b8daae` (codex/mgx-badugi-conditional-range-20261118)。PR差分 7 files +399/-1。main比 40 ahead / 81 behind、MERGEABLE。
- 依存: base PR [397]。本文参照（依存とは限らない）[397]。
- main/公開版反映・重複: public-history profiled likelihood候補、#399依存。 全patch逆適用=False、同blob 0 files。
- CI: checks未報告、bound head `f545cd182b8bfce177a026ae7ecab85e50443369`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。public/private境界と校正未確認を保存。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #399 — D. 研究保存

- 目的・価値: D03 Iron: isolated paired legal-action EV diagnostics。局所EVと自然戦の区別。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/399](https://github.com/Koki-Minoda/badugi-app/pull/399)。取得 `2026-12-28T02:46:27.978197+00:00`、更新 `2026-11-18T01:07:47Z`、Draft=True。
- head `349075ae3e1b5e0ec65687e6a3daf46c8d08b49d` (codex/mgx-badugi-range-action-ev-20261118) / base `f545cd182b8bfce177a026ae7ecab85e50443369` (codex/mgx-badugi-history-profile-20261118)。PR差分 2 files +159/-0。main比 41 ahead / 81 behind、MERGEABLE。
- 依存: base PR [398]。本文参照（依存とは限らない）[398]。
- main/公開版反映・重複: paired legal-action EV局所診断、自然対戦証明でない。 全patch逆適用=False、同blob 0 files。
- CI: checks未報告、bound head `349075ae3e1b5e0ec65687e6a3daf46c8d08b49d`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。M3/M4と用途を分離し既使用条件の原本のみ保全。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #401 — D. 研究保存

- 目的・価値: Isolate hand-aware opponent curriculum for Iron training。学習相手設計を保存。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/401](https://github.com/Koki-Minoda/badugi-app/pull/401)。取得 `2026-12-28T02:46:27.000281+00:00`、更新 `2026-11-18T01:54:26Z`、Draft=True。
- head `e724cce97b85194e867f7f3057ae41ea8a3abbcd` (codex/mgx-badugi-hand-aware-train-20261118) / base `349075ae3e1b5e0ec65687e6a3daf46c8d08b49d` (codex/mgx-badugi-range-action-ev-20261118)。PR差分 4 files +151/-20。main比 43 ahead / 81 behind、MERGEABLE。
- 依存: base PR [399]。本文参照（依存とは限らない）[398, 399, 400]。
- main/公開版反映・重複: hand-aware curriculum候補、現在公開trainerとは独立。 全patch逆適用=False、同blob 0 files。
- CI: checks未報告、bound head `e724cce97b85194e867f7f3057ae41ea8a3abbcd`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。#400と自然gate HOLDの現原本へ接続し新学習を重複しない。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #403 — D. 研究保存

- 目的・価値: Candidate DRAW context and isolated PAT-response opponents。DRAW診断の再現。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/403](https://github.com/Koki-Minoda/badugi-app/pull/403)。取得 `2026-12-28T02:46:26.786016+00:00`、更新 `2026-11-18T07:45:02Z`、Draft=True。
- head `2aa9e28d64e60c3b4cc7efda26ab4cc347155576` (codex/mgx-badugi-conditional-snow-20261118) / base `e724cce97b85194e867f7f3057ae41ea8a3abbcd` (codex/mgx-badugi-hand-aware-train-20261118)。PR差分 4 files +171/-3。main比 45 ahead / 81 behind、MERGEABLE。
- 依存: base PR [401]。本文参照（依存とは限らない）[401, 402]。
- main/公開版反映・重複: DRAW context/PAT response候補、現公開モデル不変。 全patch逆適用=False、同blob 0 files。
- CI: checks未報告、bound head `2aa9e28d64e60c3b4cc7efda26ab4cc347155576`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。#475/#477依存と私的情報不変検証の適用範囲を保存。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #406 — D. 研究保存

- 目的・価値: Record public PAT response history for Iron diagnosis。公開情報だけの診断。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/406](https://github.com/Koki-Minoda/badugi-app/pull/406)。取得 `2026-12-28T02:46:26.587053+00:00`、更新 `2026-11-18T08:44:34Z`、Draft=True。
- head `f343ecc3df11efa2999a6766ef9b9df5397309ec` (codex/mgx-badugi-pat-response-history-20261118) / base `2aa9e28d64e60c3b4cc7efda26ab4cc347155576` (codex/mgx-badugi-conditional-snow-20261118)。PR差分 5 files +264/-5。main比 47 ahead / 81 behind、MERGEABLE。
- 依存: base PR [403]。本文参照（依存とは限らない）[402, 403]。
- main/公開版反映・重複: public PAT response history記録、戦略変更ではない。 全patch逆適用=False、同blob 0 files。
- CI: checks未報告、bound head `f343ecc3df11efa2999a6766ef9b9df5397309ec`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。#403依存と実controller公開時点を保存しLab履歴検算と重複確認。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #408 — B. 部分採用

- 目的・価値: D03: reject aliased deck seeds before frozen evaluation。holdout汚染の防止。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/408](https://github.com/Koki-Minoda/badugi-app/pull/408)。取得 `2026-12-28T02:46:26.306690+00:00`、更新 `2026-11-18T08:36:19Z`、Draft=True。
- head `3624ee8abb73880f4408f7523da5fd4665bf4a18` (codex/mgx-badugi-deck-seed-preflight-20261118) / base `2a618d2756c9d021d5c0ed0c6da92e320a4f9b52` (main)。PR差分 2 files +46/-0。main比 1 ahead / 57 behind、MERGEABLE。
- 依存: base PR main/非open親。本文参照（依存とは限らない）[407]。
- main/公開版反映・重複: 実効deck seed alias拒否、#353と同ファイルの累積候補。 全patch逆適用=False、同blob 0 files。
- CI: {'SUCCESS': 17, 'FAILURE': 1, 'SKIPPED': 1}、bound head `3624ee8abb73880f4408f7523da5fd4665bf4a18`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。#353/Lab #517/#667等の衝突照合を優先し不足部分だけ分離。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #412 — D. 研究保存

- 目的・価値: D03: add proactive decision leak discovery audit。異常戦略の再検出防止。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/412](https://github.com/Koki-Minoda/badugi-app/pull/412)。取得 `2026-12-28T02:46:25.256476+00:00`、更新 `2026-11-18T10:52:50Z`、Draft=True。
- head `2cb3bea0114f5f5ae2f7c7f9d5203930607b1208` (codex/mgx-iron-leak-discovery-20261118) / base `2aa9e28d64e60c3b4cc7efda26ab4cc347155576` (codex/mgx-badugi-conditional-snow-20261118)。PR差分 3 files +404/-0。main比 47 ahead / 81 behind、MERGEABLE。
- 依存: base PR [403]。本文参照（依存とは限らない）[403, 411]。
- main/公開版反映・重複: proactive leak discovery監査、自然戦/独立評価ではない。 全patch逆適用=False、同blob 0 files。
- CI: checks未報告、bound head `2cb3bea0114f5f5ae2f7c7f9d5203930607b1208`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。#411原本、#413/#460後継と結び研究保存。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #413 — D. 研究保存

- 目的・価値: D03: compare fold policies across all post-draw streets。局所診断の再利用。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/413](https://github.com/Koki-Minoda/badugi-app/pull/413)。取得 `2026-12-28T02:46:25.108713+00:00`、更新 `2026-11-18T11:02:56Z`、Draft=True。
- head `b6f01cbdaac5c4a1697bd3adc1f1a4beb7676444` (codex/mgx-iron-all-street-fold-20261118) / base `2cb3bea0114f5f5ae2f7c7f9d5203930607b1208` (codex/mgx-iron-leak-discovery-20261118)。PR差分 6 files +658/-0。main比 48 ahead / 81 behind、MERGEABLE。
- 依存: base PR [412]。本文参照（依存とは限らない）[411, 412]。
- main/公開版反映・重複: post-draw全street fold局所比較、自然session未認定。 全patch逆適用=False、同blob 0 files。
- CI: checks未報告、bound head `b6f01cbdaac5c4a1697bd3adc1f1a4beb7676444`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。正負cellと選択条件を原本で保持、研究採用と本番分離。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #430 — A. 優先統合

- 目的・価値: Shorten local MTT CPU action waits。MTT開始/反応待ちを短縮。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/430](https://github.com/Koki-Minoda/badugi-app/pull/430)。取得 `2026-12-28T02:46:25.055865+00:00`、更新 `2026-11-21T05:38:53Z`、Draft=True。
- head `d5e2e55c18bc12f0ab5aa93b7c656954144f799c` (codex/mgx-mtt-start-latency-20261121) / base `45c7a36627be2d632884b426accb546b16a8bc10` (main)。PR差分 4 files +89/-3。main比 1 ahead / 51 behind、MERGEABLE。
- 依存: base PR main/非open親。本文参照（依存とは限らない）[]。
- main/公開版反映・重複: MTT CPU action wait短縮、4ファイル51behind。 全patch逆適用=False、同blob 0 files。
- CI: {'SUCCESS': 18, 'SKIPPED': 1}、bound head `d5e2e55c18bc12f0ab5aa93b7c656954144f799c`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。#417/#433と優先接続。現main最小適用→timer回帰→Cash/MTT実機確認。
- 12/31見込み: 12/30までに修正・同SHA検証を進め12/31に統合可否の記録。CI/security/独立QMが未通過なら統合見込み未確定。

### #456 — C. 代替・統合済み

- 目的・価値: Bound browser diagnostics and measure repeated mobile switching。診断蓄積抑制と障害証拠保全。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/456](https://github.com/Koki-Minoda/badugi-app/pull/456)。取得 `2026-12-28T02:46:24.796425+00:00`、更新 `2026-11-21T06:30:36Z`、Draft=True。
- head `288d3baa1ef36a00a3fa4a1217ad06ed7a137e9f` (codex/mgx-mobile-switch-performance) / base `c15e307244e891c38b254663586f43acfd74c81b` (codex/mgx-mobile-cash-mtt-crosscheck)。PR差分 22 files +8454/-3。main比 2 ahead / 50 behind、MERGEABLE。
- 依存: base PR main/非open親。本文参照（依存とは限らない）[417, 423, 433]。
- main/公開版反映・重複: 診断上限制御4ファイルがmainとblob一致、#509で実装採用済み。残18ファイルは旧実験証拠。 全patch逆適用=False、同blob 4 files。
- CI: checks未報告、bound head `288d3baa1ef36a00a3fa4a1217ad06ed7a137e9f`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。実装の二重統合を避け、pressure診断証拠を保存してclose可否はCEOへ。#417未解消。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #460 — D. 研究保存

- 目的・価値: D03 Iron: candidate first-draw count guard。DRAW問題の原因追跡。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/460](https://github.com/Koki-Minoda/badugi-app/pull/460)。取得 `2026-12-28T02:46:23.661469+00:00`、更新 `2026-11-21T09:48:32Z`、Draft=True。
- head `e334f28aec72060eb8ebd52f94ce3cd703c45c6e` (codex/d03-first-draw-count) / base `2cb3bea0114f5f5ae2f7c7f9d5203930607b1208` (codex/mgx-iron-leak-discovery-20261118)。PR差分 2 files +93/-0。main比 46 ahead / 81 behind、MERGEABLE。
- 依存: base PR [412]。本文参照（依存とは限らない）[459]。
- main/公開版反映・重複: candidate first-draw count guardは研究ルール、自然戦評価なし。 全patch逆適用=False、同blob 0 files。
- CI: checks未報告、bound head `e334f28aec72060eb8ebd52f94ce3cd703c45c6e`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。#459とselected safety範囲を保存し公開policyへ転用しない。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #475 — D. 研究保存

- 目的・価値: Screen actor hand seeds for rare Badugi predraw ranges。rare局面の研究再現。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/475](https://github.com/Koki-Minoda/badugi-app/pull/475)。取得 `2026-12-28T02:46:23.458614+00:00`、更新 `2026-11-23T09:29:57Z`、Draft=True。
- head `f876595b6e9c78670ea4ab1bf30830495d258e2e` (codex/mgx-badugi-conditioned-deck-range) / base `2aa9e28d64e60c3b4cc7efda26ab4cc347155576` (codex/mgx-badugi-conditional-snow-20261118)。PR差分 2 files +173/-0。main比 47 ahead / 81 behind、MERGEABLE。
- 依存: base PR [403]。本文参照（依存とは限らない）[403, 476]。
- main/公開版反映・重複: rare actor-hand screenとselected局所比較。自然頻度・未知相手未確認。 全patch逆適用=False、同blob 0 files。
- CI: checks未報告、bound head `f876595b6e9c78670ea4ab1bf30830495d258e2e`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。#476原本と用途を照合し未使用seedを新規消費しない。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #477 — D. 研究保存

- 目的・価値: Draft: split rare five-low Badugi opponent range。モデルDRAW異常の根拠保全。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/477](https://github.com/Koki-Minoda/badugi-app/pull/477)。取得 `2026-12-28T02:46:23.430775+00:00`、更新 `2026-11-25T01:56:11Z`、Draft=True。
- head `af058a525e8e87f63266346cc5a51f6d4ffef4c3` (codex/mgx-badugi-five-low-range) / base `f876595b6e9c78670ea4ab1bf30830495d258e2e` (codex/mgx-badugi-conditioned-deck-range)。PR差分 10 files +358/-20。main比 52 ahead / 81 behind、MERGEABLE。
- 依存: base PR [475]。本文参照（依存とは限らない）[396, 475, 476, 478]。
- main/公開版反映・重複: fine range prototype。旧selected Pro final DRAW異常は#478、校正未完。 全patch逆適用=False、同blob 0 files。
- CI: checks未報告、bound head `af058a525e8e87f63266346cc5a51f6d4ffef4c3`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。#478現原本とpublic routeを照合、研究保存と製品障害を分離。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #480 — D. 研究保存

- 目的・価値: [Draft] D03 M2 opening-hand stratification contract。偏った標本の誤解防止。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/480](https://github.com/Koki-Minoda/badugi-app/pull/480)。取得 `2026-12-28T02:46:23.128015+00:00`、更新 `2026-11-26T05:32:04Z`、Draft=True。
- head `6e3f249f5c70037378f86e2c403bfac11855b68a` (codex/mgx-d03-entry-m2-sampling-20261126) / base `bb25f6709937b709cc28144ca7098caec06a38d1` (main)。PR差分 2 files +254/-0。main比 1 ahead / 11 behind、MERGEABLE。
- 依存: base PR main/非open親。本文参照（依存とは限らない）[476]。
- main/公開版反映・重複: M2 stratification設計。現mainにV3 bridgeなし、samplingだけでは実行不可。 全patch逆適用=False、同blob 0 files。
- CI: {'SUCCESS': 17, 'FAILURE': 1, 'SKIPPED': 1}、bound head `6e3f249f5c70037378f86e2c403bfac11855b68a`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。#482/#508依存と有限cap・衝突監査未完を保存。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #481 — D. 研究保存

- 目的・価値: D03: exact one-draw distributions for all starting-hand keeps。根拠ある札確率の再利用。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/481](https://github.com/Koki-Minoda/badugi-app/pull/481)。取得 `2026-12-28T02:46:21.940246+00:00`、更新 `2026-11-26T05:34:49Z`、Draft=True。
- head `0434de04a9b655a7fdb7f9da2ad94a3cf429e9ab` (codex/d03-draw1-exact) / base `bb25f6709937b709cc28144ca7098caec06a38d1` (main)。PR差分 8 files +502/-0。main比 1 ahead / 11 behind、MERGEABLE。
- 依存: base PR main/非open親。本文参照（依存とは限らない）[476, 479]。
- main/公開版反映・重複: 全16keepの厳密一draw分布。多streetEV/強さの証明でない。 全patch逆適用=False、同blob 0 files。
- CI: {'FAILURE': 1, 'SUCCESS': 17, 'SKIPPED': 1}、bound head `0434de04a9b655a7fdb7f9da2ad94a3cf429e9ab`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。7.1MB原本とmap監査を保全、#484依存を記録し再計算不要。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #482 — D. 研究保存

- 目的・価値: [MGX D03] Add isolated M2 real-controller entry collector。安全な研究収集契約。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/482](https://github.com/Koki-Minoda/badugi-app/pull/482)。取得 `2026-12-28T02:46:21.763800+00:00`、更新 `2026-11-26T06:03:34Z`、Draft=True。
- head `97b1ad02fb10eac81f9bdf87a57d599b2f40ceee` (codex/mgx-d03-entry-m2-collector-20261126) / base `af058a525e8e87f63266346cc5a51f6d4ffef4c3` (codex/mgx-badugi-five-low-range)。PR差分 12 files +1510/-0。main比 57 ahead / 81 behind、MERGEABLE。
- 依存: base PR [477]。本文参照（依存とは限らない）[476, 477, 480]。
- main/公開版反映・重複: candidate real-controller collector。旧seed reservation衝突・来歴未完。 全patch逆適用=False、同blob 0 files。
- CI: checks未報告、bound head `97b1ad02fb10eac81f9bdf87a57d599b2f40ceee`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。#508/Lab台帳との重複を整理しcollector実行承認とcode reviewを分離。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #484 — D. 研究保存

- 目的・価値: D03: freeze actor-visible three-draw policy study design。将来実験の停止線を保全。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/484](https://github.com/Koki-Minoda/badugi-app/pull/484)。取得 `2026-12-28T02:46:21.754957+00:00`、更新 `2026-11-26T05:52:47Z`、Draft=True。
- head `17f337c1c9206758ad96c0233deaa4619483c896` (codex/d03-draw3-policy-design) / base `bb25f6709937b709cc28144ca7098caec06a38d1` (main)。PR差分 2 files +143/-0。main比 1 ahead / 11 behind、MERGEABLE。
- 依存: base PR main/非open親。本文参照（依存とは限らない）[476, 477, 479, 481, 483]。
- main/公開版反映・重複: 3draw actor-visible比較の事前設計のみ。pilot未実施。 全patch逆適用=False、同blob 0 files。
- CI: {'SUCCESS': 18, 'SKIPPED': 1}、bound head `17f337c1c9206758ad96c0233deaa4619483c896`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。#481依存、keep route/collector/seed/SHAの解除条件を保存。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #485 — D. 研究保存

- 目的・価値: [MGX D03] Classify M2 seed collisions by source format。誤予約の再利用防止。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/485](https://github.com/Koki-Minoda/badugi-app/pull/485)。取得 `2026-12-28T02:46:21.427464+00:00`、更新 `2026-11-26T06:37:47Z`、Draft=True。
- head `16b83081f4724e1c30e5f5ad71c6cb1f0123bbe4` (codex/mgx-d03-entry-m2-source-aware-audit-20261126) / base `97b1ad02fb10eac81f9bdf87a57d599b2f40ceee` (codex/mgx-d03-entry-m2-collector-20261126)。PR差分 2 files +241/-22。main比 59 ahead / 81 behind、MERGEABLE。
- 依存: base PR [482]。本文参照（依存とは限らない）[476, 482]。
- main/公開版反映・重複: source別seed衝突分類。旧1.5M予約は実衝突あり無効。 全patch逆適用=False、同blob 0 files。
- CI: checks未報告、bound head `16b83081f4724e1c30e5f5ad71c6cb1f0123bbe4`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。#486〜492の後続scopeと統合して旧GOを再使用しない。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #486 — D. 研究保存

- 目的・価値: Audit recorded Badugi hand-trace deck seeds。sample監査の限界明示。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/486](https://github.com/Koki-Minoda/badugi-app/pull/486)。取得 `2026-12-28T02:46:20.091987+00:00`、更新 `2026-11-26T07:48:08Z`、Draft=True。
- head `66fe16564bcd3e7a9edb54092234ca36aa01cc87` (codex/mgx-d03-entry-m2-handtrace-audit-20261126) / base `16b83081f4724e1c30e5f5ad71c6cb1f0123bbe4` (codex/mgx-d03-entry-m2-source-aware-audit-20261126)。PR差分 2 files +53/-0。main比 60 ahead / 81 behind、MERGEABLE。
- 依存: base PR [485]。本文参照（依存とは限らない）[476, 485]。
- main/公開版反映・重複: hand-trace producer監査、sample1656は全row証明でない。 全patch逆適用=False、同blob 0 files。
- CI: checks未報告、bound head `66fe16564bcd3e7a9edb54092234ca36aa01cc87`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。#487全scanとの役割差とhashを保存。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #487 — D. 研究保存

- 目的・価値: Index recorded Badugi hand-trace deck seeds。seed照合費用を削減。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/487](https://github.com/Koki-Minoda/badugi-app/pull/487)。取得 `2026-12-28T02:46:20.023822+00:00`、更新 `2026-11-26T08:05:02Z`、Draft=True。
- head `8eeda5ef253846946f941418869f490f8179eee6` (codex/mgx-d03-entry-m2-handtrace-index-20261126) / base `66fe16564bcd3e7a9edb54092234ca36aa01cc87` (codex/mgx-d03-entry-m2-handtrace-audit-20261126)。PR差分 2 files +255/-0。main比 61 ahead / 81 behind、MERGEABLE。
- 依存: base PR [486]。本文参照（依存とは限らない）[476, 486]。
- main/公開版反映・重複: 828既存traceのsource-aware seed index、用途分離は別。 全patch逆適用=False、同blob 0 files。
- CI: checks未報告、bound head `8eeda5ef253846946f941418869f490f8179eee6`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。#488/#489依存と未解決sourceを追跡し再fullscanしない。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #488 — D. 研究保存

- 目的・価値: Index source-aware Badugi experiment deck exclusions。衝突監査の知識保全。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/488](https://github.com/Koki-Minoda/badugi-app/pull/488)。取得 `2026-12-28T02:46:19.988292+00:00`、更新 `2026-11-26T08:17:03Z`、Draft=True。
- head `67e725fb16bfafb8cf9f356a9b639a3df43957d5` (codex/mgx-d03-entry-m2-experiment-index-20261126) / base `8eeda5ef253846946f941418869f490f8179eee6` (codex/mgx-d03-entry-m2-handtrace-index-20261126)。PR差分 2 files +307/-0。main比 62 ahead / 81 behind、MERGEABLE。
- 依存: base PR [487]。本文参照（依存とは限らない）[487]。
- main/公開版反映・重複: source-aware experiment index、旧予約union91456衝突。 全patch逆適用=False、同blob 0 files。
- CI: checks未報告、bound head `67e725fb16bfafb8cf9f356a9b639a3df43957d5`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。既存indexと#489残sourceの関係を保全、ゼロ交差をGO扱いしない。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #489 — D. 研究保存

- 目的・価値: Audit residual M2 experiment and schedule seeds。来歴未確認の誤実行防止。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/489](https://github.com/Koki-Minoda/badugi-app/pull/489)。取得 `2026-12-28T02:46:19.617681+00:00`、更新 `2026-11-26T08:30:44Z`、Draft=True。
- head `1cc74989ccffb7a8323459888c6bb13727a250d1` (codex/mgx-d03-entry-m2-last-sources-20261126) / base `67e725fb16bfafb8cf9f356a9b639a3df43957d5` (codex/mgx-d03-entry-m2-experiment-index-20261126)。PR差分 2 files +291/-0。main比 65 ahead / 81 behind、MERGEABLE。
- 依存: base PR [488]。本文参照（依存とは限らない）[488]。
- main/公開版反映・重複: 残75実験/12schedule index、50root source未解決。 全patch逆適用=False、同blob 0 files。
- CI: checks未報告、bound head `1cc74989ccffb7a8323459888c6bb13727a250d1`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。#492後続とLab現provenanceを照合し旧unresolved件数を現在と断定しない。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #490 — D. 研究保存

- 目的・価値: Summarize Badugi M2 opportunity deficits after safety collection。研究被覆不足の明示。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/490](https://github.com/Koki-Minoda/badugi-app/pull/490)。取得 `2026-12-28T02:46:18.250786+00:00`、更新 `2026-11-26T09:53:50Z`、Draft=True。
- head `a2f8e0439a2e6da96128cd9d2b8082fe1b4ed2db` (codex/mgx-d03-entry-m2-gap-ledger-20261126) / base `97b1ad02fb10eac81f9bdf87a57d599b2f40ceee` (codex/mgx-d03-entry-m2-collector-20261126)。PR差分 3 files +351/-0。main比 60 ahead / 81 behind、MERGEABLE。
- 依存: base PR [482]。本文参照（依存とは限らない）[476, 482]。
- main/公開版反映・重複: completed collectorと265cell quotaの照合。zero rowsは強さでない。 全patch逆適用=False、同blob 0 files。
- CI: checks未報告、bound head `a2f8e0439a2e6da96128cd9d2b8082fe1b4ed2db`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。sampling/plan/raw hashと#476を接続して研究保存。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #492 — D. 研究保存

- 目的・価値: [MGX D03] Expand residual M2 root seeds across recorded hands。seed alias再利用防止。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/492](https://github.com/Koki-Minoda/badugi-app/pull/492)。取得 `2026-12-28T02:46:18.115440+00:00`、更新 `2026-11-26T09:50:59Z`、Draft=True。
- head `6dab89665d04b35b35c81993aad3d40b8571be36` (codex/m2-root50-derived) / base `1cc74989ccffb7a8323459888c6bb13727a250d1` (codex/mgx-d03-entry-m2-last-sources-20261126)。PR差分 2 files +320/-0。main比 67 ahead / 81 behind、MERGEABLE。
- 依存: base PR [489]。本文参照（依存とは限らない）[489, 491]。
- main/公開版反映・重複: 17source展開・残33root未解決の旧index。 全patch逆適用=False、同blob 0 files。
- CI: checks未報告、bound head `6dab89665d04b35b35c81993aad3d40b8571be36`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。#491現scopeと照合しfailed reservation/NO_GOを保持。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #493 — C. 代替・統合済み

- 目的・価値: test: keep hand-review result open during save E2E。学習QA安定化済み差分の整理。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/493](https://github.com/Koki-Minoda/badugi-app/pull/493)。取得 `2026-12-28T02:46:17.781386+00:00`、更新 `2026-11-26T11:31:26Z`、Draft=True。
- head `fd589275ffdb9ad26b206c8a4696c603b112dc0d` (codex/hand-review-e2e-auto-next-20261126) / base `bb25f6709937b709cc28144ca7098caec06a38d1` (main)。PR差分 1 files +4/-1。main比 1 ahead / 11 behind、MERGEABLE。
- 依存: base PR main/非open親。本文参照（依存とは限らない）[480]。
- main/公開版反映・重複: 唯一の変更ファイルがmainとblob一致し全patch reverse-check成功。#504後mainに同差分あり。 全patch逆適用=True、同blob 1 files。
- CI: {'SUCCESS': 18, 'SKIPPED': 1}、bound head `fd589275ffdb9ad26b206c8a4696c603b112dc0d`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。重複統合不要。証拠を提示してclose判断待ち、branch削除なし。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #494 — D. 研究保存

- 目的・価値: [Draft] Run main-base CI for Badugi M2 opportunity collection and seed audits。累積研究依存の見通し改善。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/494](https://github.com/Koki-Minoda/badugi-app/pull/494)。取得 `2026-12-28T02:46:17.669321+00:00`、更新 `2026-11-26T11:50:33Z`、Draft=True。
- head `5c6718a188d3cbeee86877438a17372f7c50b8eb` (codex/mgx-d03-entry-m2-integration-20261126) / base `bb25f6709937b709cc28144ca7098caec06a38d1` (main)。PR差分 75 files +7213/-54。main比 72 ahead / 81 behind、MERGEABLE。
- 依存: base PR main/非open親。本文参照（依存とは限らない）[480, 490, 492, 493]。
- main/公開版反映・重複: 75file main-base CI carrier、#492/#490/#493を包含。 全patch逆適用=False、同blob 0 files。
- CI: {'SUCCESS': 18, 'SKIPPED': 1}、bound head `5c6718a188d3cbeee86877438a17372f7c50b8eb`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。研究stack保存、#493採用済みを重複除去しCI成功をM2実行許可としない。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #495 — D. 研究保存

- 目的・価値: [Draft] Record attempts and later predraw decisions for Badugi M2 pilot。pilot上限と停止線保全。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/495](https://github.com/Koki-Minoda/badugi-app/pull/495)。取得 `2026-12-28T02:46:16.153183+00:00`、更新 `2026-11-26T19:53:25Z`、Draft=True。
- head `cce8f7ed7eba36bc9132b5b421efa37ab1c8c22b` (codex/mgx-d03-entry-m2-priority-zero-20261126) / base `5c6718a188d3cbeee86877438a17372f7c50b8eb` (codex/mgx-d03-entry-m2-integration-20261126)。PR差分 16 files +1631/-14。main比 80 ahead / 81 behind、MERGEABLE。
- 依存: base PR [494]。本文参照（依存とは限らない）[496]。
- main/公開版反映・重複: 62condition M2 pilot、1391100 preview上限等の旧plan。#496同head。 全patch逆適用=False、同blob 0 files。
- CI: {'SUCCESS': 18, 'SKIPPED': 1}、bound head `cce8f7ed7eba36bc9132b5b421efa37ab1c8c22b`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。#496/#508とcode重複を記録し新reservation/来歴確定なしで実行しない。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #496 — D. 研究保存

- 目的・価値: [Draft] Validate the Badugi M2 priority pilot pipeline on main-base CI。重複研究PRの整理。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/496](https://github.com/Koki-Minoda/badugi-app/pull/496)。取得 `2026-12-28T02:46:16.151514+00:00`、更新 `2026-11-26T19:52:56Z`、Draft=True。
- head `cce8f7ed7eba36bc9132b5b421efa37ab1c8c22b` (codex/mgx-d03-entry-m2-priority-integration-20261127) / base `bb25f6709937b709cc28144ca7098caec06a38d1` (main)。PR差分 90 files +8830/-54。main比 80 ahead / 81 behind、MERGEABLE。
- 依存: base PR main/非open親。本文参照（依存とは限らない）[494, 495]。
- main/公開版反映・重複: 90file累積CI carrier、#495と同head。歴史来歴/予約未確定。 全patch逆適用=False、同blob 0 files。
- CI: {'SUCCESS': 18, 'SKIPPED': 1}、bound head `cce8f7ed7eba36bc9132b5b421efa37ab1c8c22b`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。#508後継と共通fileを保存しmainへ一括統合しない。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

### #502 — A. 優先統合

- 目的・価値: [MGX D03] Initialize a separate Badugi MTT specialist。CashとMTT学習契約を分離。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/502](https://github.com/Koki-Minoda/badugi-app/pull/502)。取得 `2026-12-28T02:46:16.148221+00:00`、更新 `2026-12-02T14:47:07Z`、Draft=True。
- head `8a441faa14dfcde963d8917f193c8f2716340b0e` (codex/mgx-d03-mtt-policy-input) / base `bb25f6709937b709cc28144ca7098caec06a38d1` (main)。PR差分 4 files +360/-0。main比 1 ahead / 11 behind、MERGEABLE。
- 依存: base PR main/非open親。本文参照（依存とは限らない）[501]。
- main/公開版反映・重複: 4ファイルMTT専門モデル準備。旧head security失敗。現mainへ分離済、モデル採用ではない。 全patch逆適用=False、同blob 0 files。
- CI: {'SUCCESS': 17, 'FAILURE': 1, 'SKIPPED': 1}、bound head `8a441faa14dfcde963d8917f193c8f2716340b0e`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer実行担当 developer_mtt（本セッション引受・修正・検証済）／QM qm_review。既存#501で750b8ed5のCI/securityと独立QM、修正後head再CI。正式採用は別Human Gate。
- 12/31見込み: 12/30までに修正・同SHA検証を進め12/31に統合可否の記録。CI/security/独立QMが未通過なら統合見込み未確定。

### #508 — D. 研究保存

- 目的・価値: Verify the Badugi M2 high-price pilot on the main-based CI。研究資産保全と重複統合防止。
- 参照: [https://github.com/Koki-Minoda/badugi-app/pull/508](https://github.com/Koki-Minoda/badugi-app/pull/508)。取得 `2026-12-28T02:46:16.147753+00:00`、更新 `2026-12-14T12:29:38Z`、Draft=True。
- head `34fc767b9fd454e5c13ebe0cefc58c1bbd107756` (codex/mgx-d03-m2-high-price-frequency-20261213) / base `bb25f6709937b709cc28144ca7098caec06a38d1` (main)。PR差分 93 files +9016/-84。main比 82 ahead / 81 behind、CONFLICTING。
- 依存: base PR main/非open親。本文参照（依存とは限らない）[496]。
- main/公開版反映・重複: 82ahead/81behind・93file・競合。旧CI18成功でも累積researchは製品統合不可。 全patch逆適用=False、同blob 0 files。
- CI: {'SUCCESS': 18, 'SKIPPED': 1}、bound head `34fc767b9fd454e5c13ebe0cefc58c1bbd107756`。レビュー0件。元PRの過去テストを今回PASSへ転記しない。
- 未確認: 現main上で未分離の差分の品質・security再確認／同SHAの実機/実タッチ（該当UI/runtime）／モデル強度・自然対戦・独立final評価（該当研究）／Formal GitHub reviewは取得時0件。今回QMのローカル独立確認は別証拠。
- 担当・次行動・解除条件: 既存Developer（本セッションで棚卸し引受済）／次実装の引受は別記。独立QM。SHA固定bundleと93file依存manifestを保存。#493等既採用とLab重複を分離し必要moduleだけ将来候補。
- 12/31見込み: 12/31までの方針・根拠・担当役割・解除条件の記録は当日取得証拠で可能。製品統合/実験完了は約束しない。

