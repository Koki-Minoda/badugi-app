# PR #681 final-head 独立QM確認

対象SHA `5cefb5e0205063f6ad04119f22d1be9cc7054de2`、base main固定参照 `43959429993f9d6cc7a1c6369b1b185a37852d55`。実checkoutは `mgx-dev-parser-security-20261228`、確認時clean。main/GitHub最新状態の再取得ではない。

## 実施済み範囲

- main比6ファイルのみ: dev parser依存・lock・回帰・security doc、MainMenuScreenのhover変形除去1行、mobile E2E回帰追加37行。RL/controller/AI/model/registry/.github差分0。
- c52からは回帰2行追加のみ。他5blob同一。fonts.readyを初期rect取得前に待ち、計測後にhoverが1件以上成立したことをassertする。既存モード切替case、0.1px閾値、通常click、URL期待値、timeout／retry／force設定は無変更。
- ModeButtonではtargetのtranslate/scaleだけを除去。isActive色・shadow・border幅・focus/mouse/click handler・隣接callerは保持される。元のgeometry変動を作るtransformをtargetからなくす限定変更であり、ゲーム進行やactorを変更しない。
- production lockはroot空path込み59レコード（依存path58）がmainと値同一。OSVの54 unique packageとは集計単位が異なる。
- 同headのroot実行11prechecks全exit0を、各log SHA-256と対象headの一致まで独立照合した。Node22.24、offline install、lint0err/3既存warning、build、ONNX build、tier1 396files/3016pass/1既存skip、安全50/54/65/66、parser11、prod audit54/0／full402/0、diff check。QMがこれらQAを再実行した件数にはしない。

## 回帰の妥当性と限界

既存c1 baselineの新geometry回帰は全3projectで約13.44px変動を検出してFAIL、8345側は全3projectで0px、hovertrue30/30かつ反転0だった。QMは元stepsを集計し、旧側hovertrue9/30・9/30・18/30、新側全30/30を確認した。0.1pxは旧変動に比べ十分小さく、単なる閾値緩和ではない。新2行はfixture成立条件を強めており旧証拠を新SHA実行へ転記しない。fonts.readyはfont loadの完了待ちで、全ての将来layout変化を排除するものではない。

mobile configの固定viewportは844x390で計測pointerは領域内。30RAFは連続sample数であり固定の壁時計時間を保証しない。0.1pxはx/y/width/heightの初期rectとの差を規定し、CSS全般・長時間・全viewport・外部load競合の安全性を証明する閾値ではない。

元CIのvisible/not-stable 15秒timeoutは原本保全。局所元draw caseはc1でも46.3秒PASS、8345でも47.1秒PASSなので元timeout自体を再現したとは呼ばない。新geometry regressionは有効な別の限定再現であり、元失敗の唯一原因確定や本番障害解消を断定しない。

自動page.mouse／Playwrightクリックとmobile WebKit/Chromiumエミュレーションは実touch／実指操作／物理iPhoneではない。#417は未解消、#284観測契約HOLDも別Gateとして残す。security docは歴史的security-onlyのCSS hash/countと現在UI変更を明示的に分けており、旧CSS同一性を新combined headへ移転していない。

## 別provider／追加browser結果

別provider final6fileレビューは今回SHAのsource・全diff・今回11QA・上記限定を渡して1回実行し、08:43:54 UTCにexit0/is_error=falseで完了した。入力作成時のbrowser pendingは歴史的記録として保持し、進行中packetを書き換えたり追加providerを起動していない。

`provider-final-review.md` の原所見はcode blocking 0／doc blocking 0、F3 MEDIUM（headless WebKit hoverと未完browser実測）、F2 LOW（0.1px/DPR丸めへの留保）、F4 LOW（旧geometry原因の留保）、その他INFO。これは供給source／証拠のcomponentレビューであり全Gate PASSではない。要求modelはClaude Sonnet4.6、既存OAuth、tools/MCP空、API key/token環境を渡さず実行。CLI receiptのmodelUsageには内部HaikuとSonnet双方があるため全内部処理がSonnetのみとは主張しない。金融情報を含み得るraw出力はprivate保存し、公開対象はpublic review／receiptのみ。

### 08:42:36 UTC完了のDeveloper browser補足

