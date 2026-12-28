# 別provider F-02/F-03/F-04との事実照合

対象SHA: `c598f93c8cc03b4907da75d8b4cff4f44414ebfe`。base `43959429993f9d6cc7a1c6369b1b185a37852d55`。

参照review: `/tmp/enishi-yearend-next-20261228/provider-review/review.md`。この文書は追加のsource証拠と既存実行結果の整理であり、別providerのfindingsや正式判定を自動変更するものではない。providerが未閲覧だったengine/controllerを追加提示して再評価を依頼するための資料。F-01のNode/ESMは本照合の範囲外で、rootの別証拠に従う。

今回、QA・server・npm ciは再実行せず、source編集もしていない。以下の行番号はすべて `git show c598f93c…:<path>` の内容。抜粋原本 `provider-source-evidence.txt`、blob/SHA256台帳 `provider-source-evidence-manifest.json` に固定した。local checkoutの行参照は同SHAのsourceに対応する。

## 結論

| Finding | 追加証拠から言えること | 解消可否と残す範囲 |
|---|---|---|
| F-02 explicit pot=0 | 正規D01/S01 engine stateは`pot`欄を作らず、UI snapshotの`pot`はcollectedではなく総額。live betsがある正規snapshotでcollected=0だからpot=0になる経路は確認されない | 正規engine/controller経路では懸念の前提に該当せず、`pot > 0`へ変える根拠なし。任意外部生成stateの不整合まで保証しない |
| F-03 metadata二重計上 | canonical engineはstreet betsをpotsへ移す時にbetを0へし、そのpots合計をmetadata.potAmountへ保存。既存controllerも同じcollected+street betsで総額を作る | 正規producerとの意味一致をsourceと独立chip保存則で確認。metadataに総額を誤挿入した外部stateは別契約違反であり、今回許容していない |
| F-04 engine未提示 | D01のforced-bet実装、S01の継承、実chip差引きsourceを追加提示。実engineを呼ぶ既存unitと別の151検査結果がある | source未提示の情報不足は補える。別providerは追加source/ログを読んで再判定可能。全モデル・全局面・物理品質の認定には拡張しない |

## F-02: engine stateとsnapshot totalは別の形

1. [models.js:52](/Users/koki/Documents/Codex/Worktrees/badugi-app/mgx-draw-pot-security-20261228/src/games/core/models.js:52) の `createTableState` は52〜87行で返す欄を明示し、`pots`と`metadata`はあるが単数`pot`は含めない。90〜104行のcloneもこのconstructorを通る。
2. [D01 engine:345](/Users/koki/Documents/Codex/Worktrees/badugi-app/mgx-draw-pot-security-20261228/src/games/draw/DeuceToSevenTripleDrawEngine.js:345) のinitHandは360〜387行で同constructorへ `pots: []` とmetadataを渡す。単数potをcollected=0の意味で設定していない。
3. [controller:233](/Users/koki/Documents/Codex/Worktrees/badugi-app/mgx-draw-pot-security-20261228/src/games/draw/DeuceToSevenTripleDrawController.js:233) の既存 `getSnapshotPot` は、非終局なら **metadata.potAmount（なければpots合計）+ sumStreetBets** を返す。これが[controller:626](/Users/koki/Documents/Codex/Worktrees/badugi-app/mgx-draw-pot-security-20261228/src/games/draw/DeuceToSevenTripleDrawController.js:626) でsnapshotの単数`pot`になる。したがってcollected=0/live bets=3ならsnapshot totalは3である。
4. 明示pot=0を返す[controller:585](/Users/koki/Documents/Codex/Worktrees/badugi-app/mgx-draw-pot-security-20261228/src/games/draw/DeuceToSevenTripleDrawController.js:585) のsource未生成/IDLE経路はplayers=[]である。live betsを隠して0にした経路ではない。
5. [controller:693](/Users/koki/Documents/Codex/Worktrees/badugi-app/mgx-draw-pot-security-20261228/src/games/draw/DeuceToSevenTripleDrawController.js:693) が選ぶengineStateを、DRAWの717〜721行、BETの759〜763行で `buildDrawObservationPayload` に渡す。通常のmodel入力はnative engine stateであり、UI totalをcollectedへ読み替えない。

現在の[sumPot:125](/Users/koki/Documents/Codex/Worktrees/badugi-app/mgx-draw-pot-security-20261228/src/rl/drawObservationSchema.js:125) が明示された有限`pot`（0も含む）を総額として優先することは、既存snapshot producerと一致する。`pot > 0`へ変更すると0という明示総額を無視する別仕様になるため、今回のsource証拠なしに変更しない。

限定: 任意の外部stateに `pot:0` と正のlive betsを同時に手で入れた場合、現実装は明示total0を優先する。これが新しい回帰でない点は元reviewの通り。今回の151検査は**矛盾したexplicit0+nonzero-betsを拒否するvalidation**を検査しておらず、その項目をPASSとはしない。正規producerがこの矛盾した形を生成するという証拠は、今回確認したD01/S01経路にはない。

## F-03: metadata.potAmountはcollected、live betsは別

