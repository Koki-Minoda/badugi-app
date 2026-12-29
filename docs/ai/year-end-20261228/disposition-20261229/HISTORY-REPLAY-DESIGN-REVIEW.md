# 履歴・復習の最小6ファイル採用案：設計段階の独立確認

対象はbase `cf1b822ec985794ba0956112f27ca3a0518b8af1` に対するhistory `46d66201`（4ファイル）とreplay `c6fa0091`（2ファイル）。実main追従後の最終headは未確定。この記録は設計と既存候補sourceの静的確認であり、統合後headのQA・providerレビュー・CI合格ではない。QMによるsource編集・GitHub操作・新QA・provider呼出しは0。

## 結論

既存PR350に「履歴/復習の一貫性とBadugiの未認定推定助言抑制」の最小差分としてまとめる設計に、新たな相互編集衝突は見つからない。両候補はファイルが重複せず、history保存形式・イベントの意味・controller状態を変更しない。旧PR350の新table/Practice置換、旧PR300/304の研究・prototype全体は採用対象に含めない。PR300/304を採用先350へ明示して、統合確認後の整理にする順序が妥当。

- historyのApp変更は表示用recentTableActionsの参照をlegacy `currentHandHistoryRef` からcanonical `handHistoryRef` に1行変更する。canonical appendと保存済み履歴の系列を揃える。overlayのID生成や保存処理は変更しない。
- 次ハンドQAは表示中overlayの `data-hand-id` を、そのID自身のHAND_ENDを含む保存履歴と照合する。進行したengine/debug IDだけで古いoverlayを通す経路を除く。通常active経路・既存15秒poll制限・HAND_END要件を維持する。actual polling callを抽出実行する回帰があり、helperだけの未接続テストではない。ただし合成DOM/contextの検査で、実browser完了証明ではない。
- replayはcanonical alias正規化を用い、Badugi/D03・未知・ラベル矛盾を保留し、背景index生成/推定解説/推奨を実行しない。新propsと旧snapshotの過渡状態も保留する。cleanupのcancelled確認と依存追加は遅延callback再実行を抑止する。
- 手動calculatorは明示操作のまま、記録再生・手動確認と推定助言の資格を分ける。手動calculatorの数学/戦略認定、Coach認定、学習効果をこの変更から導かない。

## 最終候補で必要な確認

1. 実main357統合後の最終head/base・6blobを固定し、他の旧PR差分が混入していないことを確認する。
2. 同headのcanonical current-line回帰、actual next-hand polling回帰、Replay render/同ID切替/取消済idle callback/明示calculator往復を実行し、全必須local/remote QAと別providerレビューを束縛する。現在の候補実績を将来headへ転記しない。
3. 実browserで通常handとblind-all-inのoverlay/history対応、履歴→再生→戻る、Badugiの推定助言非表示を確認する。物理iPhone417の解消や実指操作成功に拡張しない。
4. replayの非Badugi既存推定経路は認定対象外。`legacyIndexHands` は全ての識別済み非Badugiを残すため、`trainingState.variant` 一致は「index内容が当該種目だけ」「他種目の助言が正しい」を証明しない。これは旧index全種目混在から対象を狭めた範囲であり、今回新たなBadugi混入経路ではないが、説明で全種目の安全性/戦略認定を主張しない。別種目の推定を認定する場合は別Gateが必要。

設計確認のみ：コード採用完了・製品認定・公開確認のPASSは付けない。
