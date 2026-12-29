## Independent Fixed-Head Code/Docstring Review

**Target:** `24f512877d8365de01f559d955edf7defed9dc52` vs base `cf1b822ec985794ba0956112f27ca3a0518b8af1`
**Files in scope:** 4 (matches declared exactly-4 constraint)
**Review date:** 2026-12-29

---

### Scope

Legacy Badugi evaluator kicker encoding (0-based: A=0…T=9, J=10…K=12) vs UI rank scale (1-based: A=1…T=10, J=11…K=13). Changes: (1) `kicker <= 10` → `kicker < 10` in `badugiFinalDraw.js`; (2) `high: evaluation.kicker + 1` in `badugiEquity.js`; (3) five-comparator sort network replacing `spread/sort` in `rankHand`; (4) test fixture updates in both test files. No model/research/inference/PRNG/trial/score/timeout/deal/early-exit changes. Prior D129 retained.

---

### Findings

| ID | File | Lines | Severity | Finding |
|----|------|-------|----------|---------|
| F1 | `badugiFinalDraw.js` | 126–127 | **INFO** | `kicker < 10` is correct. T-high has legacy kicker=9; `< 10` includes it. J-high has legacy kicker=10; `< 10` correctly excludes it. Prior `<= 10` erroneously admitted J-high. Added comment accurately documents the encoding. No issue. |
| F2 | `badugiEquity.js` | 92 | **INFO** | `high: evaluation.kicker + 1` correctly bridges 0-based kicker to 1-based UI rank scale. All consumers (`observeFinalBet`, `modeledBet`) compare `opponent.high <= settings.lead/call` where settings use UI ranks 0–13. After the fix, T-high maps to `high=10`, J-high to `high=11`; `lead=10` now correctly resolves `10 <= 10 = true` (T-high bets) and `11 <= 10 = false` (J-high does not bet). No issue. |
| F3 | `badugiEquity.js` | 73–83 | **INFO** | Five-comparator network `(a,b)(c,d)(a,c)(b,d)(b,c)` is the standard optimal sorting network for 4 elements. Correctness: steps 1–2 sort pairs; step 3 establishes global min; step 4 establishes global max; step 5 orders the middle pair. Final state `a ≤ b ≤ c ≤ d` is guaranteed. Canonical key `((a·52+b)·52+c)·52+d` with sorted distinct indices 0–51 satisfies key < 52⁴ < 2⁵³ (safe integer). `evaluateIds(cards)` correctly continues to receive the original `cards` array, not the sorted locals, since `evaluateBadugi` is permutation-invariant—this is design intent, confirmed by the 270 725 × 24 permutation evidence. No issue. |
| F4 | `badugiFinalDraw.test.js` | 7–15 | **INFO** | New T-high cutoff regression test. `toBeCloseTo(1.5, 10)` applies a tolerance of 5×10⁻¹¹; this is deterministic arithmetic (pat EV with `opponentDraw: 0`, finite enumeration over blocked deck), so the tight tolerance is achievable. Correctly targets the declared hypothetical model, not strategy qualification. No issue. |
| F5 | `badugiFinalDraw.test.js` | 23–27 | **LOW** | Close-choice fixture changed from `finalDrawQuestions("practice").at(-1)` (T-high hand, `range:"low"`) to synthetic `["AS","3H","QD","4C"], pot:2, range:"low"`. The old fixture produced a close choice under `kicker <= 10`; under `kicker < 10` its EV profile may no longer satisfy `loss[1] < CLOSE_EV`, which is the correct motivation for replacement. The structural assertions—5 actions, `loss[0] === 0`, `loss[1] > 0`, `loss[1] < CLOSE_EV`, loss-consistency formula—are all preserved. The test does **not** merely weaken the assertion: the close-choice threshold bound is retained, not removed or relaxed. Minor residual: the practice-data model properties for `practice.at(-1)` under the new model are no longer exercised by this test; those properties remain covered by the separate `"changes the preferred action"` and `"keeps holdout hands separate"` tests. Not blocking. |
| F6 | `badugiRange.test.js` | 38–65 | **INFO** | Two new tests. (a) 576-permutation regression (24×24): iterates all orderings of two fixed 4-card hands and asserts `ev` and `terminal` are strictly equal—directly validates the sort-network invariance claim. (b) T-high/J-high boundary: `value('10', 10, 0).terminal.leadWeight === 1`, `value('J', 10, 0).terminal.leadWeight === 0`, `value('10', 0, 10).ev === 30`, `value('J', 0, 10).ev === 20`—these follow directly from the `high` offset fix and are arithmetic consequences, not over-fitting. No issue. |
| F7 | (process gate) | — | **HIGH** | Prior D129 CI run 52416045196 has one 3-draw 5000 ms timeout that remains **FAIL**. This failure is explicitly not waived as a flake. This PR does not resolve it (D129 retained). Mandatory blocker; merge should not proceed until this is resolved or formally disposition-documented by the CI gate owner. |
| F8 | (process gate) | — | **HIGH** | Remote18QA and post-merge public checks are declared mandatory and confirmed **not yet done**. These are not delegated under HumanCEO's normal-merge/autoprod scope. Mandatory gates; merge cannot be treated as complete until both pass. |
| F9 | (lint) | — | **LOW** | QA log reports 3 lint warnings, 0 errors, exit 0. These appear pre-existing (not introduced by this diff's 4 files). Non-blocking but should be tracked. |

---

### Counts

| Category | Count |
|----------|-------|
| **Code-blocking findings** | **0** |
| **Docstring-blocking findings** | **0** |
| **Outstanding mandatory process gates** | **2** (F7: D129 CI FAIL; F8: Remote18QA + post-merge checks) |
| Non-blocking code/test observations | 1 (F5) |
| Informational confirmations | 5 (F1–F4, F6) |
| Pre-existing lint warnings | 1 (F9) |

---

### Summary

All four code changes are internally consistent: the `kicker < 10` and `kicker + 1` changes form a matched pair that corrects the off-by-one between the 0-based legacy evaluator and the 1-based UI rank scale throughout the final-bet path. The sort network is a correct drop-in replacement, with permutation invariance independently verified across all 6 497 400 input orderings. Test assertions are preserved or strengthened, not weakened. No code or documentation finding blocks merge. Two mandatory process gates (D129 CI pre-existing failure not waived; Remote18QA and post-merge checks not yet completed) remain open and must be cleared before merge.
