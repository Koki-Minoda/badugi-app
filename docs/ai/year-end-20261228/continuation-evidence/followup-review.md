## 独立コードレビュー 再評価

**対象SHA:** `c598f93c`（コード変更なし、証拠追加のみ）  
**再評価日:** 2026-12-28  
**方法:** 追加固定SHA証拠（runtime probe・prechecks JSON・source抜粋）をもとに初回findingsを個別再分類。テスト・ビルド・リモートCIは本レビューで実行していない。

---

### 方法論上の前置き（証拠品質）

| 証拠種別 | 信頼性評価 |
|---|---|
| runtime probe（`parse5Version`, `exports`, `requireModuleFeature`, `parseFunction`） | 同head同deps・読み取り専用・**ローカル実行**。`qualification: "not remote CI"` と明示 |
| prechecks JSON（tier1/parser-security/backend/lint等） | ローカル別executor実行・exitCode記録あり。**リモートCIとは別物** |
| source抜粋（`git show c598f93c:…`） | SHA固定・read-only。immutable証拠として採用 |
| Node 22.24.0 | ローカル確認。CI `setup-node v6 node-version:22` の実解決バージョンは未確認 |

リモートCIは起動されていない。過去SHA（e939/6265）のCI結果は本headに転記しない。

---

## F-01 ｜ **resolved**

**初回:** parse5 8.x ESM-only × Node 22 `require(esm)` 互換性（条件付きブロック）

| 初回ブロック条件 | 追加証拠 | 判定 |
|---|---|---|
| CI Node >= 22.12.0 | runtime probe: `node: "v22.24.0"`（22.24.0 > 22.12.0）、precheck runtime exitCode: 0 | 条件充足（ローカル確認） |
| parse5 `exports` に `"require"` 条件が必要 | `exports: {"." : {"default": "./dist/index.js"}}`。Node 22.12+ は `"require"` 条件不在時 `"default"` にフォールバックして同期ロード可。`requireModuleFeature: true`、`parseFunction: "function"` で実load成功を確認 | `"require"` 条件は不要。初回条件が過剰だった |
| parser-security（第2テスト）GREEN未確認 | precheck `parser-security` exitCode: 0、duration: 1.05 s | ローカルGREEN確認 |

**残留注意（コードblockingではない）:** リモートCI未実行。`setup-node v6 node-version:22` の実解決バージョンはリモート環境では未確認。コードレベルの破壊要因は証拠から消えており、プロセスゲートの問題と区別する。

---

## F-02 ｜ **resolved**

**初回:** `state.pot = 0` のとき streetBets が加算されない（既存動作継続）

| 懸念の前提 | source証拠 | 判定 |
|---|---|---|
| `pot: 0` かつ live bets > 0 の状態が正規生産者から生じる | `createTableState`（models.js:52–87）は `pot` フィールドを持たない。engine stateに単数`pot`は存在しない | 正規engine stateはこの分岐を通らない |
| controller が live bets を隠した `pot: 0` を返す | controller:585–605 の `pot: 0` 返却パスは `source: null`（IDLE）のみ。IDLEは `players: []` で streetBets = 0 | live bets を隠す経路なし |
| `buildDrawObservationPayload` にUI snapshotが入る | controller:717–721, 759–763 は `engineState`（`state.engineState`）を渡す。UI snapshot totalをcollectedとして誤読しない | 正規呼び出し経路ではUI snapshotは入力にならない |

**限定:** 任意外部オブジェクトに `pot: 0` + 正の live bets を手動でセットした場合、実装は明示total 0を優先する。これは初回指摘通り新規回帰ではなく、正規producerがこの矛盾構造を生成しないことが今回sourceで確認された。`pot > 0` への変更根拠はない。

---

## F-03 ｜ **resolved**

**初回:** `metadata.potAmount` と `state.players[].bet` の二重計上リスク

