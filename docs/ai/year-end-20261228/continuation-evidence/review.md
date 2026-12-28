---

## 独立コードレビュー

**Target SHA:** c598f93c（base: main43959429）  
**Review範囲:** 6ファイル（package.json / package-lock.json / scripts/ci/parser-dependency-security.test.mjs / src/rl/\_\_tests\_\_/drawObservationSchema.test.js / src/rl/drawObservationSchema.js / セキュリティドキュメント）  
**実行:** テスト・ビルド・ツール類は一切実行していない。コード静的読解のみ。

---

### Findings

#### F-01 ｜ MEDIUM（条件付きブロック）｜ `package.json` / `package-lock.json`
**parse5 8.x ESM-only と Node 22 `require(esm)` の互換性**

`"overrides": {"parse5": "8.1.1"}` は jsdom の推移的な `require('parse5')` にも適用される。parse5 v8 が ESM-only の場合、jsdom 内部の CommonJS `require()` は Node 22.12.0 未満では `ERR_REQUIRE_ESM` を投げる。  

- `require(esm)` unflagged は Node 22.12.0（2024-12 stable）以降が必要。CI が Node 22.11.x 以前に固定されている場合はランタイム破壊。  
- `parser-dependency-security.test.mjs` の第2テスト（jsdom CJS互換性）は設計上この問題を検出できるが、**テスト通過は本レビューで確認していない**。  
- `entities: 9.0.0` の engines フィールドが `">=20.19.0"` と特定パッチ以上を要求している点も、CI Node バージョンの確認を要する。

**修正必要条件:** CI が使用する Node 22 の具体バージョンが 22.12.0 以上であること、かつ parse5 8.1.1 の `exports` マップで `"require"` 条件が提供されていることを package.json または CI ログで明示する。第2テストが CI で GREEN であることを確認する。

---

#### F-02 ｜ LOW ｜ `src/rl/drawObservationSchema.js`
**`state.pot = 0` の場合に streetBets が加算されない（既存動作継続）**

変更後: `state.pot != null && Number.isFinite(Number(state.pot))` → `state.pot = 0` のとき `0 != null` = true で fast-path を通り、players の live bets を加算しない。旧コードも同様だったため新規リグレッションではないが、live engine が「collected chips ゼロ」として `state.pot = 0` を明示的にセットするケースでは live bets が observation から脱落する。コントローラソース非提示のため実際の影響は確定不可。

**修正必要条件（条件付き）:** コントローラが `state.pot = 0`（live 状態）を返しうる場合は、`state.pot = 0` を snapshot total と見なす仕様を明文化するか、`state.pot > 0` を条件にする。

---

#### F-03 ｜ LOW ｜ `src/rl/drawObservationSchema.js`
**`state.metadata.potAmount` と `state.players[].bet` の二重計上リスク**

新 `sumPot` は `metadata.potAmount` を collected として扱い、streetBets を加算する。コントローラが `metadata.potAmount` に当 street の live bets を含む形で状態を生成している場合、二重計上が生じる。コントローラソース未提示のため確定不可。

テストは `potAmount: 8` ＋ bets `[1,2]` = 11 を期待しており、設計意図は明確。コントローラ側との整合性の公式確認が必要。

---

#### F-04 ｜ INFO ｜ `src/rl/__tests__/drawObservationSchema.test.js`
**エンジン挙動の前提（コントローラ未提示）**

テスト内 `engine.initHand` / `engine.applyForcedBets` 後の `state.pots = []`、`player.bet = [1, 2]`、`player.stack = 99 / 98` を前提として `vector[24] = 3/(99*6)` を検証している。`DeuceToSevenSingleDrawEngine`（S01）および `DeuceToSevenTripleDrawEngine`（D01）のソースは未提示。エンジンが上記フィールドを異なる構造で返す場合、テストは意図と異なるパスを通る可能性がある。

---

#### F-05 ｜ INFO ｜ `package-lock.json`
**postcss-selector-parser 7.1.8 での cssesc 依存除去**

7.1.8 は `cssesc` 依存を削除し `util-deprecate` のみ残す。lock ファイルから `node_modules/cssesc` が削除されている。GHSA-67xj-gfww-g738 の4ケース（quadratic regression）は CI テストの子プロセスで 10 秒 timeout 付きで検証される設計であり、runner ブロックリスク回避は適切。

---

### 不明点

- jsdom が依存している parse5 の内部 `require()` パスが override でオーバーライドされるか（jsdom が parse5 を bundle しているか外部依存か）未確認。  
- `DeuceToSevenSingleDrawEngine` の `applyForcedBets` の戻り値フィールド構造（コントローラ未提示）。  
- CI の Node 22 具体バージョン（22.12.0 以上か否か）未確認。  
- セキュリティドキュメントの内容は diff に含まれず未審査。

---

### 集計

| 区分 | 件数 |
|---|---|
| **Scope内 blocking findings** | **1**（F-01: CI Node バージョン条件付き） |
| Medium（条件付きブロック） | 1（F-01） |
| Low | 2（F-02, F-03） |
| Info | 2（F-04, F-05） |

**残Gate（本レビューで実施不可）:**  
- CI パイプライン実行・テストグリーン確認  
- parse5 8.1.1 の `package.json` exports マップ目視確認  
- jsdom の parse5 依存解決経路の実機確認  
- コントローラ / エンジンソースとの `metadata.potAmount` 仕様整合確認  

本レビューは仕様選択・実機動作・本番リリース承認を行うものではない。
