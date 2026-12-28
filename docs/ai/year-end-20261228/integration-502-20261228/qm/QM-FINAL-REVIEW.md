# PR #502 final-main head — 独立QM確認

対象 `ea4ae2da48a12d6882232f22cb61b535c53baa11`、base実main固定参照 `57afca023c672208b9bd6a3dff55c5b543a8777d`。2026-12-28 UTC、独立clone `mgx-pr502-independent-20261228`。確認時tracked clean、alternatesなし。元PR head8aが祖先に残り、原研究worktreeを変更しない。

## 固定sourceと隔離範囲

main57比Python4ファイル／360行追加のみ。全4blobは元8a／準備750／仮候補1232と同一。その他treeはmainと同一で、UI/controller/registry/公開weights/ONNX/依存/workflowを変更していない。参照検索の15行は追加4ファイル内のfixture／相互importに限られ、`publicMtt` producerおよびlive policyからの呼出は未接続。

これはMTT観測契約と初期化の隔離scaffoldのレビューであり、Badugi MTT専門モデルの学習完了・正式採用・公開反映を意味しない。

## 実施した同head検証

QMは既存の `check_502_properties.py` を1回実行し、12:40:30–31 UTCにexit0、31 assertions／257件の合成入力を確認した。対象clone/srcをPYTHONPATHに明示し、bytecode書込を禁止。実行前後head一致・git clean。

既存固定fixtureからのチップ単位・seat順・無関係private field不変、18順位の供給prize schedule一致、未確定placeの非採点、追加16context重みゼロ時のQ値／合法mask後argmax同一性、コピー元パラメータ保全、新optimizer／train stateを検証した。DQNは固定seedの未学習random初期化だけで、研究checkpointを読まず、学習／holdout／教師／研究評価スコア／controller／モデル昇格を実行していない。

Developerの今回13prechecks全exit0を、headと全raw log hashまでread-only照合した。Node22.24、既存Python3.13.14／Torch2.15 CPU環境のみ、offline install、lint0err/3既存warning、build／ONNX-build、tier1 396files/3017pass/1既存skip、安全50/54/65/66、parser11、OSV prod54/0／all402/0、MTT Python8/8、diff check。Developer実行とQM property実行を別々の証跡にし、unit8をQM再実行の件数へ重複計上しない。

**MTT8はlocalのみ。既存GitHub quality jobの固定Python4suiteはこの新MTT8を自動選択しない。** remote全18QAはrootが別に起動・確認する必須Gateであり、local8／31propertyで代替しない。

## 静的契約確認

- `MttFormat` は整数entrant、paid places／prize labels、正の非増加prizes、prizePoolとの合計を照合する。factoryはtupleを構築する。供給されたfixture scheduleの内部整合を検証した範囲であり、現在MGX controllerの実config・イベント賞金へのbridgeを認定しない。
- encoderは96 base、有限0〜1の数値、6個0/1整数mask、base内mask位置32〜37、MTT bit21、phase bit8を照合して16特徴を追加する。paid BETではfold合法／transition存在、支払=min(stack,call)、seat重複・範囲、actor stack、拠出合計とpot一致を確認する。
- 未解決順位はpayoutも未確定ならNoneを返し、未確認の結果を勝手に採点しない。確定placeでは供給scheduleに従い、既知payoutがあればその一致も確認する。
- warmstartは96入力／6actionを要求し、query networkの重みをclone、16追加input重みを0にし、新しい112入力DQNへloadする。targetも新queryと一致する初期状態、新optimizer／train_steps=0。これは学習再開ではなく新specialistの初期化であり、旧optimizer／target履歴の再現を主張しない。
- 新2sourceにネットワークアクセス・ファイルI/O・checkpointデシリアライズ・学習開始処理はない。型付きfixtureの合成性質を超えて、将来producerが全ての実局面を正しく供給することまでは証明しない。

## 残Gate・権限

実controller公開情報の `publicMtt` producer、96base＋16contextの実state全slot契約、実checkpoint来歴、training/export/routing、合法手とfallback/deadline、承認済み独立評価／自然対戦／人間学習効果／正式採用は別Gateで未完。このscaffoldをmainへ取り込むことから、それらの承認やPASSへ拡張しない。#184／#284のDraw観測契約HOLDや#417物理iPhone認定も別事項として維持する。