| 懸念の前提 | source証拠 | 判定 |
|---|---|---|
| metadata.potAmount に live bets が含まれる可能性 | `settleCurrentBets`（engine:100–121）: 全 player.bet を集計→ player.bet を 0 にセット→ pots へ加算。bet と pots は同時に正にならない | 相互排他性をsourceで確認 |
| metadata.potAmount の更新タイミング | `advanceAfterBet`（engine:551–573）: `settleCurrentBets` 呼出し後、`pots.reduce(…)` のみで potAmount を更新。live bets 込みではない | collected のみの合計 |
| 独立検証 | 35状態/151アサーション。`pot期待値 = initialChips − sum(stacks)` で独立計算し、sumPot実測と一致。26 や 24 に膨らまない | 正規engine経路での二重計上なし |

**限定:** 外部から metadata.potAmount に誤ったtotal値を挿入した任意objectへのnormalize/validationは追加されておらず、そのパスを今回PASSとしない。

---

## F-04 ｜ **resolved**

**初回:** engine/controller ソース未提示による情報不足

| 未提示だったsource | 今回確認 | 判定 |
|---|---|---|
| `createTableState` の欄構造 | models.js:52–87 で確認。`pots:[]`, `metadata:{}` あり、単数`pot`なし | ✓ |
| `drawEngineBase.applyForcedBets` SB/BB適用 | base:39–76。`applyChips`でstack100→SB1でstack99/bet1、BB2でstack98/bet2 | ✓ vector[24]=3/(99×6)と整合 |
| `applyChips` の実装 | applyChips.js:1–10。min(stack,amount)を差し引く。確認 | ✓ |
| D01 `initHand` の欄 | engine:345–387。pots:[], metadata初期化。単数potなし | ✓ |
| S01 の継承 | SingleDraw:1–20。D01を継承、`initHand`/`applyForcedBets`をoverride不使用 | ✓ |
| テストが実classを呼ぶか | test:14–48。`new Engine()`→`initHand`→`applyForcedBets` を実クラスで実行 | ✓ mockなし |

---

## F-05 ｜ **resolved**

**初回:** postcss-selector-parser 7.1.8 での cssesc 依存除去（INFO）

| 確認項目 | 証拠 | 判定 |
|---|---|---|
| GHSA-67xj-gfww-g738 ケース4件の検出設計 | precheck `parser-security` exitCode: 0（1.05 s）。11件新テスト含む | ローカルGREEN |
| `production-audit` / `full-audit` | 両ステップ exitCode: 0 | ローカルclean |

---

## 再評価サマリー

| F-ID | 初回区分 | 再分類 | 根拠SHA証拠 |
|---|---|---|---|
| F-01 | MEDIUM blocking（条件付き） | **resolved** | runtime probe `v22.24.0` / `parseFunction:"function"` / Node docs `"default"` fallback |
| F-02 | LOW（条件付き） | **resolved** | models.js:52–87 / controller:585–605 / engine:345–387 |
| F-03 | LOW（条件付き） | **resolved** | engine:100–121 / engine:551–573 / 151-assertion independent test |
| F-04 | INFO | **resolved** | D01/S01/base/applyChips/controller source抜粋 |
| F-05 | INFO | **resolved** | precheck parser-security / audit exitCode:0 |

**Blocking findings（コードレベル）:** 0件

---

## 未実施ゲート（このレビューでは実施していない）

- **リモートCI実行:** 未実施。`setup-node v6 node-version:22` のリモート解決バージョン未確認
- **コントローラ外部hydrate / 任意オブジェクト渡しの validation:** `pot:0` + 正の live bets を外部で合成した場合のguard確認は未実施
- **サイドポット・showdown chip保存則の全局面検査:** 今回の151検査は正規game-flow範囲であり、全モデル/全局面は範囲外
- **セキュリティドキュメント:** diffに含まれず未審査のまま

---

> **Gate・リリース承認は行いません。** リモートCIは未実行であり、本レビューは静的読解とローカル証拠の照合のみです。
