# PR350 最終7ファイルの独立Implementation Gate

対象head `977959822a8effe935ad4ec64a3ea28f5d718bdd`、actual main M1 `b63837e23060b2e42651a873c44a4a01853e9d39`。tree `d6fbeddd038a09e69380abb9053c655409b041a9`、parentsは旧PR350 head `d153c6c7466e49230da6d242ce8c0f96f53699f3` とM1。原履歴を保全した通常merge。QM source/GitHub/CI/本番操作は0。

## 結論

**固定sourceの独立コード/設計レビューは阻害0。別provider静的reviewもcode0/design0、INFO5、PASS。** 採用対象は「canonical履歴と現在操作表示の一貫性」「実overlayの自前保存履歴に基づく次ハンドQA」「canonical badugi/D03・未知/矛盾ラベルの未認定推定助言保留」「既存history CIへのNode14接続」の7fileだけ。旧PR350のtable/Practice置換や研究全体を採用していない。

このPASSはsource reviewの範囲に限る。対象headのremote全18QA、実browser/100hand、公開SHA確認、物理iPhoneやCoach/戦略認定はこの記録からPASSにしない。Human CEOの通常main統合/既存自動prod委任は受領済みであり、再承認を求める判定ではない。

## 独立確認

- 固定Git objectの全7file diff/7blob/parents/treeを確認。選択された6fileは元history46d/replayc6のblobとすべて一致。追加package変更は既存test:history:contractの3Vitest suiteを維持し、末尾へ `&& node --test scripts/quality/next-cash-hand-state.test.mjs` のみ。workflow/18Gate/lock/model/engine/研究payload差分0。
- Appの表示系列をlegacy refからcanonical refへ変更。canonical append/開始/保存/terminal clearの隣接sourceを確認。terminal後にstripが空になる表示差は既存設計上の明示対象で、保存履歴は保持される。全種目の実UI観測と表現しない。
- E2EのpreviousResultHandIdは当該loopで保存されたcanonical finalizedHandId。表示overlay自身のdata-hand-idが前handと異なり、そのIDのHAND_END保存が必要。進行したengine/debug IDや他hand完了で古いoverlayを通す経路を除去。active経路、15秒poll、実Hero操作/Draw/hand数断言は維持。
- Replayはbadugi/D03・未知/矛盾をrender時に保留し、背景build/cache/表示済推奨をeffectで破棄する。props変更中の旧snapshotを保留し、cancelled callbackが後から呼ばれてもbuildしない。記録再生と明示calculator往復は残す。認識済み他canonical variantの既存legacy推定は認定していない。Badugi-family全種目を一括保留する変更との主張もしない。
- 実装者の同head17entry全log hash/exit0を独立照合。Node22.24、Node14、Replay safety15、既存Replay3、正規history入口32Vitest+Node14、tier1 397files/3035PASS/1既存skip、known50/RL66、parser11、OSV production54/all402のadvisory0、lint0error/3既存warning、build/ONNX/deploy static/diff。これは作者実行証拠の独立照合で、QMが全17検査を再実行した意味ではない。
- M1に候補fixtureだけを加えたbaseline3logのhashも照合。製品3fileはM1そのものというreceiptの下、旧history8PASS/6FAIL、旧Replay1PASS/14FAIL。最終候補の成功はこのbefore/afterと区別して同head記録する。baseline失敗を現9779の失敗へ転記しない。

## 別providerと原本補足

既存Claude CLI subscription OAuth、指定Sonnet4.6、tools/MCP空で1回。02:07:58–02:09:11Z、exit0/is_errorfalse。全7diff、App/Replay/E2E/overlay ID/既存history jobのcritical contextと同headQAを固定packetへ束縛。CLI内部modelUsageはHaiku+Sonnetで、全内部処理がSonnetという意味ではない。終了head不変・tracked clean。branch名だけの変更はsource変更に扱わない。

原 `provider-review.md` は未変更。INFO5のうち、原INFO2の「variant cache tagがwrong-variant indexによる結果を防ぐ」は内容まで保証する説明として不正確。tagは旧variantにタグ付けされたstateの再利用を防ぐが、`legacyIndexHands` は認識済み他variantの手を同時に残すため、作成index自体の種目混在を排除しない。既存legacy riskとして保持し、index単一種目・EV正解・GTO/学習効果を認定しない。この候補はbadugi/unknown混入範囲を狭めるが、他種目全体の品質Gateを解除しない。

原INFO4の「14 testsでverified」は同headの作者local証拠をproviderが読んだ静的判断であり、provider自身の実行ではない。原limitsの「#417 Coach/finger」はまとめすぎなので、#417は物理iPhone、Coach品質は別の既存Issue/Gateと分ける。原本の理由を訂正せず採用根拠へ転記しない。

## 残Gate

- 同head remote全18QA/PR deploy skipの実結果。localやsource reviewをremote成功へ補完しない。
- 実browserのhistory/replay/current line/通常handとblind-all-in境界。14syntheticとReact render15は実browserや実指操作ではない。
- #299の100hand実走条件は未完。18QAの10hand設定・Node14・旧100hand結果では代替しない。
- #302のmodal/focus等は未採用でIssue未完。#417の物理iPhone、Coach/モデル採用・戦略精度/強さ・学習効果は別Gate。今回の保守修正のsource阻害と混同しない。
- main統合後の実main QA/配備/release・HTMLmeta/health等の公開照合。rootが実結果で行う。

#297補助QAのprovider timeout/BLOCKへ今回の製品reviewを転記しない。研究data/教師/holdout/モデル推論の新規消費0、追加provider呼出し0。

## 公開安全な成果物

本書、provider-review.md、provider-review.normalized.md、provider-receipt.json、publication-hashes.json、independent-review-receipt.json、seven-file.diff、blob-map.json、qa-log-verification.json、baseline-log-verification.json、selected-source-blob-verification.json。provider raw stdout/stderr・入力・起動scriptは非公開。原返値UTF8とrendered Markdown bytesのhash、normalized copyの変換/hashを分け、原本を上書きしない。