1. [engine:100](/Users/koki/Documents/Codex/Worktrees/badugi-app/mgx-draw-pot-security-20261228/src/games/draw/DeuceToSevenTripleDrawEngine.js:100) の `settleCurrentBets` は、101行で各player.betを合計し、102〜106行で返すplayer.betを0へする。107〜119行でそのcommittedをexisting potsへ加算する。同じchipsがpotsとlive betsの両方に残る処理ではない。
2. [engine:551](/Users/koki/Documents/Codex/Worktrees/badugi-app/mgx-draw-pot-security-20261228/src/games/draw/DeuceToSevenTripleDrawEngine.js:551) の `advanceAfterBet` はsettle結果のplayers/potsを556〜558行で反映し、566行で**そのpotsだけの合計**をmetadata.potAmountにする。new streetの未回収betsを含めてmetadataを更新する処理ではない。
3. CALLは[engine:459](/Users/koki/Documents/Codex/Worktrees/badugi-app/mgx-draw-pot-security-20261228/src/games/draw/DeuceToSevenTripleDrawEngine.js:459) で差額を実支払しplayer.betへ加え、RAISEも484〜489行で差額を実支払してbetへ加える。collectionまではmetadataのcollected額を増やさない。
4. 既存controller `getSnapshotPot` 233〜237行が同じcollected+live合計を使用することは、今回のsumPotだけの新しい仮定ではない証拠になる。

独立実行済み結果 `draw-pot-security-independent-result.json`（head=c598f93c、35states/151assertions）のD01/D02/S01共通部分:

| 実engineの時点 | 独立期待値 | payload実測 | 意味 |
|---|---:|---:|---|
| forced bets直後 | 3 | 3 | 未回収1+2、collectedなし |
| raise直後 | 6 | 6 | 既払いSBを含む正味paid分で増加 |
| reraise直後 | 10 | 10 | 再raiseの追加支払いのみ増加 |
| CALL後・自動collection直前のactionState | 12 | 12 | live betsで保持 |
| 同CALL後・DRAWへ移行済みstate | 12 | 12 | collectedへ移した直後でも二重に24にならない |
| 次BETのpostdraw bet後 | 14 | 14 | collected12＋new street2、26にならない |
| 次CALL後（D01/D02） | 16 | 16 | 次collectionでも不変 |

期待値は `initialChips − sum(players.stack)` で、sumPotのmetadata/pots/bet式を期待値に流用していない（script9〜21行）。S01は最終callのpayout前までを検査し、終局配当後のchip保存則を誤用していない。D01の三席CALL/FOLD/CHECKは5→5→5で、folded contributionも消えていない。

限定: これは正規producerの状態変換と対象合成経路の証拠。外部からmetadata.potAmountへtotalを誤挿入した任意objectに対するnormalizeやvalidationを追加したものではない。controller外部hydrateで不完全なsnapshotを復元できること、あらゆるsidepot/settlementを新規認定したことも意味しない。

## F-04: forced betsとS01継承の追加source

- [D01 initHand:345](/Users/koki/Documents/Codex/Worktrees/badugi-app/mgx-draw-pot-security-20261228/src/games/draw/DeuceToSevenTripleDrawEngine.js:345) はctxのSB/BBを366〜367行で設定しpotsを空で開始。391〜392行でsuper.applyForcedBetsへ進む。
- [drawEngineBase:39](/Users/koki/Documents/Codex/Worktrees/badugi-app/mgx-draw-pot-security-20261228/src/games/core/drawEngineBase.js:39) のheadsUp時SB seatはdealer、BBは次seat（51〜60行）。61〜71行でSB/BBを `applyChips` し各seat.betへ実支払額を足す。potsはこの処理でcollectionされない。
- [applyChips.js:1](/Users/koki/Documents/Codex/Worktrees/badugi-app/mgx-draw-pot-security-20261228/src/games/core/applyChips.js:1) はstackからmin(stack,requested)を減らしてpaidを返す。startingStack100、SB1/BB2ならstack99/98、bets1/2。maximum stack99なのでvector slot24の正規化分母99×6と整合する。
- [S01 engine:1](/Users/koki/Documents/Codex/Worktrees/badugi-app/mgx-draw-pot-security-20261228/src/games/draw/DeuceToSevenSingleDrawEngine.js:1) はD01 classを継承し、constructorでvariant/bettingStructure/maxDrawRounds等を指定するだけ。`initHand`/`applyForcedBets`を別の欄構造にoverrideしていない。
- candidateの既存unitは[D01/S01 test:15](/Users/koki/Documents/Codex/Worktrees/badugi-app/mgx-draw-pot-security-20261228/src/rl/__tests__/drawObservationSchema.test.js:15) で両実classをimportし実際にinitHand/applyForcedBetsを呼ぶ。mockしたフィールドだけを検査していない。独立oracleもscript2〜5行でactual classesをimportし25〜45行でactionを実行した。

ここで追加したのはreviewerが未提示と明記したsource evidence。既存151検査の説明を追加しただけで、QA専有中に別のsuiteを起動していない。正式な解消判定は追加証拠を見た別providerが行う。正式モデル/本番採用・実機品質・#417解消をこの照合から承認しない。
