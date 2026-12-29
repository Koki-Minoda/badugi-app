# M1公開版・root指定1回full Nightly — 2026-12-29

run [52444792584](https://github.com/Koki-Minoda/badugi-app/actions/runs/52444792584)、workflow_dispatch / attempt1 / main source `b63837e23060b2e42651a873c44a4a01853e9d39`。rootが通常dispatchを1回実行、監視担当の追加dispatch/再実行/cancel/設定・source・本番変更0。15:01:33 JSTにterminal SUCCESSを観測した。**全7QA＋notifier＝8job SUCCESS**。旧混在run52434230698の5部分PASSは転記していない。

## 新runの実結果

- public-cash desktop＋Android: precheck2/15pass、公開cash70case pass。
- public-cash WebKit: precheck2/15pass、公開cash35case pass、cold WebKit CPU model3case pass。
- live-product: portrait6case / Core5 cash+tournament5case / P2P1case pass。公開release/source/asset guardは今回成功。
- tournament: 各engine2case×3、telemetry standard/pro各1case、Chinese12case pass。
- notifier: runtime recovery noticeと既存291への当run bot recovery comment・closed状態を独立APIで照合。新Issue生成0、監視担当による書込0。

各stepの件数/時刻/source auditはcase-counts-and-source-metadata.json、private原ログのbytes/SHAはall-job-log-metadata.jsonを参照。重複precheckをユニークテスト数として合算しない。browser enginesの自動実行であり、物理iPhone/#417・実指・AI戦略強度・Coach認定・本人学習効果ではない。

## source・公開版の拘束

開始時source/main/public M1一致、監視中の全観測点でも一致し変化検出0。snapshot個別hashはSNAPSHOT-MANIFEST.json。終端後GET release.json/HTML mgx-release=M1、health status=ok/env=prod/db=okを確認した。post-terminal main refはfinal-source-public-check.jsonへ別記し、固定run sourceと混同しない。長期将来の安定や定期schedule復旧まで保証するものではない。

## incidentと旧runの留保

既存291をnotifierが復旧comment後にcloseしたことは新run成功への作用であり、旧7API502の原因特定や旧POST保存成功の証拠ではない。旧POST /api/badugi/actions/batchの受理/DBcommit、旧QA account cleanupの独立確認は未確認のまま。現在HTTP healthy/新runPASSから過去状態を補完せず、旧POST再送・実DB照会・実顧客account操作0。296同時実行対策の恒久解決とも別である。

許可されたCIログはprivate、公開向けは固定metadata/分類/件数/hashのみ。URLquery/token/account/DB/cards/row内容・画像は公開copyに含めない。新artifact本体はdownloadせずmetadataを保全した。監視は正常終了、次のmain merge/deploy判断はrootがfresh状態で行う。
