## Independent Fixed-Head Code/Docstring Review

**Target:** `d1290f8455bdbc5ae5ee9c42865b86eab3d9675b`
**Actual base:** `cf1b822ec985794ba0956112f27ca3a0518b8af1`
**Scope confirmed:** 4 files, 26 add, 3 del; legacy Badugi evaluator kicker 0–12 vs UI ranks 1–13; `rankHand.high +1`; betting cutoff `< 10`; synthetic Q-high fixture; independent probe 175 assertions PASS.

---

### Finding 1 — `badugiEquity.js` line 84: `rankHand.high` offset corrected ✓ FIXED

**Severity:** Medium (was a systematic threshold misalignment)

Before: `high: evaluation.kicker` exposed legacy index 0–12 directly to callers that compare against UI rank values 1–13.
After: `high: evaluation.kicker + 1` aligns the field with the UI convention.

Consumers `observeFinalBet` and `modeledBet` compare `opponent.high <= lead` / `opponent.high <= call` where `lead`/`call` are validated UI ranks (0–13). The `+1` makes T-high `high = 10` and J-high `high = 11`, so threshold `lead = 10` correctly includes T-high and excludes J-high.

**Score ordering unaffected:** The `score` field (line 83) uses `evaluation.ranks` — raw legacy indices — not `high`. Equity/ranking comparisons are unchanged. ✓

New test `badugiRange.test.js` lines 39–49 directly exercises both sides of the boundary:
- `value('10', 10, 0).terminal.leadWeight === 1` ✓
- `value('J', 10, 0).terminal.leadWeight === 0` ✓
- EV assertions at `call = 10` for T-high (30) and J-high (20) ✓

Independent probe confirmed across ranks 8–K, limits 0–13: 150 boundary assertions, all correct.

---

### Finding 2 — `badugiFinalDraw.js` line 133: T-high cutoff corrected ✓ FIXED

**Severity:** Medium (was an incorrect model: J-high opponent was treated as betting)

Before: `opponent.kicker <= 10` — included J-high (kicker = 10) in the betting range.
After: `opponent.kicker < 10` — includes only kicker 0–9 (A-high through T-high), excluding J-high (kicker = 10).

The added comment "Legacy ranks are Ace=0: T-high is index 9, J-high is index 10" is accurate and directly documents the non-obvious mapping. ✓

New regression test verifies `pat.ev` is `1.5` to 10 decimal places on the T-high hand `["AS","3H","5D","10C"]` with `opponentDraw: 0`. Independent probe confirms `|ev − 1.5| < 1e-10`. ✓

---

### Finding 3 — `badugiFinalDraw.test.js` lines 25–31: Fixture change reduces semantic coverage

**Severity:** Low (test quality; not a correctness blocker)

The test "finds a close choice and reports a loss from the best modeled action" was changed from `finalDrawQuestions("practice").at(-1)` (T-high hand, `range: "low"`, `opponentDraw: 0`) to a synthetic Q-high hand (`["AS","3H","QD","4C"]`, `pot: 2`, `range: "low"`, `opponentDraw: 0`).

**What the test actually asserts:**
- `actions.length === 5` — structurally guaranteed for any valid 4-card input
- `actions[0].loss === 0` — definitionally true; best action always has zero loss
- `actions[1].loss > 0` — requires strict ordering between the two best actions

The original fixture was selected as a genuinely close decision. With Q-high and a low opponent range, the dominant action (draw the Q) likely wins by a large margin — the gap is not expected to be small. The test name "close choice" no longer matches the fixture's probable characteristics; the name now misleads about what is being exercised.

**Mitigation present:** The T-high boundary is now covered by the new dedicated regression test with exact EV arithmetic. The "close choice" test's functional role in guarding the cutoff change is replaced by a stronger, purpose-built assertion. The old fixture was also the T-high boundary hand, which would have been directly affected by the `< 10` fix; changing it avoids coupling the two concerns. This is a defensible trade-off, but the test name should be updated to reflect what is now being tested.

**The assertion is not falsified** — `actions[1].loss > 0` will hold for Q-high — but the test is weaker in semantic relevance than its name states.

---

### Finding 4 — Lint warnings (pre-existing)

**Severity:** Informational

Root QA log records 3 lint warnings, 0 errors (exit 0). None are introduced by this diff based on the changed lines. No action required from this change.

---

### Blocking Counts

| Category | Blocking | Non-blocking |
|---|---|---|
| Code | 0 | 0 |
| Documentation / test naming | 0 | 1 (Finding 3) |
| Total | **0** | **1** |

---

### Independent Probe Result

```json
{
  "result": "PASS",
  "assertions": 175,
  "scope": "deterministic hypothetical rank-unit fixtures only; no strategy qualification, model, research or heldout evaluation"
}
```

Rank-to-kicker mapping (`evaluateBadugi(hand).kicker === rank − 1`) confirmed for ranks 8–K. Lead/call threshold boundary at every integer 0–13 confirmed. T-high `pat.ev = 1.5` confirmed.

---

### Mandatory Gates Not Yet Complete

Remote 18 QA and post-merge public checks are declared mandatory and have not been run. This review does not substitute for them.
