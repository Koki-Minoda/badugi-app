# 正規履歴CI入口の確定証拠・初回抽出仮定の訂正

[確定receipt](prci/history-entry-verified-receipt.json)と[実出力抜粋](prci/history-entry-verified-curated.txt)を入口検証の正本とする。

初回history-entry-receipt.jsonは「PR source headを直接checkoutする」という抽出器の仮定がfalseだった記録で、CIや製品のテスト失敗ではない。原本は変更せず保存した。
実checkoutは合成PR merge14fa7f2（parents M1b638/9779）、全treeがreview済9779と一致することを別GitHub GETで確認して補足した。32Vitest＋node:test14件の成功を実job出力で照合し、テスト再実行は0。

実Node22.23.5/npm10.9.9は当該history jobだけの値。全18QA、実100hand、物理端末、統合後main/publicの合格を意味しない。確定receiptはこの限定だけを扱う。

表示用txtは行末SPACE/TABのみ整形した。原curated bytesは[original gzip](prci/history-entry-verified-curated.original.log.gz)で保存し、確定receiptのhashとdecoded bytes一致を確認する。初回publication whitespace check失敗はPASSへ書換えず、原logを不変にして表示用copyで修正した。
