# #284 HOLD — active Drawモデルの既存来歴調査

調査: 2026-12-28 UTC。固定参照はmain `43959429993f9d6cc7a1c6369b1b185a37852d55` とsecurity-only `c1a023abcdf35d585c2ade137baa055508d95a59`。実参照checkoutは `mgx-dev-parser-security-20261228`（c1、clean）。この文書のmainは固定参照であり、調査後のGitHub main最新状態を主張しない。

**結論: #284はHOLDを維持する。** ONNXファイルとregistry checksumの一致、導入commit、過去sourceの特徴定義まで確認できた。一方、対象weights→元checkpoint→実学習source hash／feature契約を直接結ぶ既存manifestは今回の探索範囲では発見していない。現在sixmax sourceを全旧weightsの歴史的学習契約とみなすこともできない。追加のsource履歴確認により、この不確実性をモデル別に具体化した。

## 1. 固定できたartifactと固定できない来歴

main439とc1のregistryおよび下記5 ONNXは同一git blob。5件全て実ファイルSHA-256がregistryと一致する。4件が `trainingStatus=active` かつ `productionRequired=true`、Iron 1件は補足として確認したoptional bootstrapであり、active必須件数に含めない。

| artifact | registryのrun／状態 | 最終artifact変更commit | 学習sourceとの直接結合 |
|---|---|---|---|
| `27draw_beginner_dqn_v1.onnx` | `draw_low27_beginner_3k_20260505`、active必須 | `bc0e4f81778f9b48c0a4cd158683ef8795643720` | 未確認 |
| `27draw_standard_dqn_v1.onnx` | `draw_low27_standard_5k_20260505`、active必須 | 同上 | 未確認 |
| `27draw_pro_dqn_v1.onnx` | `draw_low27_pro_probe_2500_20260505`、active必須 | `e8b6db3aff846e0c1ac55c7698100054c8f0b0f9` | 未確認 |
| `d01_td_pro_dqn_025000.onnx` | `d01_local_25k_20260604`、active必須 | `127296f985f0bb208e5fdeea0f0635b1bd9b94f1` | 未確認 |
| `27draw_iron_v1.onnx` | bootstrap、productionRequired=false | `bfc64b6f2c42dba4a851f9fef0864b896ed2ce5d` | teacher初期化という記述あり。生成時sourceへの直接結合は未確認 |

上位4モデルのONNX top-level headerにはproducer `pytorch` とversionがあるが、`metadata_props` は全て空。Ironも空でproducerは `mgx-draw-bootstrap-policy`。同名sidecarは配置されていない。shapeやproducer、checksumはartifact同一性の証拠であり、全96slotの意味／正規化単位、SD/TD条件、学習sourceの証明ではない。headerだけをwire形式で抽出しgraph／tensor／weightsの内部を解釈していない。

registryの旧3件は同じbasename `low-27_draw_dqn_latest.pt` を使っており、run名で区別されるもののcheckpoint hashがない。D01 25kは固有checkpoint pathと評価report 4件への参照があるが、これらは今回のc1 checkoutに存在せずgit管理対象でもない。評価reportの中身は開いていない。欠落は今回の参照先についての事実であり、元Windows／WSL／別archive全体での消失を断定しない。

## 2. source履歴で追加判明した差

| 固定source | slot4 | slot24 | 読み取れる範囲 |
|---|---|---|---|
| 5月5日Beginner/Standard導入commit `bc0e4f8` の `draw_lowball_env.py:364–389` | zero初期化後に未代入 | zero初期化後に未代入 | 同時点のrepository sourceでは両slotは0。実weightsがこのsourceで学習された証拠とは区別 |
| 5月5日Pro導入commit `e8b6db3a` の同source同箇所 | 同上 | 同上 | 同上 |
| D01 25k導入commit `127296f9` の `draw_lowball_env_selfplay.py:276–310` | `min(pot,100)/100` | `opp_total_draws/15` | 同時点のselfplay sourceの意味。checkpoint provenanceによる結合は未確認 |
| c1の `draw_lowball_env.py:483–514`／`draw_lowball_env_selfplay.py:276–308` | pot/100 | opponent累計draw/15 | 現時点Pythonの意味。過去weightsすべてへ遡及しない |
| main439のlive `drawObservationSchema.js:221` | この調査では全slot認定なし | pot/(maxStack*6) | #284が変更するpotが入るlive slot。上記履歴のいずれにも自動的には一致しない |

