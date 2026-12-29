# PR350 最小採用案：既存履歴CIへの接続補足

対象はhistory `46d66201`（4file）＋replay `c6fa0091`（2file）の設計案へ、package.jsonの既存script1行だけを追加変更して**計7file**とする提案。参照した実main baselineは `cf1b822ec985794ba0956112f27ca3a0518b8af1`。actual main M1追従前で最終head未確定。source/GitHub/provider追加呼出し/新QAは0。

## Design Gate補足判定

**設計として妥当、追加阻害0。** Node.jsの14回帰を既存history-qaの正規入口へ接続する必要があり、既存workflow/18Gateを変更する必要はない。以前の6file設計レビューを本補足で7fileへ更新するが、最終固定SHAの実装レビュー/別provider/CI合格とは扱わない。

cf1のpackage.json:27の `test:history:contract` は既存3suiteのVitestコマンドのみ。既存workflow `.github/workflows/deploy-mgx-prod-01.yml`:173–197 のhistory-qaはNode22・通常npmciを行い、189行でこのscriptを実行してから、既存Playwrightの結果/履歴/種目横断再生へ進む。14件は `node:test` の.mjsであり、そのVitest指定3suiteに入らない。

提案は現在のscript文字列を保って末尾へ次だけを追加する。

```text
 && node --test scripts/quality/next-cash-hand-state.test.mjs
```

- `&&` により既存Vitest失敗を無視せず、14回帰失敗もnpm/script・既存history-qaへ非zeroで伝播する。`|| true`、timeout延長、試行/断言削減やworkflow skipは加えない。
- package.jsonのscript以外、lockfile/依存/version/権限/runner/既存18QA/16needsは変更しない。esbuildは既存toolchain/固定lockを利用する範囲で、今回新規導入を主張しない。最終headのown npmciで解決・実行を確認する。
- 14件はhelperの6例だけでなく実polling callの抽出実行、canonical保存IDの対応、actual App append→表示の回帰を含む。静的ソース位置の抽出には構造への結合があるため、将来refactorで失敗したら実接続を再点検し、テストを通すためだけに断言や抽出範囲を弱めない。

## 解除しないGate

- #299の100hand実走条件は残す。既存18QAの10hand設定と、今回の14synthetic Node回帰は、それぞれ100handの実走完了を代替しない。旧100hand結果を新headへ転記しない。
- #302のmodal/focus等は今回未採用。既存Issueを未完として保持し、canonical ref修正やID照合成功だけで完了にしない。
- 同一SHAで履歴・再生・Badugi推定保留・明示calculator往復、全必須local/remote QA、最終sourceの別providerレビューが必要。14Node成功と実browser/物理iPhone/Coach認定を区別する。
- actual main M1が確定後、旧PR350/300/304から選択した必要差分とpackage1行だけの7fileになっていること、workflow/lock/runtimeモデル差分0、正規history script経由で既存Vitestと14Nodeが実際に実行されたことを確認する。直接Node14だけ実行した結果をCI入口成功と呼ばない。

次の実装はroot/DeveloperがM1から作成する。原6fileレビュー・旧候補QAを将来headへ自動PASS転記しない。旧PR350のtable/Practice置換は採用対象外、#300/#304は採用先350への紐付けと統合確認後の整理を維持する。