`../qa/browser-local/final-browser-summary.json` とgeometry/served-SHA証拠をQMがread-only確認した。今回5cefb5e0でdesktop／Android／iPhone WebKit geometry各1件と既存iPhone draw/resume1件の計4件PASS、0FAIL。全3geometryで30samples全hover=true・最大変動0px。全4scopeのtrace抽出served SHAが5cefb5e0に一致。これは旧8345からの転記ではなく、別担当の今回局所実測として記録する。

全14mobile matrixはlocal未実施、remote CIはDeveloper未実行。元c1の15秒timeoutはlocal未再現のまま。summary記載のport3000/8000/18089 freeとcleanはDeveloperのcleanup証跡であり、QMがbrowserを追加起動したものではない。物理端末／実指QAへの昇格はしない。

### provider所見への事実補足（原本は変更しない）

- F2/F3の「thishead browser未実施」という前提は、入力送信後に到着した上記4件の別証拠で更新する。final3projectで0px、全30sample hover=trueを確認できた範囲では閾値／fixtureが成立している。一度の局所成功は将来のflake不存在・全device品質の証明ではない。
- F3の「c1の同一UIブロブ」という表現は不正確。c1は変形ありの `cb89a277...`、今回5ceは変形除去 `abd32dd2...` で異なる。今回UI blobと同じなのは8345以降の修正候補であり、c1の不安定geometryをそのまま現headの新failureとして計上しない。
- F4は元CI timeout原因と新geometryの原因を区別する必要がある。旧target幅448pxにscale1.03を掛けた幅増は13.44pxで、旧測定と整合する。唯一のUI差分がtarget translate/scale除去で新測定0pxになった事実は今回geometry改善を支持する。ただし元15秒timeoutの唯一原因確定までは主張しない。フォント／DPR／遅延CSSというproviderの可能性列挙は観測された新欠陥ではない。
- F5の「CI Node22.24.0」は今回確認範囲ではlocalのCI-major相当環境を指す。remote runnerのexact patchは別確認であり、このレビューから補完しない。
- provider表の「c1 mobileFAIL継承」は元失敗証拠を保全する意味に限定する。新head未実行をFAILへ自動転記しない。同様に局所4PASSもremote full suiteへ自動転記しない。
- code/doc blocking0の所見と、QM／CEOの権限・Final Acceptanceは別。F3等を恣意的にcloseせず、remote同head CI、必要なfull suite、本番配備範囲のCEO判断、#417実機、#284モデル観測契約の各残Gateを維持する。

### 現況・権限の追加補足

通常のmain統合はHuman CEOから明示的に委任済みであり、provider原本の「Human CEO merge/release承認未取得」をmain統合承認まで未取得という意味では採用しない。追加確認の未回答部分は、既存設定でmain統合に連動する自動本番配備の許可範囲である。Final AcceptanceをAIの自己承認で代替しないこととは区別する。

今回5cefb5e0のremote [CI run 52259102181](https://github.com/Koki-Minoda/badugi-app/actions/runs/52259102181) は実結果待ち。旧c1の失敗は旧source・旧runの歴史的証拠として保全し、新5cのmobileFAILが継続していると推測しない。局所4PASSも新remote CIの成功へ転記しない。

#417物理iPhoneと#184／#284モデル観測契約HOLDは、MGX v1リリース／実機品質／モデル採用の別Gateであり、それらのsourceを変更していないPR #681の新たなcode blocking所見ではない。PR #681は今回6file差分と同head検証・レビューで判断し、別Gate自体を解除したという主張は行わない。

## 証拠ファイル

- `six-blob-source-map.json`／`six-file.diff`: 固定source・c52から2行のみの確認。
- `same-head-qa-readonly-summary.json`: root今回11QAのhash照合と集計行。
- `production-scope-readonly-check.json`: production59=依存58+rootの値同一性と禁止領域差分0。
- `provider-final-review.md`／`provider-final-receipt.json`: 別provider所見・対象SHA・時刻・input hash・制約。
- `../qa/browser-local/final-browser-summary.json`／`geometry-results.json`／`served-sha-observations.json`: 別担当同head局所4件。

source・npm・ports・CI・merge・production設定・原review・原QAログは変更していない。別provider raw JSON／stderrはprivate保存し公開対象にしない。全CI／release／Human CEO Final Acceptanceはこの所見の権限外。
