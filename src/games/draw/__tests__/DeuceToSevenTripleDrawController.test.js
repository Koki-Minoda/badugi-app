import { describe, expect, it } from "vitest";
import { AceToFiveTripleDrawController } from "../AceToFiveTripleDrawController.js";
import { AceToFiveTripleDrawEngine } from "../AceToFiveTripleDrawEngine.js";
import { DeuceToSevenTripleDrawController } from "../DeuceToSevenTripleDrawController.js";
import { DeuceToSevenTripleDrawEngine } from "../DeuceToSevenTripleDrawEngine.js";

class FakeDeckManager {
  constructor(cards = []) {
    this.cards = [...cards];
    this.discardPile = [];
  }

  reset() {}

  draw(count = 1) {
    return this.cards.splice(0, count);
  }

  discard(cards = []) {
    this.discardPile.push(...cards);
  }
}

function buildController(cards = []) {
  return new DeuceToSevenTripleDrawController({
    engine: new DeuceToSevenTripleDrawEngine({
      deckManager: new FakeDeckManager(cards),
    }),
    tableConfig: {
      seatConfig: ["HUMAN", "CPU"],
      startingStack: 500,
      dealerIndex: 0,
      structure: { sb: 10, bb: 20 },
    },
  });
}

describe("DeuceToSevenTripleDrawController", () => {
  it("preserves the cash bust hand index through draw-controller hydration", () => {
    const controller = buildController([
      "2S", "3S", "4S", "5S", "7S", "2H", "3H", "4H", "5H", "8H",
    ]);
    const state = controller.createNewHandState(controller.createInitialState(), {
      currentPlayers: [
        { playerId: "hero", stack: 500 },
        { playerId: "cpu-1", stack: 0, seatOut: true, isBusted: true, bustHandIndex: 7 },
      ],
      structure: { sb: 0, bb: 0, ante: 0 },
    });
    expect(controller.getUiSnapshot(state).players[1]).toMatchObject({
      seatOut: true, stack: 0, bustHandIndex: 7,
    });
  });

  it.each([
    ["seat-out", { stack: 0, seatOut: true, isBusted: true }],
    ["zero-stack", { stack: 0, seatOut: false, isBusted: false }],
  ])("does not deal or consume cards for a %s CPU", (_label, inactiveCpu) => {
    const nextCards = ["2H", "3H", "4H", "5H", "8H"];
    const controller = buildController(["2S", "3S", "4S", "5S", "7S", ...nextCards]);
    const state = controller.createNewHandState(controller.createInitialState(), {
      currentPlayers: [{ playerId: "hero", stack: 500 }, { playerId: "cpu-1", ...inactiveCpu }],
      structure: { sb: 0, bb: 0, ante: 0 },
    });

    expect(state.engineState.players[0].hand).toEqual(["2S", "3S", "4S", "5S", "7S"]);
    expect(state.engineState.players[1].hand).toEqual([]);
    expect(controller.engine.getDeckManager().cards).toEqual(nextCards);
  });

  it("keeps tournament identity when players move seats between hands", () => {
    const controller = buildController([
      "2S", "3S", "4S", "5S", "7S", "2H", "3H", "4H", "5H", "8H",
      "2C", "3C", "4C", "5C", "9C", "2D", "3D", "4D", "5D", "9D",
    ]);
    const initial = controller.createInitialState();
    const currentPlayers = [
      {playerId: "seat-0", stack: 650, tournamentPlayerId: "hero-player", tournamentSeatIndex: 3},
      {playerId: "seat-1", stack: 350, tournamentPlayerId: "cpu-9", tournamentSeatIndex: 5},
    ];
    const first = controller.createNewHandState(initial, {currentPlayers, structure: {sb: 0, bb: 0, ante: 0}});
    expect(controller.getUiSnapshot(first).players).toEqual(expect.arrayContaining([
      expect.objectContaining({tournamentPlayerId: "hero-player", tournamentSeatIndex: 3, stack: 650}),
      expect.objectContaining({tournamentPlayerId: "cpu-9", tournamentSeatIndex: 5, stack: 350}),
    ]));
    const next = controller.createNewHandState(first, {currentPlayers: [
      {...currentPlayers[0], tournamentSeatIndex: 0},
      {...currentPlayers[1], tournamentPlayerId: "cpu-12", tournamentSeatIndex: 1},
    ], structure: {sb: 0, bb: 0, ante: 0}});
    expect(controller.getUiSnapshot(next).players[1]).toMatchObject({tournamentPlayerId: "cpu-12", tournamentSeatIndex: 1});
  });

  it.each([1, 2, 3])("preserves draw round %i in partial legacy CPU bet updates", (round) => {
    const controller = buildController();
    controller.syncFromExternalState({
      snapshot: { handId: "round-sync", phase: "BET", drawRound: round, players: [] },
    });
    const updated = controller.syncFromExternalState({
      snapshot: { phase: "BET", players: [], metadata: { currentBet: 20 } },
    });
    expect(updated.engineState.handId).toBe("round-sync");
    expect(controller.getUiSnapshot(updated).drawRound).toBe(round);
    const nextHand = controller.syncFromExternalState({
      snapshot: { handId: "next-hand", phase: "BET", drawRound: 0, players: [] },
    });
    expect(controller.getUiSnapshot(nextHand).drawRound).toBe(0);
  });

  it("does not inherit a prior hand's round when a new hand omits it", () => {
    const controller = buildController();
    controller.syncFromExternalState({
      snapshot: { handId: "old", phase: "BET", drawRound: 3, players: [] },
    });
    const next = controller.syncFromExternalState({
      snapshot: { handId: "new", phase: "BET", players: [] },
    });
    expect(controller.getUiSnapshot(next).drawRound).toBe(0);
  });

  it("starts a D01 hand and returns a UI-compatible snapshot", () => {
    const controller = buildController([
      "2S", "3S", "4S", "5S", "7S",
      "2H", "3H", "4H", "5H", "8H",
    ]);
    const initial = controller.createInitialState();
    const state = controller.createNewHandState(initial);
    const snapshot = controller.getUiSnapshot(state);

    expect(snapshot.gameId).toBe("deuce_to_seven_triple_draw");
    expect(snapshot.variantId).toBe("D01");
    expect(snapshot.phase).toBe("BET");
    expect(snapshot.drawRound).toBe(0);
    expect(snapshot.players).toHaveLength(2);
    expect(snapshot.players.every(player => player.lastDrawCount === null)).toBe(true);
    expect(snapshot.players[0].hand).toHaveLength(5);
    expect(snapshot.players[0].cards).toEqual(snapshot.players[0].hand);
    expect(snapshot.players[0].selected).toEqual([]);
    expect(snapshot.maxDiscardCount).toBe(5);
    expect(snapshot.handCardCount).toBe(5);
    expect(snapshot.turn).toBe(0);
    expect(snapshot.currentBet).toBe(20);
  });

  it("preserves current ring-game stacks when starting the next hand", () => {
    const controller = buildController([
      "2S", "3S", "4S", "5S", "7S",
      "2H", "3H", "4H", "5H", "8H",
      "2C", "3C", "4C", "5C", "9C",
      "2D", "3D", "4D", "5D", "9D",
    ]);
    const initial = controller.createInitialState();
    const state = controller.createNewHandState(initial, {
      currentPlayers: [
        { playerId: "hero", name: "Hero", stack: 650, avatar: "/characters/01.png" },
        { playerId: "villain", name: "Villain", stack: 350, avatar: "/characters/02.png" },
      ],
      structure: { sb: 0, bb: 0, ante: 0 },
    });
    const snapshot = controller.getUiSnapshot(state);

    expect(snapshot.players[0]).toMatchObject({
      playerId: "hero",
      name: "Hero",
      stack: 650,
      avatar: "/characters/01.png",
    });
    expect(snapshot.players[1]).toMatchObject({
      playerId: "villain",
      name: "Villain",
      stack: 350,
      avatar: "/characters/02.png",
    });
  });

  it("exposes legal BET actions for the acting seat", () => {
    const controller = buildController([
      "2S", "3S", "4S", "5S", "7S",
      "2H", "3H", "4H", "5H", "8H",
    ]);
    const state = controller.createNewHandState(controller.createInitialState());

    expect(controller.getLegalActions(state, 1)).toEqual([]);
    expect(controller.getLegalActions(state, 0).map((action) => action.type)).toEqual([
      "FOLD",
      "CALL",
      "RAISE",
    ]);
  });

  it("does not expose BET or RAISE when every opponent is all-in", () => {
    const controller = buildController([
      "2S", "3S", "4S", "5S", "7S",
      "2H", "3H", "4H", "5H", "8H",
    ]);
    const state = controller.createNewHandState(controller.createInitialState());
    state.engineState.street = "BET";
    state.engineState.actingPlayerIndex = 0;
    state.engineState.metadata.currentBet = 20;
    state.engineState.players[0] = {
      ...state.engineState.players[0],
      bet: 20,
      stack: 480,
      allIn: false,
    };
    state.engineState.players[1] = {
      ...state.engineState.players[1],
      bet: 20,
      stack: 0,
      allIn: true,
      folded: false,
      sittingOut: false,
      seatOut: false,
    };

    expect(controller.getLegalActions(state, 0).map((action) => action.type)).toEqual([
      "FOLD",
      "CHECK",
    ]);
  });

  it("exposes only FOLD and CALL when last remaining opponent goes all-in mid-round", () => {
    const controller = buildController([
      "2S", "3S", "4S", "5S", "7S",
      "2H", "3H", "4H", "5H", "8H",
    ]);
    const state = controller.createNewHandState(controller.createInitialState());
    state.engineState.street = "BET";
    state.engineState.drawRoundIndex = 1;
    state.engineState.actingPlayerIndex = 0;
    state.engineState.metadata.currentBet = 20;
    state.engineState.metadata.raiseCountThisRound = 0;
    state.engineState.players[0] = {
      ...state.engineState.players[0],
      bet: 0,
      stack: 480,
      allIn: false,
      hasActedThisRound: false,
    };
    state.engineState.players[1] = {
      ...state.engineState.players[1],
      bet: 20,
      stack: 0,
      allIn: true,
      folded: false,
      sittingOut: false,
      seatOut: false,
      hasActedThisRound: true,
    };

    expect(controller.getLegalActions(state, 0).map((action) => action.type)).toEqual([
      "FOLD",
      "CALL",
    ]);
  });

  it("keeps RAISE available when one active opponent can still respond", () => {
    const controller = buildController([
      "2S", "3S", "4S", "5S", "7S",
      "2H", "3H", "4H", "5H", "8H",
    ]);
    const state = controller.createNewHandState(controller.createInitialState());
    state.engineState.street = "BET";
    state.engineState.actingPlayerIndex = 0;
    state.engineState.metadata.currentBet = 20;
    state.engineState.players[0] = {
      ...state.engineState.players[0],
      bet: 20,
      stack: 480,
      allIn: false,
    };
    state.engineState.players[1] = {
      ...state.engineState.players[1],
      bet: 20,
      stack: 480,
      allIn: false,
      folded: false,
      sittingOut: false,
      seatOut: false,
    };

    expect(controller.getLegalActions(state, 0).map((action) => action.type)).toContain("RAISE");
  });

  it("auto-completes a post-draw BET round when all opponents are all-in", () => {
    const controller = buildController([
      "2S", "3S", "4S", "5S", "7S",
      "2H", "3H", "4H", "5H", "8H",
    ]);
    const state = controller.createNewHandState(controller.createInitialState());
    state.engineState.street = "DRAW";
    state.engineState.drawRoundIndex = 1;
    state.engineState.actingPlayerIndex = null;
    state.engineState.players[0] = {
      ...state.engineState.players[0],
      stack: 480,
      bet: 0,
      allIn: false,
      folded: false,
      sittingOut: false,
      seatOut: false,
    };
    state.engineState.players[1] = {
      ...state.engineState.players[1],
      stack: 0,
      bet: 0,
      allIn: true,
      folded: false,
      sittingOut: false,
      seatOut: false,
    };

    const next = controller.engine.transitionToBet(state.engineState);

    expect(next.street).toBe("DRAW");
    expect(next.drawRoundIndex).toBe(2);
  });

  it("returns the exact all-in call snapshot before terminal showdown clears a busted seat", () => {
    const controller = buildController([
      "2S", "3S", "4S", "5S", "7S",
      "2H", "3H", "4H", "5H", "8H",
    ]);
    const state = controller.createNewHandState(controller.createInitialState());
    state.engineState.street = "BET";
    state.engineState.drawRoundIndex = 3;
    state.engineState.actingPlayerIndex = 1;
    state.engineState.pots = [{ amount: 200, eligiblePlayerIds: ["seat-0", "seat-1"] }];
    state.engineState.metadata.currentBet = 40;
    state.engineState.players[0] = {
      ...state.engineState.players[0],
      playerId: "seat-0",
      hand: ["2S", "3H", "4C", "5D", "7S"],
      stack: 460,
      bet: 40,
      totalInvested: 140,
      allIn: false,
      folded: false,
      hasActedThisRound: true,
    };
    state.engineState.players[1] = {
      ...state.engineState.players[1],
      playerId: "seat-1",
      hand: ["2H", "3C", "4D", "5S", "8H"],
      stack: 20,
      bet: 0,
      totalInvested: 100,
      allIn: false,
      folded: false,
      sittingOut: false,
      seatOut: false,
      isBusted: false,
      hasActedThisRound: false,
    };

    const result = controller.applyAction(state, { seatIndex: 1, type: "CALL" });

    expect(result.actionSnapshot.players[1]).toMatchObject({
      stack: 0,
      betThisRound: 20,
      totalInvested: 120,
      folded: false,
      allIn: true,
      seatOut: false,
      hand: ["2H", "3C", "4D", "5S", "8H"],
      lastAction: "Call",
    });
    expect(result.state.snapshot.phase).toBe("SHOWDOWN");
    expect(result.state.snapshot.players[1]).toMatchObject({
      stack: 0,
      folded: true,
      seatOut: true,
      hand: [],
      lastAction: "OUT",
    });
  });

  it("syncs an external D01 opening snapshot so CPU betting can progress", () => {
    const controller = buildController([
      "2S", "3S", "4S", "5S", "7S",
      "2H", "3H", "4H", "5H", "8H",
      "2C", "3C", "4C", "5C", "9C",
      "2D", "3D", "4D", "5D", "9D",
      "6S", "7C", "8D", "9H", "TC",
      "6H", "7D", "8C", "9S", "TD",
    ]);
    const initial = controller.createInitialState();
    const synced = controller.syncFromExternalState({
      handIndex: 1,
      snapshot: {
        handId: "d01-hand-1",
        gameId: "deuce_to_seven_triple_draw",
        variantId: "deuce_to_seven_triple_draw",
        phase: "BET",
        street: "BET",
        drawRound: 0,
        drawRoundIndex: 0,
        dealerIdx: 0,
        turn: 3,
        nextTurn: 3,
        actingPlayerIndex: 3,
        currentBet: 20,
        sbSeat: 1,
        bbSeat: 2,
        players: initial.snapshot.players.length
          ? initial.snapshot.players
          : Array.from({ length: 6 }, (_, seat) => ({
              id: `seat-${seat}`,
              playerId: `seat-${seat}`,
              name: seat === 0 ? "You" : `CPU ${seat + 1}`,
              seatType: seat === 0 ? "HUMAN" : "CPU",
              isCPU: seat !== 0,
              stack: seat === 1 ? 490 : seat === 2 ? 480 : 500,
              betThisRound: seat === 1 ? 10 : seat === 2 ? 20 : 0,
              bet: seat === 1 ? 10 : seat === 2 ? 20 : 0,
              hand: ["2S", "3S", "4S", "5S", "7S"],
              folded: false,
              allIn: false,
              seatOut: false,
              hasActedThisRound: false,
              lastAction: seat === 1 ? "SB" : seat === 2 ? "BB" : "",
            })),
      },
    });

    const opening = controller.getUiSnapshot(synced);
    expect(opening.phase).toBe("BET");
    expect(opening.turn).toBe(3);
    expect(controller.getLegalActions(synced, 3).map((action) => action.type)).toEqual([
      "FOLD",
      "CALL",
      "RAISE",
    ]);

    const result = controller.applyAction(synced, {
      seatIndex: 3,
      type: "CALL",
      amount: 20,
    });
    const after = controller.getUiSnapshot(result.state);

    expect(result.events[0]?.type).toBe("actionApplied");
    expect(after.turn).toBe(4);
    expect(after.players[3].lastAction).toBe("Call");
    expect(after.players[3].betThisRound).toBe(20);
  });

  it("syncs an external DRAW actor and lets an all-in seat stand pat", () => {
    const controller = buildController([
      "2S", "3S", "4S", "5S", "7S",
      "2H", "3H", "4H", "5H", "8H",
      "9S", "TS", "JS", "QS", "KS",
    ]);
    const hand = controller.createNewHandState(controller.createInitialState());
    const opening = controller.getUiSnapshot(hand);
    const players = opening.players.map((player, seat) => ({
      ...player,
      stack: seat === 0 ? 0 : 480,
      bet: 0,
      betThisRound: 0,
      allIn: seat === 0,
      folded: false,
      seatOut: false,
      hasDrawn: false,
      hasActedThisRound: false,
    }));
    const synced = controller.syncFromExternalState({
      handIndex: 31,
      snapshot: {
        ...opening,
        handId: "local-h31-draw",
        phase: "DRAW",
        street: "DRAW",
        drawRound: 1,
        drawRoundIndex: 1,
        turn: 0,
        nextTurn: 0,
        actingPlayerIndex: 0,
        currentBet: 0,
        players,
      },
    });

    expect(controller.getUiSnapshot(synced)).toMatchObject({ phase: "DRAW", turn: 0 });
    expect(controller.getLegalActions(synced, 0).map((action) => action.type)).toEqual(["DRAW"]);

    const result = controller.applyAction(synced, {
      seatIndex: 0,
      payload: { type: "DRAW", discardIndexes: [] },
    });
    const after = controller.getUiSnapshot(result.state);

    expect(result.events.some((event) => event.type === "invalidAction")).toBe(false);
    expect(after.players[0]).toMatchObject({ allIn: true, hasDrawn: true });
    expect(after.turn).toBe(1);
  });

  it("exposes legal DRAW action only for the current draw actor", () => {
    const controller = buildController([
      "2S", "3S", "4S", "5S", "7S",
      "2H", "3H", "4H", "5H", "8H",
    ]);
    let state = controller.createNewHandState(controller.createInitialState());
    state = controller.applyAction(state, { seatIndex: 0, type: "CALL" }).state;
    state = controller.applyAction(state, { seatIndex: 1, type: "CHECK" }).state;

    expect(state.snapshot.phase).toBe("DRAW");
    expect(state.snapshot.turn).toBe(1);
    expect(controller.getLegalActions(state, 0)).toEqual([]);
    expect(controller.getLegalActions(state, 1)).toEqual([
      { type: "DRAW", minDiscard: 0, maxDiscard: 5 },
    ]);
  });

  it("exposes DRAW, not betting actions, for an all-in live draw actor", () => {
    const controller = buildController([
      "2S", "3S", "4S", "5S", "7S",
      "2H", "3H", "4H", "5H", "8H",
    ]);
    const state = controller.createNewHandState(controller.createInitialState());
    state.engineState.street = "DRAW";
    state.engineState.actingPlayerIndex = 1;
    state.engineState.players[1] = {
      ...state.engineState.players[1],
      allIn: true,
      stack: 0,
      folded: false,
      sittingOut: false,
      seatOut: false,
      hasDrawn: false,
      canDraw: true,
    };

    expect(controller.getLegalActions(state, 1)).toEqual([
      { type: "DRAW", minDiscard: 0, maxDiscard: 5 },
    ]);

    state.engineState.street = "BET";
    expect(controller.getLegalActions(state, 1)).toEqual([]);
  });

  it("exposes the D01 rule-based CPU action through the controller", () => {
    const controller = buildController([
      "2S", "3S", "4S", "5S", "7S",
      "2H", "3H", "4H", "5H", "8H",
    ]);
    const state = controller.createNewHandState(controller.createInitialState());
    state.engineState.actingPlayerIndex = 1;
    state.engineState.players[1].hand = ["7S", "5D", "4C", "3H", "2S"];

    expect(controller.getCpuAction(state, 1)).toMatchObject({
      seatIndex: 1,
      type: "RAISE",
      metadata: { strategy: "ruleBasedD01", raiseReason: "strongPat" },
    });
    expect(controller.getCpuAction(state, 0)).toBeNull();
  });

  it("PRO-ROUTE-001 calls the Pro overlay when tier=pro", () => {
    const controller = buildController([
      "2S", "3S", "4S", "5S", "7S",
      "2H", "3H", "4H", "5H", "8H",
    ]);
    const state = controller.createNewHandState(controller.createInitialState());
    state.engineState.actingPlayerIndex = 1;
    state.engineState.players[1].hand = ["7S", "5D", "4C", "3H", "2S"];

    const action = controller.getCpuAction(state, 1, {
      tierConfig: { id: "pro" },
    });

    expect(action).toMatchObject({
      seatIndex: 1,
      type: "RAISE",
      metadata: {
        strategy: "pro-d01",
        tierId: "pro",
        decisionSource: "pro-overlay",
      },
    });
  });

  it("PRO-ROUTE-003 keeps standard and Pro controller routes distinguishable", () => {
    const controller = buildController([
      "2S", "3S", "4S", "5S", "7S",
      "2H", "3H", "4H", "5H", "8H",
    ]);
    const state = controller.createNewHandState(controller.createInitialState());
    state.engineState.actingPlayerIndex = 1;
    state.engineState.players[1].hand = ["7S", "5D", "4C", "3H", "2S"];

    const standardAction = controller.getCpuAction(state, 1);
    const proAction = controller.getCpuAction(state, 1, {
      tierConfig: { id: "pro" },
    });

    expect(standardAction?.metadata?.strategy).toBe("ruleBasedD01");
    expect(proAction?.metadata?.strategy).toBe("pro-d01");
    expect(proAction?.metadata?.decisionSource).toBe("pro-overlay");
  });

  it("applies betting actions and emits a bet-round completion event", () => {
    const controller = buildController([
      "2S", "3S", "4S", "5S", "7S",
      "2H", "3H", "4H", "5H", "8H",
    ]);
    let state = controller.createNewHandState(controller.createInitialState());

    let result = controller.applyAction(state, {
      seatIndex: 0,
      type: "CALL",
    });
    expect(result.events[0]).toMatchObject({ type: "actionApplied", seatIndex: 0 });
    state = result.state;

    result = controller.applyAction(state, {
      seatIndex: 1,
      type: "CHECK",
    });

    expect(result.events[0]).toMatchObject({ type: "betRoundComplete", drawRound: 1 });
    expect(result.state.snapshot.phase).toBe("DRAW");
    expect(result.state.snapshot.drawRound).toBe(1);
    expect(result.state.snapshot.pot).toBe(40);
  });

  it("normalizes drawIndexes into discardIndexes and returns to BET after all draw", () => {
    const controller = buildController([
      "2S", "3S", "4S", "5S", "7S",
      "2H", "3H", "4H", "5H", "8H",
      "9S", "10S",
    ]);
    let state = controller.createNewHandState(controller.createInitialState());
    state = controller.applyAction(state, { seatIndex: 0, type: "CALL" }).state;
    state = controller.applyAction(state, { seatIndex: 1, type: "CHECK" }).state;

    let result = controller.applyAction(state, {
      seatIndex: 1,
      payload: { type: "DRAW", drawIndexes: [3, 4] },
    });
    expect(result.events[0]).toMatchObject({ type: "drawAction", seatIndex: 1, drawCount: 2 });
    expect(result.state.snapshot.players[1].lastAction).toBe("DRAW(2)");
    expect(result.state.snapshot.phase).toBe("DRAW");

    result = controller.applyAction(result.state, {
      seatIndex: 0,
      payload: { type: "DRAW", drawIndexes: [] },
    });
    expect(result.events[0]).toMatchObject({ type: "drawRoundComplete", drawRound: 1 });
    expect(result.state.snapshot.phase).toBe("BET");
    expect(result.state.snapshot.players[0].lastAction).toBe("Pat");
  });

  it("preserves the pre-settlement draw snapshot when the final pat ends an all-in hand", () => {
    const controller = buildController([
      "2S", "3S", "4S", "5S", "7S",
      "2H", "3H", "4H", "5H", "8H",
    ]);
    let state = controller.createNewHandState(controller.createInitialState());
    const engineState = state.engineState;

    engineState.street = "DRAW";
    engineState.drawRoundIndex = controller.engine.maxDrawRounds;
    engineState.actingPlayerIndex = 1;
    engineState.pots = [{ amount: 120, eligibleSeatIndexes: [0, 1] }];
    engineState.players[0] = {
      ...engineState.players[0],
      stack: 0,
      bet: 0,
      totalInvested: 60,
      allIn: true,
      folded: false,
      canDraw: false,
      hasDrawn: true,
      hasActedThisRound: true,
    };
    engineState.players[1] = {
      ...engineState.players[1],
      stack: 140,
      bet: 0,
      totalInvested: 60,
      allIn: false,
      folded: false,
      canDraw: true,
      hasDrawn: false,
      hasActedThisRound: false,
    };
    engineState.metadata = {
      ...engineState.metadata,
      pendingDrawSeats: [1],
    };
    state.snapshot = controller.getUiSnapshot(engineState);

    const result = controller.applyAction(state, {
      seatIndex: 1,
      type: "DRAW",
      discardIndexes: [],
    });

    expect(result.state.snapshot.phase).toBe("SHOWDOWN");
    expect(result.actionSnapshot.phase).toBe("DRAW");
    expect(result.actionSnapshot.players[0]).toMatchObject({
      stack: 0,
      totalInvested: 60,
      folded: false,
      allIn: true,
    });
    expect(result.actionSnapshot.players[0].hand).toHaveLength(5);
    expect(result.actionSnapshot.players[1].lastAction).toBe("Pat");
  });

  it("returns invalidAction events without mutating state for bad controller input", () => {
    const controller = buildController([
      "2S", "3S", "4S", "5S", "7S",
      "2H", "3H", "4H", "5H", "8H",
    ]);
    const state = controller.createNewHandState(controller.createInitialState());

    const missingSeat = controller.applyAction(state, { type: "CALL" });
    expect(missingSeat.events[0]).toMatchObject({
      type: "invalidAction",
      error: "seatIndex is required",
    });
    expect(missingSeat.state).toBe(state);

    const outOfTurn = controller.applyAction(state, { seatIndex: 1, type: "CALL" });
    expect(outOfTurn.events[0]).toMatchObject({
      type: "invalidAction",
    });
    expect(outOfTurn.events[0].error).toMatch(/out of turn/);
    expect(outOfTurn.state).toBe(state);
  });

  it("returns overlay-ready 2-7 hand labels in lastHandResult", () => {
    const controller = buildController([
      "2S", "3S", "4S", "5S", "7S",
      "2H", "3H", "4H", "5H", "8H",
    ]);
    const state = controller.createNewHandState(controller.createInitialState());
    state.engineState.players[0].hand = ["7S", "5D", "4C", "3H", "2S"];
    state.engineState.players[1].hand = ["8S", "5H", "4D", "3C", "2D"];
    state.engineState.players[0].bet = 0;
    state.engineState.players[1].bet = 0;
    state.engineState.players[0].totalInvested = 0;
    state.engineState.players[1].totalInvested = 0;
    state.engineState.pots = [{ amount: 100, eligiblePlayerIds: ["seat-0", "seat-1"] }];

    const showdown = controller.engine.resolveShowdown(state.engineState).state;
    const snapshot = controller.getUiSnapshot(showdown);

    expect(snapshot.lastHandResult.pot).toBe(100);
    expect(snapshot.lastHandResult.potDetails[0].winners[0]).toMatchObject({
      seatIndex: 0,
      payout: 100,
      handLabel: "2-7 Low 7-5-4-3-2",
    });
    expect(snapshot.lastHandResult.winners[0].handLabel).toBe("2-7 Low 7-5-4-3-2");
  });

  it("emits handComplete and exposes winners after a fold win", () => {
    const controller = buildController([
      "2S", "3S", "4S", "5S", "7S",
      "2H", "3H", "4H", "5H", "8H",
    ]);
    const state = controller.createNewHandState(controller.createInitialState());

    const result = controller.applyAction(state, {
      seatIndex: 0,
      type: "FOLD",
    });

    expect(result.events[0]).toMatchObject({
      type: "handComplete",
      totalPot: 30,
    });
    expect(result.state.snapshot.phase).toBe("SHOWDOWN");
    expect(controller.isHandFinished(result.state)).toBe(true);
    expect(controller.getWinners(result.state)).toEqual([
      expect.objectContaining({
        seatIndex: 1,
        payout: 30,
      }),
    ]);
  });
});


it("starts a finite A5 hand from the accepted two-funded-seat roster without changing the input bankroll", () => {
  const controller = new AceToFiveTripleDrawController({
    engine: new AceToFiveTripleDrawEngine({
      deckManager: new FakeDeckManager([
        "AS", "2S", "3S", "4S", "5S", "AH", "2H", "3H", "4H", "6H",
      ]),
    }),
    tableConfig: { seatConfig: ["HUMAN", "CPU"], structure: { sb: 5, bb: 10 } },
  });
  const prepared = [
    { id: "hero", seatType: "HUMAN", stack: 500, seatOut: false, isBusted: false },
    { id: "cpu", seatType: "CPU", stack: 500, seatOut: false, isBusted: false },
  ];
  const original = JSON.stringify(prepared);
  const result = controller.createNewHandState({}, { currentPlayers: prepared, dealerIndex: 0 });
  const actual = result.engineState.players;
  expect(actual.filter((player) => !player.seatOut && !player.sittingOut)).toHaveLength(2);
  expect(actual.reduce((total, player) => total + player.stack + player.bet, 0)).toBe(1000);
  expect(controller.getUiSnapshot(result).players).toHaveLength(2);
  expect(JSON.stringify(prepared)).toBe(original);
});