旧3モデルに対し「slot24は常にopponent drawとして学習された」と断定することはできない。この調査で示せるのは導入commitに同居したsourceが異なる事実までである。旧sourceでslot24が0だったとしても、pot入力を変えても行動に影響しないという証明にはならない。重みや実checkpointを解析・実行してその穴を推測で補っていない。

現在の `train_draw_dqn.py` は `DrawLowballEnv`、`train_selfplay_draw_dqn.py` は `DualAgentDrawLowballEnv` を利用する。各summary writerは寸法・episode・max_draws・checkpoint名等を記録するが、この2scriptのwriterにはsource fingerprint／checkpoint→ONNXのhash鎖はない。`export_draw_dqn_onnx.py` は96入力／11出力を確認し出力checksumとcheckpoint名等を返すが、feature slot表や学習source hashをONNXへ付与していない。

現在の `run_provenance.py` はsource fingerprintとimmutable manifestを作れる仕組みだが、当該4モデルの既存run manifestを発見しておらず、後から現在sourceをhashするだけでは過去runの証明にならない。

## 3. 実routingと隔離encoder

`modelRouter.js` の静的選択規則はvariantIdsがより限定されたentryを優先するため、D01 Proの既定候補はD01専用25k、S01 Proは旧Pro probeとなる。旧Pro probeはD01もvariantIdsに残っており、明示model ID経路を含め来歴対象から除外しない。Iron optionalは通常のvariant-tier候補にも含まれるため、productionRequired=falseだけで非到達と断定しない。

`drawTrainingObservationV1.js` の参照は隔離audit script／unit testに限られ、`src/ai`／`src/games` のlive呼出は今回検索で見つからない。既存Issue [#184訂正6406529113](https://github.com/Koki-Minoda/badugi-app/issues/184#issuecomment-6406529113)のtraining-aligned encoderはlive接続済みの証拠と扱わない。同訂正が示すBadugi E11は[#186](https://github.com/Koki-Minoda/badugi-app/issues/186)の事項であり、Draw F03解除に流用しない。

## 4. 次担当へ必要な最小metadata

既存[#184](https://github.com/Koki-Minoda/badugi-app/issues/184)の担当Developer／Research Labが下記を用意し、QMが独立照合する。新実験開始やholdout利用の承認ではない。

1. **artifact対応表**: model ID、現在ONNX SHA-256、元checkpointの絶対または保存先参照とSHA-256、immutable run ID／manifest hash、export sourceのcommit＋dirty差分hash、export command／version。`latest.pt` basenameだけでは区別しない。
2. **学習source固定**: 実run時のenv／trainer／teacher／encoder source hashと保存されたsource、当時のgit commit＋dirty状態、family、人数、limit/bet単位、max_draws（SD/TD）、学習再開元hash。回収不能ならその欄を未確認とし現在sourceで埋めない。
3. **feature/action契約**: 各artifactの96slotの順序・意味・scale・clip・既定値・合法mask配置、11actionの対応、公開情報制限、contract hash。特にslot4と24、既存liveとの不一致が何かを明示する。
4. **既存証拠の所在**: 25k registry参照checkpoint／reportの保存先とhash、既存encoder/auditの対象source・artifact・configの対応。新たに評価局面を読む必要はない。summaryだけで来歴不足なら不足と記載する。
5. **次Gate計画**: 来歴確定後に、どの承認済み実state adapter／全slot整合手順・既存評価計画を用いるか、未使用データの使用可否、担当、停止条件を固定する。CI成功や151chip保存則をモデル安全性へ代用しない。

## 探索範囲と成果物

- 固定main439/c1 tracked registry、source、publicモデルのhash／header、各モデルpathのgit履歴。
- registry指定report／checkpointの存在・git管理状態だけを確認。
- 既知のcanonical `rl/models` と `/Users/koki/Documents/Codex/MGX-RL-Artifacts` は該当run名／manifest／config／provenanceの**ファイル名**を探索。対象run対応manifestはこの探索範囲で未発見。dirty進行中ResearchLabのsourceを正本にしない。外部Windows／WSL／全archiveへの網羅的捜索は未実施。
- [PROVENANCE-ARTIFACT-METADATA.json](PROVENANCE-ARTIFACT-METADATA.json): 全5artifactの実hash、registry、main/c1 blob、header、最終commit、取得時刻。
- [PROVENANCE-SOURCE-HISTORY.json](PROVENANCE-SOURCE-HISTORY.json): 固定sourceのhash／行抜粋、指定artifactの存在、隔離encoder参照、取得時刻。

source／npm／ports／GitHub／既存証跡を変更していない。weights推論、学習、新実験、holdout／教師／評価局面の閲覧・消費は0。HOLD解除／正式モデル採用を自己承認していない。
