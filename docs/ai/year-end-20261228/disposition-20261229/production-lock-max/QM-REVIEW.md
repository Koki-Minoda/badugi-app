# #297 queue:max候補：固定headの独立確認

対象 `2e5f34bbbdb275e2bb5b2272bbbc41c36382ff74`、parent `132940cb34f022e8b404b1f8234fc5f85c1c9803`、base `cf1b822ec985794ba0956112f27ca3a0518b8af1`。本書はlocal候補のコード/設計確認。最新remote main・配備済み・設定承認済みとの主張ではない。

## 判定

**コード阻害0、設計阻害0の安全側構成候補。実GitHub構文受入・対象最終SHAの全18QA・本番排他設定のCEO承認は未完。** 元single候補の新cross-workflow待機deploy取消について、両参加者が同じgroup/false/maxとなり、公式仕様に従う限り最大100pending以内の追加nightly到着で既存pending deployを置換する経路は除かれる。これは実scheduler競合の実測ではない。

## 独立確認の実施範囲

- 固定Git objectから全4file diff/4blobを取得。parent比は両workflowのqueue2keysと、6回帰のidentity確認を維持する分解・7件目のexact policy回帰のみ。base比の他YAML項目は独立deep比較で一致。App/runtime/model/学習/held pot差分0。
- 実workflowの同名literal group参加者は2箇所のみ（deploy job/nightly workflow）。両側exact `{group:mgx-production-live,cancel-in-progress:false,queue:max}`。case-insensitive grepも固定headで記録した。外部repoや手動経路の排他は保証しない。
- QM自身が既存7staticを1回実行し7PASS/0FAIL。実runtimeはNode22.20.0であり、実装者のNode22.24.0と同一との主張はしない。source/依存/設定編集は0。
- 実装者の同最終head13entryを原logのSHA256と照合。12exit0、actionlint1exit1のまま。tier1は396files/3017PASS/1既存skip、static admin9/release3/lock7、mock20、knownbugs50/safety66、lint0error/3既存warning等。entry数を品質Gate数や「全PASS」に換算しない。
- 既存Claude CLI subscription OAuth、指定Sonnet4.6、tools/MCP空で1回、00:53:36–00:55:12Zに別providerレビュー。exit0/is_errorfalse、終了後head不変・clean。CLI内部modelUsageはHaiku+Sonnetで、全内部処理がSonnetという意味ではない。

## 別provider原本と補足

`provider-review.md` を上書きせず保存。code blocking0/design blocking0、HIGH Process1、MEDIUM1、LOW3、INFO2。原本のG1(native+18QA)・G3(設定承認)は未完。以下は原本から分離したQMの事実確認・意見の相違。

1. **F01/G2 actionlint:** 実FAILは保存し、解消/PASS/N-A/抑制にしない。ただし原本G2が要求する「actionlint解消または新しいproject policy」は既存必須規定を示していない。MGX AGENTS/README/package/.github/deploy scriptsとL0 OPS004にactionlint必須指定は今回の検索では発見していない。rootの正規native解析＋既存18QAの追加経路は、補助診断を必須Gateから削除する操作ではない。QMは新規policyや既知除外を作成/承認しない。G2はproviderの追加推奨/懸念として未変更保全し、規約上の必須条件と同一視しない。実platformでの構文受入が確認されるまでは「公式docs支持・localtool不一致・platform未確認」の状態を維持する。
2. **F02 Function:** 実行前にpredicateをhardcoded literalとexact assertしている。悪意ある別YAML式はそこで停止し、任意式がFunctionに到達する経路は現ソースではない。レビュー権限を持つ攻撃者がtest自体を変更する一般的CIリスクとは分ける。evalを避ける保守提案は残せるが、今回の任意式実行欠陥とは認定しない。既存lint0errorも確認済み。
3. **F03 transitive依存:** 固定lock/offline installでjs-yamlの解決を確認しており、将来lock更新時の結合は維持管理上の留保。消失時はimport errorで失敗する。追加依存導入を今回の採用条件に勝手に増やさない。
4. **F04/F05 待機上限と通知:** 一日1回cronというsource事実だけで「通常積み上がらない/上限に到達しない」は断定しない。dispatch、長時間障害、runner容量によるbacklogは未実測。100pending上限超過の新規取消は公式仕様だが、GitHub上の取消状態まで無通知/不可視であるとの根拠はなく「silent drop確定」と呼ばない。会社独自通知の有無は未確認。自動replay/新monitor/cron変更は今回追加しない。
5. **F06/F07:** obsolete testedSHAは既存preflightで拒否する。outer main/ref singleは全pipelineのpending置換を引き続き持つ別の既存方針。inner maxによる100以内保持を全mainpushの耐久queueに拡張しない。旧headの失敗記録やreviewを今回headの実績へ移さない。

## 残Gate・適用条件

1. この候補が実main追従で別SHAになる場合は、最終head/base/4blob/非対象tree一致を再束縛し、今回のレビュー・QAを自動転記しない。
2. GitHub本体がworkflowを生成し構文を受理すること、対象最終headの既存全18QAが成功すること。PR deploy skipは既存条件に基づく想定結果で本番成功ではない。構文拒否や必須QA失敗なら停止し原因を保存する。
3. 本番排他設定のみCEOへ具体的差分・検証・影響・rollbackを示して承認を得る。通常main統合/既存自動prodの委任を新設定へ自動拡張しない。今回の候補/レビューはCEOの最終受入済み状態ではない。
4. 実schedulerで複数待機・100上限・待機開始順・停止/復旧を観測していない。OPS004§7成熟度と§9実API/並行契約の未観測範囲を残し、localstaticだけで運用保証や全検証完了としない。max backlogは実行中nightly完了/timeout等まで配備を待たせる。全workflowが180分以内に終わる保証はない。
5. 両policyを同時に適用し、旧定義で実行中のrunへ遡及しない。lockはremoteSSH子process寿命、手動SSH、別repo、サーバーlease、DB原子性や冪等性を解決しない。sourceSHA preflight・backup・health・既存rollbackは維持する。

## rollbackと証拠管理

baseへ戻す逆patchは実装者成果物に保存済み。parent13294だけへのrevertは新cross-workflow待機取消を復活させるため推奨しない。base復帰も元の配備/公開QA重複リスクへ戻るので、実run・releaseSHA/health確認を伴う承認済み経路で行う。QMは適用していない。

公開候補: 本書、provider-review.md、provider-review.normalized.md、両hashを示すpublication-hashes.json、provider-receipt.json、4file diff/blob map、independent-local-receipt/source-contract、7test log、qa-log-verification、shared-group-participants。provider raw/private stderr・入力・起動scriptは非公開。原文Markdownは`result UTF8+LF`をそのまま保存し、normalized copyは行末space除去だけを別transform/hashに記録する。原本を修正して整合を装わない。
