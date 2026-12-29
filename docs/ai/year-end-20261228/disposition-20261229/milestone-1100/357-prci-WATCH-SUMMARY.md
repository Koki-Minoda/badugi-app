# PR357 24f CI — 全18QA成功 / PR配備skip

2026-12-29 10:57:13 JSTにrun52418434722のterminal SUCCESSを観測した。PR357 / head `24f512877d8365de01f559d955edf7defed9dc52` / pull_request / attempt1 / base cf1を束縛。**全18QA SUCCESS、deploy skipped**。旧D129の実quality timeout・取消由来aggregate FAILを継承せず、新sourceの実結果で判断した。通常merge/main配備は別作業で、PRのskipを公開成功としない。

| job | 実Node / npm | 実結果 |
|---|---|---|
| quality162148346436 | 22.24.0 / 10.9.9 | tier1 396files/3020pass/1skip、job SUCCESS |
| core5 desktop162148346217 | 22.23.5 / 10.9.9 | PR regression106pass＋all-public-cash35pass、job SUCCESS |
| core5 android162148346250 | 22.23.5 / 10.9.9 | PR regression106pass＋all-public-cash35pass、job SUCCESS |

各実Node patchを他jobへ一般化しない。Androidの既存完了logは1worker、公開cash10hands設定、running106/35とpassed106/35一致、skip/flaky summaryとtest retry markerの表示0。個別35種目名はこのlogに列挙されず未確認。browser emulationであり物理Android/iPhone・実タッチではない。desktopの長時間実行の原因は未確定で、成功だけから性能原因を断定しない。

実checkoutは `refs/pull/357/merge` / `4f50900b6f00be837c9eb9b2c11b4ce028cac5ce`。GitHub commit objectでparents=cf1+24f、head/checkoutのtree一致を実照合した。旧候補1335/D129・将来main・公開SHAは別commit。rootの全順序key比較やproviderレビューは別証拠であり、この監視で再実行したとはしない。

既存完了logの原本をprivate-raw、限定抜粋・bytes/SHA256をruntime receiptsへ保存。stop-summary.json、runtime-and-test-summary.json、checkout-source-binding.jsonを参照。原データ・評価配札・新研究を消費せず、テスト再実行・取消・CI/GitHub設定変更・merge・deploy起動0。source/runtime変更も0。mainの通常mergeはroot、newmainのQA/backup/preflight/deploy/public確認は別監視。
