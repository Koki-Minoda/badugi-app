## レビュー対象

**対象SHA**: `c598f93c8cc03b4907da75d8b4cff4f44414ebfe`
**doc blob**: `2a6262149786ac3006e193b690d1c7e5e342a963`（e939と同一）
**本レビューはtest/CI未実行・merge/release承認なし**

---

## DOC Findings

### F-D01 ｜ doc line 38–42：再現テスト無証拠主張（過剰PASS）
**行**: 38–42
**内容**: "Old parse5 reproduced `RangeError`…" / "Old selector-parser…exceeded 10-second…terminated." — 旧動作の再現を既成事実として記述。
**照合**: preambleが明示「旧parse5 crash/selector10sec timeout は当時Developer tool出力で報告、別rawlog保存なく今回再実行していない。未保存をraw保存済みとしない。」c598に対応するraw logは提供証拠に存在しない。
**分類**: Doc過剰PASS（証拠欠落）
**最小解除条件**: c598 SHAに対するparser-security exitCode 0（提供済み）をもって間接支持とし、旧動作の"再現"記述を「reported at e939; c598 regression test passes (exitCode 0)」相当に限定修正すること。

---

### F-D02 ｜ doc line 45：Node 24.18.0 PASSのc598証拠欠落
**行**: 45（"The new cases also pass on Node 24.18.0."）
**内容**: c598上でNode 24 PASSと読める記述。
**照合**: 提供c598 local precheckにNode 24ステップなし。Runtime probeはv22.24.0のみ。preamble「Node24新3testsは当時Developer tool出力で報告、今回再実行していない」と明記。
**分類**: Doc過剰PASS（c598証拠欠落）
**最小解除条件**: c598 SHAに対するNode 24ローカルまたはCI実行ログを追加するか、記述をe939時点の観察として明示限定。

---

### F-D03 ｜ doc line 46：c598 tier1テスト数の未確認
**行**: 46（"3016 passed / 1 existing skipped"）
**内容**: c598 tier1が3016 passと記載。
**照合**: 保存ログ`mgx679-tier1.log`の3016/396はe939 SHAのもの。c598 tier1は`exitCode 0`のみ確認可能。preamble「c598の3018/396等の検証値は別SHA実績」と明示。正確な数値はc598証拠から確定不可。
**分類**: Docスコープ曖昧（証拠欠落）
**最小解除条件**: c598 tier1実行のtest count出力ログを添付。

---

### F-D04 ｜ doc line 48–52：CSS SHA256ハッシュ値の独立確認不可
**行**: 48–52
**内容**: 特定SHA256値2件を記載。
**照合**: `diff-check exitCode 0`はbyte-identity（対baseline）を支持する。ただし記載hexの独立検証logは提供証拠に存在しない（preamble「当時Developer tool出力で報告、別rawlog保存なし」）。
**分類**: Doc証拠欠落（軽度：byte-identity自体はdiff-check支持済み）
**最小解除条件**: diff-check exitCode 0を主根拠として維持しつつ、SHA256値はビルド成果物ログ添付または"reported value"として明示。

---

### F-D05 ｜ doc line 31/33–34：一致確認済み（指摘なし）
- 本番audit 54/0 → ローカル監査「54 locked production packages: 0 advisories」✓
- フルlock 402/0 → ローカル監査「402 locked packages: 0 advisories」✓
- entities `>=20.19.0`、cssesc削除 → lockレコード一致✓

---

## F03説明訂正（前回同プロバイダレビューの上書きなし）

### 訂正対象
前回レビューF03説明：「**bet と pots は同時に正にならない**」「**相互排他性をsourceで確認**」

### sourceとの照合結果：**この説明は誤り**

| 箇所 | 内容 |
|---|---|
| `drawObservationSchema.js:131–139` | `sumPot` = `collected`（`state.pots`合算）+ `streetBets`（`players[].bet`合算）→ **両者を加算** |
| `DeuceToSevenTripleDrawController.js:237` | `getSnapshotPot` = `sumPots(pots) + sumStreetBets(players)` → **同様に加算** |
| `DeuceToSevenTripleDrawEngine.js:100–120` | `settleCurrentBets`はラウンド移行時にbetを0にしてpotsへ移す。**ただしBET street中は既存pots（前ラウンド収集分）が正のままplayersがbetを持てる** |

**Oracle確認**：D01 "postdraw bet on collected pot"（street=BET, drawRound=1, expected=14, observed=14）は、drawRound 0収集済みpots（12）＋drawRound 1の新規bet（2）が**同時に正**である状態を直接証明する。

### 訂正文
> 前回F03の「betとpotsは相互排他」説明は誤り。sourceは両者を共存させ加算する設計であり、drawRound 1以降のBET streetでpotsとplayerのbetは同時に正となり得る。Oracle D01がこれを実証する。

### 結論への影響
- F03の**ロジック自体の正確性（expected=observedが全変種で一致）は依然として保持される**。設計は正しい。
- ただし「相互排他によりdouble-countingが生じない」という前回の**根拠説明は無効**。正しい根拠は「`settleCurrentBets`がbet→pots移行時にbet=0にリセットし、`sumPot`/`getSnapshotPot`は収集分＋未収集分を明示的に合算する設計であるため二重計上が生じない」。
- 前回F03のGate判定が「相互排他」前提のPASSであった場合は理由部を本訂正で差し替えること。結論（実装正確性）は変更不要だが、根拠記録は更新要。

---

## 残Gate・ブロッキング集計

| 種別 | 件数 |
|---|---|
| **コードブロッキング** | **0** |
| **Docブロッキング（過剰PASS/証拠欠落）** | **2**（F-D01、F-D02） |
| **Doc曖昧（証拠欠落）** | **2**（F-D03、F-D04） |
| **F03説明訂正（前回レビュー）** | **1**（根拠差し替え要、結論維持） |

**残必須Gate**（doc line 60–67記載、変更なし）：Independent QM review、same-head remote CI（backend security含む完全実施）、Human CEO merge/release承認。本レビューはいずれも代替しない。
