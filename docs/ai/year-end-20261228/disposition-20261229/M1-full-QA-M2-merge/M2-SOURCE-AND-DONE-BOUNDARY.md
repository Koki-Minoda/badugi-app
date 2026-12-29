# M2採用source・Done条件の独立確認

**M2のsource同一性を確認。M2の運用受入は未達。** GitHubの固定commit/compareを独立GETし、実M2 [9d6053b0](https://github.com/Koki-Minoda/badugi-app/commit/9d6053b04220d2755ed8e3c204c9d9558df94b94) は parents `[M1 b63837e2, 候補97795982]`、tree `d6fbeddd038a09e69380abb9053c655409b041a9`。local固定9779の実treeと完全一致した。local cloneにはM2 objectがまだ無いため、M2をlocal読取済みとは書かずGitHub固定objectを正本にした。

M1比はレビュー済みの7fileだけで、7つ全blobも候補と一致。App canonical履歴ref1行、Replay legacy未認定推定抑制、既存history入口へのNode14接続、および対応回帰・実E2E helperを採用した。backend/schema、lock、workflow、モデル/encoder/controller等の残treeはM1から変更されていない。#357既存成果も同一tree内に保持されている。

|対象|M2採用で変わらない完了境界|
|---|---|
|PR300|必要意図の改善版を7file内で代替採用。元head全体/byte採用の主張は不可。M2公開・運用順序成立後に部分採用/代替済みclosed-unmergedを判断|
|PR304|App履歴refの1行だけ採用。残modal/layout/focus/autoNext/専用E2Eは不採用。終了する場合もIssue302へ残仕様・B選択を維持|
|Issue299|candidate9779の3×100手/32＋14/前後回帰は限定証拠。M2 own18/配備/公開/full7＋notify受入後に限定QA Doneを判断。全Core/旧503原因/物理端末を完了にしない|
|Issue302・295等|302 B仕様未採用・未完、Coach0of4、物理417未認定のまま|

M1受入は別run52444792584の実績であり、M2へ実行結果を転記しない。現在のM2 push run52461532929のown18、verifiedbackup（source/target/hash/Alembic）とauto deploy、公開identity/health等、M2の同一公開source full7QA＋通知の**全8終端/#291状態**は未完。これらを満たすまで公開後整理や299完了の受入を補完しない。旧mixed-runのAPI502原因とPOST保存不明も保持する。

source/provider/新テスト/GitHub mutationは0。元postmerge packet/候補reviewは時点履歴のまま変更していない。7file blobと取得時刻は SOURCE-IDENTITY-RECEIPT.json を参照。
