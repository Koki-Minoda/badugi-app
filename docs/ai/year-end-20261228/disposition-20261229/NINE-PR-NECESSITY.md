# 9PRの要否・hunk独立査定

固定main cf1b822ec985794ba0956112f27ca3a0518b8af1。snapshot取得2026-12-29 00:06:41–00:07:04 UTC、公開releaseもcf1。ローカルprimary checkout HEAD9a931c/dirtyは正本に使わずgit show固定objectを参照。全9件のhead/base/fork/全file metadataとsource hunk判定はNINE-PR-NECESSITY.json及び各pr*-necessity.json。研究data本文・評価score未閲覧。追加test/CI/provider/GH mutation/source編集0。

|PR|分類|対応案|
|---|---|---|
|#298|F|不採用close候補: 未接続Coach純契約・prototype・過去台帳・QA座席拡張・研究文言。現在製品の修理は未検出。3328は現main欠陥修正ではなく新規unused契約。|
|#297|B|現仕様へ再設計して必要差分だけ採用候補: main配備とnightly共有lockは未実装。旧dispatch専用条件/push禁止testは現在の自動push配備と矛盾。設定変更のCEO判断を別に残す。|
|#300|B|overlay identity判定の最小修理候補: mainに別HAND_END例外はあるが表示overlay自身のIDを結び付けない。stale overlay誤受入を排除する価値が残る。|
|#322|C|代替済みclose候補: mainは短timeout・button消失/到達DRAW許容の別実装済み。旧locator置換を重ねる必要なし。|
|#348|D|研究保存後close候補: 数値境界ledger修正は将来の既存eval品質改善候補だが新cell bound方式と分離。現在の製品修理や過去結果の再採点には採用しない。|
|#353|D|研究保存/研究再開前の必須課題として移管: training trace scanはmain未反映。将来の評価独立性に有益だが実データ未閲覧、現在のモデル採用には接続しない。|
|#408|D|研究保存/研究再開前の必須課題として移管: session→controller deck strideの跨hand alias検知はmain未反映。将来preflight用で現在のモデル強さ認定ではない。|
|#263|D|現製品採用せず研究保存close候補: failclosed guardは将来接続前に再利用可能。chipUnit/position/street再正規化は現在active weightsの来歴/全slot parity未確定のまま採用不可。|
|#265|D|現製品採用せず研究保存close候補: read-only context producer自体がmainに無くreadyForModel=false。新controller counterも未接続producerのためだけでは現在必要性が弱い。|

## 最優先事項

#298: coachQualityGate.js/testはcf1に存在しない。3328a31cは新規2file候補で、現本番のwhitespace alias bugを修理する差分ではない。原#298の単純self-review比較の穴は3328で修理済みだが未接続契約。現在採用しないというroot指示を反映。旧28/28結果をcf1 QAへ転記しない。その他hunkもproduction engine/UI/router/weightsの修理を含まない。非6席QAとGTO文言修正は個別の将来課題として保存。

#297: 現mainのdeploy concurrency groupとnightly groupは別で、共有lockは未反映。現在mainはpushとdispatch両方から配備できるため、旧dispatch専用lockと『push cannot deploy』testは不可。main push/dispatchの配備とnightlyだけを同lockへ入れ、PR QAを不要に直列化しない最小設計・現在仕様回帰・CEO設定判断が必要。旧queue:maxの有効性/現API挙動は今回未検証。設定承認を既存merge委任から自動拡張しない。

#300: main cash specは旧controller IDに対するnextHandDebug+HAND_END例外があるが、表示overlay自身のIDを読まない。別history進行だけで古いoverlayをsettled扱いできる余地がある。overlay IDとその保存履歴の一致を判定するhelper/回帰/callsiteの3fileを候補にし、現mainのHAND_END要求を失わない。異namespace時の対応を実sourceで確認し、stale overlay・履歴欠落・ID欠落を拒否する回帰が有意義。今回再現テストはしていない。

#322: cf1のtrial-table-family-unity.spec.tsはisEnabled500ms、click1000ms、消失button/到達DRAWのcatchを既実装。旧1500ms locator差分を追加しない。旧実機未実施の留保と歴史CI失敗を消さず、代替済みclose候補。

## 研究とモデル採用の境界

#348: ledger丸め補正と新cell_conservation boundを分離。いずれも現main未採用。新boundは新しい事前固定method/planの独立レビュー前提、過去結果を都合よく再採点しない。

#353と#408: main preflightのseed履歴guardは各案を未採用。片方は記録済training hand seed走査、片方は新schedule内部のhand stride1009 alias拒否で、互いに代替ではない。さらに#353の比較集合residuesはsession seed集合のままであり、これらを足すだけで過去training handと将来全hand(index>0)の非重複を完全証明したとは扱えない。将来再開担当#352/#407等へ残課題を引継ぎ、active凍結runを変更しない。今回は研究保存close候補で新評価起動不可。

#263: main adapterには依然Board/Stud既定値と旧正規化がある。旧PRのguard・正規化・trace監査・CI更新を一括採用しない。将来のfailclosed guardは有益だが、位置/chip/streetの変換変更を現weightsの正しい意味と証明する来歴が未確定。現在AppのBoard automatic-check-callをモデル接続へ切替える根拠ではない。旧20routes/94fixturesは当時の証拠で現在実行とはしない。

#265: context producer/testがmain未存在、NLH fullRaiseCountThisStreetも未導入。helperはreadyForModel=falseの部分情報に留まり、strength/equity等・Stud合法手・学習来歴が未完。今の製品に必要なlive AI bridgeとして採用しない。controllerへのcounter追加はゲーム状態を変えるため、将来必要性が確定した際にもcontroller regressionとmodel Gateを分ける。

## close前条件

本査定はclose実行承認や全62件の保存監査ではない。rootがhead不変、保存bundle/fsck/isolated restore、依存/後継担当、必要差分の採用先/不採用理由、元証跡リンクを揃えてからcloseする。研究保存は成果の削除ではない。必要な部分を未採用のまま『代替採用済み』と書かない。