Human CEOは通常main統合と既存自動本番配備を明示委任済みで再承認不要。新モデル採用・設定・支出等はその範囲外。今回headのremote18QA、fresh base/head/thread確認、統合後main CI／配備／公開確認は別に必須。コード欠陥を発見した場合はscaffold内のblockingとして報告し、未接続という理由で免除しない。

## 別providerレビュー

今回headの全4file diff、固定DQN constructor、今回13QAとlocal8、独立property source／receipt／結果、上記未達Gateを既存OAuth Claude Sonnet4.6／tools/MCP空へ渡して1回実行。12:43:14–12:46:39 UTC、exit0/is_error=false。code blocking 0／doc blocking 0、非blocking Medium 2件とLow 4件の所見を受領した。未実施CIをPASSにせず、レビュー原本と後続のQM補足を分ける。raw JSON／stderrの金融項目は公開しない。要求modelはSonnet4.6だがCLI内modelUsageにはHaikuも含まれ、内部処理全部がSonnetだけとは主張しない。

### 所見と追加のQM事実補足（原provider本文は変更しない）

- **M1**: 新関数内でbase[21]の意味をコメントしていないという保守性留保は保持。ただし既存の固定source [`badugiControllerObservationV2Draft.js`](https://github.com/Koki-Minoda/badugi-app/blob/57afca023c672208b9bd6a3dff55c5b543a8777d/src/rl/badugiControllerObservationV2Draft.js) のnamed slots（49–58行付近）には21番 `is_tournament`、values構築（176–185行付近）には `Number(isTournament)` が明示されている。「定義が存在しない」という欠落ではない。これはdraft encoderの参照事実で、publicMtt producer／本番routing接続の証拠にはしない。
- **M2**: `amounts[CALL]`（120行）の短い配列、transition欠損（123/128行等）はIndexError／KeyErrorとなり、値不整合のValueErrorと統一されない。供給した8不正ケースは主に値レベルで、構造欠損のuniform errorは未テスト。現状不正入力を正常なobservationとして通すとは限らずfail-closedだが、将来callerがValueErrorだけを捕捉するなら例外が外へ出る可能性がある。producer／adapterの接続前に境界形状と例外方針を固定する課題として残し、今回検証済みとしない。
- **L1〜L4**: draft schemaの安定性、remaining-paidの負値、入力構造doc、strict intによるbool／NumPy int拒否の説明不足は非blocking留保として残す。既存draft JS側もschema名を宣言するが、これだけで実本番controllerと契約が一致したとは言わない。追加16contextは符号付き値を含み得るため、first96の0〜1制約を全112に誤適用しない。
- providerの「正確性確認」「hash一致」は、渡したsource／QM証拠範囲への所見であり、ツール無効のreviewerが実filesystem hashを再計算／テストを追加実行したという意味ではない。独立QMが今回receiptとsource hashを照合し、reviewerはその固定packetを読んだ。
- providerの「未解決ゲート（本PRスコープ外）」という見出しをremote GitHub18QA／review threads／fresh base-head／統合後公開確認の免除として採用しない。これらは**今回PRの工程上の必須Gate**であり、未完のままmerge可能と判定しない。モデル採用・自然対戦・#417等の別Gateと区別する。
- MTT8はlocalのみ、31/257は今回固定syntheticだけという制約を維持する。コード／doc blocking0を正式モデル採用・強さ・実controller動作へ拡張しない。provider所見を恣意的にcloseせず原本と補足を併存させる。

## 成果物

- `four-blob-source-rebind.json`／`four-file.diff`: 対象source、4版のblob一致、元祖先／隔離範囲。
- `property-receipt.json`／`property-stdout.json`／`property-stderr.log`: QM今回31/257、対象SHA・import path・時刻・probe hash。
- `same-head-qa-readonly-summary.json`、`../prechecks.json`: Developer今回13QAの照合と原receipt。
- `provider-final-review.md`／`provider-final-receipt.json`: 完了後の別provider所見。result文字列とMarkdown末尾LF追加後の実bytesは別hash。

source編集・push・CI・merge・新規研究データ利用はQMから行っていない。
