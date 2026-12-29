import { describe, expect, it } from "vitest";
import { buildTrainingIndex, estimateEvForAction } from "../evEstimator.js";
import { extractDecisionContext } from "../featureExtract.js";

function hand(overrides = {}) {
  return {
    handId: "synthetic-observed-outcome",
    variantId: "nlh",
    buttonSeat: 0,
    seats: [
      { seat: 0, isHero: true, initialStack: 100, finalStack: 90, initialHand: ["AS", "2H"] },
      { seat: 1, initialStack: 100, finalStack: 110, initialHand: ["KS", "QH"] },
    ],
    events: [
      { type: "HAND_START", timestamp: 1 },
      { type: "BET_ACTION", timestamp: 2, seat: 0, action: "call", amount: 10, pot: 50, toCall: 10, betRound: 0, drawRound: 0 },
      { type: "HAND_END", timestamp: 3, totalPot: 50 },
    ],
    ...overrides,
  };
}

function estimate(record, index = 1, buffer = [record], query = record) {
  const context = extractDecisionContext(query, index);
  const trainingIndex = buildTrainingIndex(buffer);
  return { trainingIndex, result: estimateEvForAction({ trainingIndex, signature: context.signature, actionKey: context.actionKey }) };
}

describe("Replay estimates require observed stack endpoints", () => {
  it.each([
    ["canonical numbers", { initialStack: 100, finalStack: 90 }, -10],
    ["observed end zero", { initialStack: 100, finalStack: 0 }, -100],
    ["observed start zero", { initialStack: 0, finalStack: 10 }, 10],
    ["both observed zero", { initialStack: 0, finalStack: 0 }, 0],
    ["zero aliases override canonical backups", { startStack: 0, initialStack: 100, endStack: 0, finalStack: 90 }, 0],
    ["finite signed inputs retain existing arithmetic", { initialStack: -10, finalStack: 0 }, 10],
    ["numeric legacy strings", { initialStack: " 100 ", finalStack: "90" }, -10],
    ["start/end aliases", { startStack: 100, endStack: 80 }, -20],
    ["finite fractions", { initialStack: 100.5, finalStack: 101.25 }, 0.75],
    ["null aliases with known canonical endpoints", { startStack: null, endStack: null, initialStack: 100, finalStack: 90 }, -10],
    ["explicit pair ignores a generic snapshot", { initialStack: 100, finalStack: 90, stack: 777 }, -10],
  ])("keeps %s", (_, endpoints, expected) => {
    const record = hand();
    record.seats[0] = { seat: 0, isHero: true, initialHand: ["AS", "2H"], ...endpoints };
    expect(estimate(record).result).toMatchObject({ ev: expected, n: 1, closestHands: [record.handId] });
  });

  const unknowns = [
    ["missing", undefined], ["null", null], ["empty", ""], ["blank", " \t "],
    ["false", false], ["true", true], ["empty array", []], ["numeric array", [90]],
    ["object", {}], ["numeric object", { valueOf: () => 90 }],
    ["BigInt", 90n], ["Symbol", Symbol("unobserved-stack")],
    ["throwing object conversion", { valueOf: () => { throw new Error("Do not coerce an object into an observed stack"); } }],
    ["unknown text", "not-recorded"], ["NaN text", "NaN"], ["Infinity text", "Infinity"],
    ["NaN", Number.NaN], ["Infinity", Number.POSITIVE_INFINITY], ["negative Infinity", Number.NEGATIVE_INFINITY],
  ];
  const incomplete = ["initialStack", "finalStack"].flatMap(field => unknowns.map(([label, value]) => {
    const wholeHand = field === "initialStack" && ["Symbol", "throwing object conversion"].includes(label);
    return [field, wholeHand ? `${label} for all seats (independent valid query)` : label, value, wholeHand];
  }));
  it.each(incomplete)("withholds a %s that is %s", (field, _, value, wholeHand) => {
    const record = hand();
    record.seats[0][field] = value;
    // With no observed outcomes, the real builder must stop before extracting
    // features. Mixed known/unsupported feature inputs remain a separate scope.
    if (wholeHand) record.seats.forEach(seat => { seat[field] = value; });
    const { trainingIndex, result } = estimate(record, 1, [record], wholeHand ? hand() : record);
    expect(trainingIndex.metadata.sampleCount).toBe(0);
    expect(result).toMatchObject({ ev: null, n: 0, closestHands: [] });
  });

  it.each([
    ["one unqualified snapshot", { stack: 100 }],
    ["start plus unqualified snapshot", { initialStack: 100, stack: 90 }],
    ["end plus unqualified snapshot", { finalStack: 90, stack: 100 }],
    ["no endpoints", {}],
  ])("does not infer a delta from %s", (_, endpoints) => {
    const record = hand();
    record.seats[0] = { seat: 0, isHero: true, initialHand: ["AS", "2H"], ...endpoints };
    expect(estimate(record).result).toMatchObject({ ev: null, n: 0, closestHands: [] });
  });

  it("keeps the existing explicit legacyRecord seat source", () => {
    const record = hand();
    record.legacyRecord = { seats: [{ seat: 0, startStack: 100, endStack: 75 }] };
    expect(estimate(record).result).toMatchObject({ ev: -25, n: 1 });
  });

  it("does not replace an invalid explicit endpoint with a generic snapshot", () => {
    const record = hand();
    record.seats[0] = { ...record.seats[0], startStack: "", stack: 100 };
    expect(estimate(record).result).toMatchObject({ ev: null, n: 0 });
  });

  it("keeps a known other-seat sample without inventing the unknown Hero outcome", () => {
    const record = hand();
    delete record.seats[0].finalStack;
    record.events.splice(2, 0, { ...record.events[1], timestamp: 2.5, seat: 1, pot: 70 });
    expect(estimate(record, 1).result).toMatchObject({ ev: null, n: 0 });
    expect(estimate(record, 2).result).toMatchObject({ ev: 10, n: 1 });
  });

  it("retains the existing mean and confidence calculation for observed outcomes", () => {
    const first = hand({ handId: "first-observed" });
    const second = hand({ handId: "second-observed" });
    second.seats[0].finalStack = 110;
    const { result } = estimate(first, 1, [first, second]);
    expect(result).toMatchObject({ ev: 0, n: 2, confidence: "low", closestHands: [first.handId, second.handId] });
    expect(result.ci95).toBeCloseTo(19.6);
  });
});
