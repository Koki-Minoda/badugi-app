import unittest
from copy import deepcopy

from rl.training.badugi_mtt_policy_contract import (
    BASE_SCHEMA,
    CONTEXT_FEATURES,
    MttFormat,
    MttOutcome,
    encode_observation,
    terminal_outcome,
)


class BadugiMttPolicyContractTests(unittest.TestCase):
    def setUp(self):
        self.stage = MttFormat.from_controller_config(
            {"players": 18, "paidPlaces": 3, "prizes": {"1": 100, "2": 60, "3": 40}, "prizePool": 200}
        )
        mask = [1, 0, 1, 0, 0, 0]
        base = [0.0] * 96
        base[21] = 1.0
        base[32:38] = mask
        self.decision = {
            "type": "decision", "isTournament": True, "schemaVersion": BASE_SCHEMA,
            "observation": base, "legalMask": mask, "phase": "BET",
            "activeBigBlind": 100, "seat": 2, "seatCount": 6,
            "publicMtt": {
                "blind": 100, "ante": 5, "level": 2, "occupied": 3,
                "remaining": 4, "paidPlaces": 3, "stack": 90, "startingStack": 300,
                "averageStack": 900, "call": 100, "amounts": [0, None, 90, None, None, None],
                "paidTransition": {"pot": 430, "seats": [
                    {"seat": 2, "stack": 90, "committed": 210, "inHand": True},
                    {"seat": 4, "stack": 110, "committed": 200, "inHand": True},
                    {"seat": 5, "stack": 500, "committed": 20, "inHand": False},
                ]},
            },
        }

    def test_shallow_short_call_with_same_legal_mask(self):
        result = encode_observation(self.decision, self.stage)
        self.assertEqual(result.values[:96], tuple(self.decision["observation"]))
        self.assertEqual(result.legal_mask, tuple(self.decision["legalMask"]))
        self.assertEqual(len(result.values), 112)
        ctx = dict(zip(CONTEXT_FEATURES, result.values[96:]))
        self.assertEqual(ctx["starting_stack_in_big_bets"], 1.5)
        self.assertEqual(ctx["ante_in_big_bets"], 0.025)
        self.assertEqual(ctx["remaining_stack_in_big_bets"], 0.45)
        self.assertEqual(ctx["call_payment_in_big_bets"], 0.45)
        self.assertEqual(ctx["stack_after_call_in_big_bets"], 0)
        self.assertEqual(ctx["call_payment_fraction_of_stack"], 1)
        self.assertAlmostEqual(ctx["call_payment_fraction_of_pot_plus_call"], 90 / 520)
        self.assertEqual(ctx["live_opponent_has_at_least_hero_chips_behind"], 1)
        self.assertAlmostEqual(ctx["remaining_minus_paid_places_fraction"], 1 / 18)
        self.assertEqual(ctx["in_money"], 0)

    def test_free_draw_can_be_all_in_and_marks_paid_context_unavailable(self):
        decision = self.decision
        decision.update(phase="DRAW", legalMask=[1] * 6)
        decision["observation"][8] = 1
        decision["observation"][32:38] = decision["legalMask"]
        decision["publicMtt"].update(stack=0, remaining=3, paidTransition=None)
        ctx = dict(zip(CONTEXT_FEATURES, encode_observation(decision, self.stage).values[96:]))
        self.assertEqual(ctx["paid_decision"], 0)
        self.assertEqual(ctx["call_payment_fraction_of_stack"], 0)
        self.assertEqual(ctx["in_money"], 1)

    def test_folded_player_does_not_cover_and_unrelated_private_data_is_ignored(self):
        decision = self.decision
        decision["publicMtt"]["paidTransition"]["seats"][1]["stack"] = 30
        original = encode_observation(decision, self.stage)
        decision["opponentCards"] = ["AC", "2D", "3H", "4S"]
        decision["payout"] = 100
        decision["publicMtt"]["paidTransition"]["seats"][2]["privateCards"] = ["7C"]
        self.assertEqual(encode_observation(decision, self.stage), original)
        ctx = dict(zip(CONTEXT_FEATURES, original.values[96:]))
        self.assertEqual(ctx["live_opponent_has_at_least_hero_chips_behind"], 0)
        self.assertEqual(ctx["effective_live_opponent_stack_in_big_bets"], 0.15)

    def test_bad_bridge_inputs_fail(self):
        modifications = (
            lambda d: d.update(isTournament=False),
            lambda d: d["observation"].__setitem__(21, 0.0),
            lambda d: d["legalMask"].__setitem__(3, 1),
            lambda d: d.update(activeBigBlind=50),
            lambda d: d["publicMtt"].update(paidPlaces=2),
            lambda d: d["publicMtt"]["amounts"].__setitem__(2, 100),
            lambda d: d["publicMtt"]["paidTransition"].update(pot=429),
            lambda d: d["publicMtt"].update(paidTransition=None),
        )
        for i, change in enumerate(modifications):
            with self.subTest(case=i):
                decision = deepcopy(self.decision)
                change(decision)
                with self.assertRaises(ValueError):
                    encode_observation(decision, self.stage)

    def test_confirmed_place_resolves_prize_before_full_field_settlement(self):
        self.assertEqual(terminal_outcome({"finishPlace": 2, "payout": None}, self.stage),
                         MttOutcome(2, 60, 0.6))
        self.assertEqual(terminal_outcome({"finishPlace": 18, "payout": 0}, self.stage),
                         MttOutcome(18, 0, 0.0))
        self.assertIsNone(terminal_outcome({"finishPlace": None, "payout": None}, self.stage))

    def test_rejects_mismatched_settlement_and_prize_schedule(self):
        with self.assertRaises(ValueError):
            terminal_outcome({"finishPlace": 2, "payout": 40}, self.stage)
        with self.assertRaises(ValueError):
            terminal_outcome({"finishPlace": None, "payout": 0}, self.stage)
        with self.assertRaises(ValueError):
            MttFormat.from_controller_config(
                {"players": 18, "paidPlaces": 2, "prizes": {"1": 100, "3": 60}, "prizePool": 160}
            )
        with self.assertRaises(ValueError):
            MttFormat.from_controller_config(
                {"players": 18, "paidPlaces": 2, "prizes": {"1": 100, "2": 60}, "prizePool": 159}
            )


if __name__ == "__main__":
    unittest.main()
