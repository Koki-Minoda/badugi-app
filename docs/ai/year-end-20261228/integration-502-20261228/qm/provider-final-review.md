# PR502 独立最終レビュー結果

ヘッド `ea4ae2da` 対ベース `57afca02`、全4新規ファイル・360行。

---

## レビュー対象スコープ

| ファイル | 行数 | 内容 |
|---------|------|------|
| `src/rl/training/badugi_mtt_policy_contract.py` | 172 | 観測エンコード・終端目的関数スキャフォールド |
| `src/rl/training/badugi_mtt_warm_start.py` | 32 | ウォームスタート初期化 |
| `src/rl/__tests__/test_badugi_mtt_policy_contract.py` | 120 | コントラクトテスト |
| `src/rl/__tests__/test_badugi_mtt_warm_start.py` | 36 | ウォームスタートテスト |

ランタイム・レジストリ・重み・設定・ワークフロー変更なし。ベースツリー差分 `remaining_tree_diff = ""`。

---

## 所見一覧

### MEDIUM（非ブロック・注意）

**M1: `base[21]` 不変条件が無文書**
`badugi_mtt_policy_contract.py:93`
```python
or base[21] != 1):
    raise ValueError("Invalid canonical observation or legal mask")
```
インデックス21が何の特徴量かコメントなし。ベーススキーマ文書なしでは将来保守者が検証不可。ベーススキーマ変更時のサイレント誤拒否リスクあり。

**M2: 構造的不正入力で `ValueError` でなく `IndexError`/`KeyError` が発生**
`badugi_mtt_policy_contract.py:109`
```python
payment = _integer(public["amounts"][CALL], "legal call payment", 1)
```
`amounts` リスト長が3未満の場合は `IndexError`。`transition["pot"]`・`transition["seats"]` 欠損時は `KeyError`。コントラクトは `ValueError` を期待するが構造的不正は未カバー。値レベル不正のみテスト済み（`test_bad_bridge_inputs_fail` 8ケース）。

---

### LOW（文書・命名）

**L1: `BASE_SCHEMA` に "draft" を含むがリスク注記なし**
`badugi_mtt_policy_contract.py:7`
```python
BASE_SCHEMA = "badugi-controller-observation-v2-draft"
```
実際のランタイムコントローラーとの文字列一致は未確認（プロデューサー不在）。スキーマ安定性への言及なし。

**L2: `remaining_minus_paid_places_fraction` は負値を取り得るが命名が "fraction"**
`badugi_mtt_policy_contract.py:15`・実計算:
```python
(remaining - paid) / tournament.entrants,
```
"fraction" は通常 [0,1] を示唆するが、イン・ザ・マネー時に負値。意図的設計であればコメントで明示すべき。

**L3: `encode_observation` のdocstringが入力dict構造を説明しない**
`badugi_mtt_policy_contract.py:72`
```python
def encode_observation(decision: Mapping, tournament: MttFormat) -> MttObservation:
    """Preserve the 96 base features and append public MTT features in fixed order."""
```
必須キー・型制約・`publicMtt` サブ構造の記述なし。

**L4: `_integer` の strict `type(value) is not int` チェックが無文書**
`badugi_mtt_policy_contract.py:38`
```python
if type(value) is not int or value < minimum:
```
`np.int64`・`bool` を意図的に拒否するなら明示コメントが必要。

---

## 正確性確認（バグなし）

ソース照合・QMプローブ（31アサーション/257合成テンソル PASS、ハッシュ一致確認済み）により以下を確認：

- **チップ単位・シート順・プライベートフィールド不変性** ✓
- **ゼロ除算ガード**：`paid_decision` 条件分岐、`blind≥1`・`average≥1`・`prizes[0]≥1` による全除算の安全性 ✓
- **ウォームスタート**：重みクローン・ゼロコンテキスト列追加・スコア中立性（`net[0].weight[:,96:]==0`）・ソースモデル保存・新規オプティマイザー・`train_steps=0` ✓
- **賞金スケジュール整合性**：`prizePool` 合計、`paidPlaces` キー集合チェック ✓
- **ポット/スタック照合**：`committed == pot`・`actor_stack == stack`・`len(seen) == occupied` ✓
- **`terminal_outcome`**：unresolved→None、`place=None` かつ `payout≠None` 拒否、prize/payout不一致拒否 ✓
- **コンテキストベクトル順序**：CONTEXT_FEATURES 16要素と context タプル16要素が一致 ✓

---

## ブロッキング数

| 種別 | 件数 |
|------|------|
| コードバグ（ブロック） | **0** |
| ドキュメントバグ（ブロック） | **0** |
| Medium所見（非ブロック） | 2 |
| Low所見（非ブロック） | 4 |

スキャフォールドマージをブロックする実バグは発見されなかった。

---

## レビュー限界

- **実ランタイム未接続**：PublicMtt プロデューサー/コントローラーアダプター不在。`BASE_SCHEMA` 文字列のランタイム一致は本レビューで検証不可。
- **MTT8はローカル実行のみ**：リモートCI18ジョブは未実行・未完了。MTT8をリモートCIテスト済みとして扱ってはならない。
- **ランダムDQNのみ**：実研究チェックポイントは読み込まれていない。強度・戦略品質は未評価。
- **QMプローブは契約・初期化スコープのみ**：学習・チェックポイント読込・実評価スコア・コントローラー採用は対象外。

---

## 未解決ゲート（本PRスコープ外、別途管理）

以下はスキャフォールドコードレビュー通過をもってPASSとしてはならない：

- モデル採用 / ライブコントローラープロデューサー / フル特徴量マッピング / 実チェックポイント起源
- 学習 / エクスポート / 自然プレイ / 独立強度評価 / 人間学習
- 歴史的Draw **#184/#284 HOLD**・フィジカル **#417**（本PRスキャフォールドとは独立）
- リモートGitHub 18ジョブQA（パケット作成時点で未開始・未完了）
- GitHubレビュースレッド / ベースチェック / マージ後パブリック検証
