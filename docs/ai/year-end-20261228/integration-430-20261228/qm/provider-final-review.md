## PR430 コードレビュー（最終ヘッド 71f93c17）

**レビュー対象スコープ**: 4ファイル差分のみ
- `scripts/measure-mtt-start-latency.mjs`（新規）
- `src/ui/App.jsx`（import 1行 + 遅延呼び出し 1行）
- `src/ui/utils/__tests__/npcAutoActionTiming.test.js`（新テスト1件追加）
- `src/ui/utils/npcAutoActionTiming.js`（定数1件 + 関数1件追加）

---

### 番号付き所見

---

**[1] 低 / 情報 — `MTT_NPC_AUTO_ACTION_DELAY_MS` と Board 基数の数値一致**

- 証拠: `BOARD_NPC_AUTO_ACTION_DELAY_MS = 180 + NPC_ACTION_READ_PAUSE_MS (200) = 380`、`MTT_NPC_AUTO_ACTION_DELAY_MS = 180`。MTT 値は Board の "180" と数値上同一だが意味が異なる（Board は読み停止込みで 380ms、MTT は停止なしで 180ms）。
- ファイル先頭コメント `"Cash keeps its readable pause; multi-table tournaments use a shorter beat."` で意図は説明されている。
- 判定: **ブロッキングなし**。可読性上の軽微な注意点として記録。

---

**[2] 低 / 情報 — measureスクリプト: config のシリアライズ前提**

- 証拠: `page.evaluate((mtConfig) => { … }, config)` ― Playwright は引数を JSON でシリアライズする。`buildTournamentConfigFromStage('local')` が関数・`undefined` フィールド・循環参照を含む場合、フィールドがサイレント脱落または例外になる。
- 開発用計測スクリプトであり本番パスに影響しない。`measure-syntax` ステップ(exit 0)も構文チェック済み。
- 判定: **ブロッキングなし**。ただし将来の config 拡張時に留意すること。

---

**[3] 情報 — `scheduleLikeNpcAutoEffect` テストヘルパーは Cash 450ms をハードコード**

- 証拠: テストの同名ヘルパー関数は `NPC_AUTO_ACTION_DELAY_MS`（450ms）を直接使用。MTT 180ms の App 統合タイマー分岐・クリーンアップ・in-flight レースは本テストの対象外。
- 新テスト `"uses the shorter CPU beat only for tournament action turns"` がセレクタ関数 `npcAutoActionDelayMs` を直接検証しており、定数の正確性は単体で担保されている。
- 判定: **ブロッキングなし**。限界は既知・明示済み。

---

**[4] PASS — `isTournament` 依存配列**

- 証拠: App.jsx 行 13451 に `isTournament` が既存依存として列挙済み。今回の変更はこの依存を新たに追加または削除していない。React effect の再実行条件に変化なし。

---

**[5] PASS — Board 380ms パス・all-in DRAW 即時パス 無変更**

- 証拠: 行 12973 は `BOARD_NPC_AUTO_ACTION_DELAY_MS` を引き続き使用。`runNpcDrawAllInAutoFastPath`（行 12874–12883）はタイマー到達前に early return。どちらも今回 diff の対象外。

---

**[6] PASS — コントローラー待機後 / ONNX 推論後ガード 無変更**

- 証拠: `getCpuActionAsync` 後ガード（行 13066–13070）および ONNX 後ガード（行 13279–13290）はタイマー定数変更の影響を受けない。変更されたのはタイマー起動前の遅延値のみ。

---

**[7] PASS — 四ファイル blob 同一性・ツリー差分ゼロ**

- 証拠: `four_blob_map` で head と prior_timer_head の 4ファイルはすべて同一 blob。`remaining_tree_diff: ""`、`git_status: ""`、`App_entire_source_equals_base_after_reversing_exact_two_edits: true`。スコープが主張通り正確に境界される。

---

**[8] PASS — 全ローカル CI ステップ exit 0**

- timer-unit: 5/5 passed、tier1: 3017 passed / 1 skipped、safety: 235 passed、lint: 0 errors (3 warnings 既存)、audit: 0 advisories（本番 54 pkg / 全体 402 pkg）。

---

### ブロッキング集計

| 種別 | 件数 |
|------|------|
| コードブロッキング | **0** |
| ドキュメントブロッキング | **0** |

---

### 残存品質限界（別掲・ゲート区別）

以下は PR メンテナンスマージゲートではなく、後続フェーズ評価の質的限界として記録する。

| 限界 | 内容 |
|------|------|
| 人間可読性未確認 | 180ms NPC ビートが物理デバイス上で人間に読めるか未評価 |
| heroTurnMs 条件 | `turn===0 OR phase===HAND_RESULT` はヒーロー機会なしでも成立。純粋 NPC ディレイ測定でなく、固定乱数・ベースライン・ペア反復もなし |
| ブラウザ / タッチ / リモート CI | 現パケットに含まれず |
| React effect クリーンアップ競合 | `clearTimeout` はキャンセル済みタイマーを取り消すが、既に `await` 中の非同期パスは取り消せない（既知・既存ガードで対処済み、今回変更なし） |
| globalFriendAlpha / v1 / 物理デバイス / モデルゲート | 本 PR スコープ外・別途評価必要 |

---

**新規マテリアルなコード安全性問題・可読性問題**: 発見なし。
