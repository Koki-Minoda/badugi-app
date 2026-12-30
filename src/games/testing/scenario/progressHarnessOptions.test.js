import { createHash } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createProgressHarness, runProgressScenario, snapshotOf } from "./runProgressScenario.js";

const observed = vi.hoisted(() => ({ samples: [] }));

vi.mock("../progress/gameProgressInvariants.js", async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    assertGameProgressInvariants(snapshot, context) {
      // Keep the real invariant gate; observe its actual input, never fake success.
      const result = actual.assertGameProgressInvariants(snapshot, context);
      observed.samples.push({
        seats: snapshot.players.length,
        deal: dealFingerprint(snapshot),
      });
      return result;
    },
  };
});

function dealFingerprint(snapshot) {
  const dealt = {
    board: snapshot.boardCards,
    holes: snapshot.players.map((player) => player.holeCards ?? player.hand ?? []),
  };
  return createHash("sha256").update(JSON.stringify(dealt)).digest("hex");
}

const CORE_VARIANTS = ["B01", "B05", "B09", "ST1", "ST2", "ST3", "D01", "D02", "D03", "S01"];
const SEED = "two-seats"; // Existing public unit fixture, not a research/holdout seed.
const CASES = CORE_VARIANTS.flatMap((variant) => [2, 3, 4, 5, 6].map((seats) => [variant, seats]));

beforeEach(() => {
  observed.samples.length = 0;
});

describe("progress harness options reach actual controller snapshots", () => {
  it.each(CASES)("%s uses %i requested seats through both hands", (variantId, seatCount) => {
    const direct = snapshotOf(createProgressHarness(variantId, { seed: SEED, seatCount }));
    expect(direct.players.length).toBe(seatCount);
    const firstDeal = dealFingerprint(direct);

    const result = runProgressScenario({
      variantId,
      seed: SEED,
      handCount: 2,
      maxSteps: 320,
      harnessOptions: { seatCount, seed: "different-seed" },
    });

    // A passing label alone cannot prove options were used by the real run.
    expect(observed.samples.length).toBeGreaterThan(0);
    expect(new Set(observed.samples.map((sample) => sample.seats))).toEqual(new Set([seatCount]));
    // The explicit run seed remains authoritative over harnessOptions.seed.
    expect(observed.samples[0].deal).toBe(firstDeal);
    expect(result.status).toBe("passed");
    expect(result.handsCompleted).toBe(2);
    expect(result.strictSettlements).toHaveLength(2);
    expect(result.strictSettlements.every((entry) => entry.status === "ENFORCED" && entry.ok)).toBe(true);
  });

  it.each(CORE_VARIANTS)("%s keeps the existing six-seat default and seeded deal", (variantId) => {
    const implicit = snapshotOf(createProgressHarness(variantId, { seed: SEED }));
    const explicit = snapshotOf(createProgressHarness(variantId, { seed: SEED, seatCount: 6 }));
    expect(implicit.players.length).toBe(6);
    expect(dealFingerprint(implicit)).toBe(dealFingerprint(explicit));
  });
});
