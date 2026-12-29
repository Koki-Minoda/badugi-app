# 独立コード・設計レビュー — head `2e5f34b` vs base `cf1b822`

対象4ファイル固定。ローカル提案のみ。GitHub push / CI / 本番設定変更ゼロ。

---

## 個別知見（severity + 行番号）

### F-01 ｜ `queue: max` — actionlint 1.7.12 syntax-check FAIL ｜ **HIGH / Process Gate**

| ファイル | 行 |
|---|---|
| `.github/workflows/deploy-mgx-prod-01.yml` | 570 |
| `.github/workflows/production-live-nightly.yml` | 16 |

actionlint 1.7.12 は両 `queue` キーを `unexpected key for "concurrency" section` として exit 1 で拒否している。GitHub 公式ドキュメントはこのキーをサポートと記述しているが、現行安定版静的解析ツールでの合格はない。ローカル 7/7 PASS はこの事実を消さない。**実 GitHub ネイティブ構文受入が残 Gate であり、プラットフォームが拒否した場合は即停止。** コードの実装自体が誤りという根拠はないが、プロセス Gate として解除前に確認が必要。

---

### F-02 ｜ テスト内 `Function()` コンストラクタ（eval 相当） ｜ **LOW / Test-only**

**ファイル:** `scripts/deploy/production-concurrency.test.mjs` **行:** 32

```js
Function('github', 'success', `return (${deploy.jobs.deploy.if})`)(
  { ref, event_name: event }, () => success,
)
```

YAML から読み込んだ文字列を `Function()` で評価している。テストコード限定であり本番バイナリには含まれない。ただし YAML ファイルへの悪意ある変更があれば CI ランナー上で任意コードが実行される。現状の権限モデルと PR レビュー経路を前提とすれば即座の実害は低い。本番ブロッカーではないが、将来的に `eval`-free な実装（AST 比較等）への置換を推奨。

---

### F-03 ｜ `js-yaml` を transitive 依存として import ｜ **LOW / Maintainability**

**ファイル:** `scripts/deploy/production-concurrency.test.mjs` **行:** 8

`import { load } from 'js-yaml'` は ESLint ツリーの transitive 依存に乗っており、`package.json` への直接追加がない。lockfile 変更や ESLint 更新で消失した場合、テストが import エラーで silent-fail ではなく即エラーになる（開示済みの通り）。現時点の offline install で確認済みだが、`package.json` への明示的追加が望ましい。現在は許容範囲内。

---

### F-04 ｜ nightly `cancel-in-progress: true` → `false` の行動変化 ｜ **MEDIUM / Design (緩和済み)**

**ファイル:** `.github/workflows/production-live-nightly.yml` **行:** 15（旧14）

旧定義では新しい nightly が前の nightly をキャンセルしていた。変更後は `false` + `queue: max` により最大100件ペンディングに積まれる。`cron: "40 19 * * *"` は1日1回であり通常は積み上がらない。`workflow_dispatch` の連続手動実行時には複数ペンディングが発生しうる。スコープの要件（進行中を中断しない）に合致した意図的変更と判断するが、異常な手動連続実行時の挙動を把握しておくこと。

---

### F-05 ｜ 100件 pending 上限超過時の silent drop ｜ **LOW / Design**

**行:** deploy-mgx-prod-01.yml:570, production-live-nightly.yml:16

`queue: max` は上限 100 件を超えた新着をキャンセルする。通常運用では到達しないが、CI 障害復旧後の burst などで deploy が無通知 drop される可能性がある。既存アラート・モニタリングがこのキャンセルを検知できるかを確認すること（本レビューではワークフロー外の監視設定を把握できない）。

---

### F-06 ｜ ペンディング deploy + 古い SHA リスク ｜ **INFO / 既存 preflight で緩和**

**行:** deploy-mgx-prod-01.yml:600 付近（preflight ステップ）

`queue: max` によりキューに長時間滞留した deploy が古い `DEPLOY_COMMIT` を持ったまま実行されうる。ただし既存の Production preflight ステップで `test "$(git rev-parse --verify "origin/$branch")" = "$tested_commit"` が一致を検査しており、SHA 不一致なら deploy は失敗する。現行設計で緩和済み。preflight を削除しないこと。

---

### F-07 ｜ outer workflow-level concurrency は変更なし — スコープ外確認 ｜ **INFO**

**ファイル:** `deploy-mgx-prod-01.yml` top-level

`group: mgx-prod-01-${{ github.event.pull_request.number || github.ref }}` の単一ペンディング動作は変更されていない。main への連続 push は outer lock で前のパイプライン全体を置換しうる（既存動作）。今回変更の対象外であり差分にも含まれない。スコープ定義に合致。

---

## カウントサマリー

| 区分 | 件数 |
|---|---|
| **コードブロッカー** | **0** |
| **デザインブロッカー** | **0** |
| HIGH 知見（Process Gate） | 1（F-01） |
| MEDIUM 知見 | 1（F-04） |
| LOW 知見 | 3（F-02, F-03, F-05） |
| INFO | 2（F-06, F-07） |

---

## 狭域バーディクト

**条件付き前進可。コードブロッカーおよびデザインブロッカーはゼロ。ただし以下 3 プロセス Gate を充足するまで本番マージ・適用は不可。**

変更のロジックは Issue #296 のスコープに合致している。deploy job と production-live-nightly への同一排他グループ設定、`cancel-in-progress: false`、既存 QA job・needs・outer concurrency の無変更、18 QA スコープ保持、rollback patch 保管はいずれも確認できる。F-01 の actionlint 診断 FAIL は本レビューでは解消も N-A 化もしない。

---

## 残 Outstanding Gates

| Gate | 状態 | 解除条件 |
|---|---|---|
| **G-1: 実 GitHub ネイティブ構文受入** | ❌ 未確認 | PR を実 GitHub に push し、workflow parse エラーなし・全 18 QA CI 通過 |
| **G-2: actionlint `queue` 診断解消または明示ポリシー** | ❌ FAIL 残存 | actionlint 更新で対応、またはプロジェクト明示 policy で既知除外として記録（抑制・無視ではなく文書化） |
| **G-3: CEO 本番排他設定変更承認** | ❌ 未承認 | 新 production scheduling 設定として別途 CEO 承認取得 |

G-1 が失敗（GitHub が `queue` キーを拒否）した場合、このプロポーザルは不採用とし base `cf1b822` または修正案に戻すこと。G-3 は Local proposal であり既存の normal main merge delegation とは別の新設定として扱う（context 記載通り）。
