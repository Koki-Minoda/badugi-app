# #507 公開M1の追加追補（内部草案・scope訂正版）

2026-12-29 12:15:02 JSTの独立GETでrelease.json/HTML mgx-release=`b63837e23060b2e42651a873c44a4a01853e9d39`、health prod/db okを確認した根拠は変更しない。performance-357/merged-b63837e2/ci-watch/public-at-stop.jsonとmain-source-identity.jsonを参照。旧CF1追補はその取得時点の履歴として保持する。

#357の公開差分は4filesに限定される。`badugiFinalDraw.js`は練習用の仮定最終draw modelにおけるT-high基準と0起点rank表現の対応修正、`badugiEquity.js`は比較toolの表示rank単位への対応と同じcache keyを保つrankHand計算処理の最適化である。残2filesはそれぞれの回帰test。**実対局controllerの修正でも、モデル採用でもない。** source diffとM1と同じtreeの照合はSOURCE-SCOPE-VERIFICATION.jsonに記録した。

顧客向けに言える範囲は「練習の仮定model・比較toolでrank基準の扱いを合わせた修正を含む公開版」。実対局CPUの判断改善・強度向上、実端末での高速化、戦略的正解・Coach認定・学習効果・売上は主張しない。新mainの18QA/配備/公開identity確認は、これらの効果の証明ではない。

既存5名台本は維持し、記録commitをM1へ更新する。練習/比較toolを観察する場合は「仮定modelの計算結果」と理解できるか、表示rank基準や不足情報が分かるかだけを記録し、実対局の正解として説明しない。対局のCPU判断が改善したかを本差分の効果として検証する観察欄は追加しない。history候補46d/replay候補c6faはこの公開証拠へ含めず、採用後に別途再確認する。

物理#417解消・正式モデル採用・AI強度・Coach認定・学習効果・売上は未認定。新対局・撮影・ブラウザー自動対局・研究・データ閲覧・価格決定・外部連絡0。過大scopeを含んだ未公開旧稿はprevious-unpublishedにコピー保存し、現稿を訂正した。
