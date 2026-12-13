from pathlib import Path
import unittest

from rl.training.entry_m2_sampling_contract import PROFILES
from rl.training.plan_badugi_entry_m2_priority_screen import (
    HIGH_PRICE_CAMPAIGN, LEGACY_CAMPAIGN, _shortage_probability, build_design, campaign_for_targets,
    load_priority_targets, verify_selected_schedule,
)


class EntryM2PriorityScreenTests(unittest.TestCase):
    def setUp(self):
        self.design = {"queues": [{
            "queueIndex": 0, "group": [6, 6, "cash"], "openingPosition": 0,
            "expectedOpeningDealerSeat": 0, "heroSeat": 3,
            "stratum": "A6T_boundary", "reservedOffset": 10, "maxPreviews": 80,
            "requiredAccepts": len(PROFILES),
        }]}
        self.selected = [
            {"queueIndex": 0, "screenOrdinal": index * 2, "seed": index,
             "reservedIndex": 10 + index * 2, "group": [6, 6, "cash"],
             "profile": profile, "stratum": "A6T_boundary", "heroSeat": 3,
             "expectedOpeningDealerSeat": 0, "expectedOpeningPosition": 0,
             "expectedOpeningActorCards": ["AH", "6D", "10C", "KH"]}
            for index, profile in enumerate(PROFILES)
        ]

    def test_rejects_short_duplicate_and_reallocated_schedules(self):
        verify_selected_schedule(self.design, self.selected)
        with self.assertRaisesRegex(ValueError, "incomplete"):
            verify_selected_schedule(self.design, self.selected[:-1])
        for change in ({"seed": 0}, {"screenOrdinal": 0}, {"reservedIndex": 30},
                       {"profile": PROFILES[0]}, {"heroSeat": 4},
                       {"expectedOpeningActorCards": ["AH", "2D", "3C", "4S"]}):
            with self.subTest(change=change), self.assertRaises(ValueError):
                verify_selected_schedule(
                    self.design, [self.selected[0], {**self.selected[1], **change}, *self.selected[2:]],
                )

    def test_cap_shortage_calculation(self):
        self.assertEqual(_shortage_probability(99, 0.1), 1.0)
        p_rare = 636 / 270_725
        self.assertTrue(0 < _shortage_probability(60_000, p_rare) < 0.001)

    def test_reviewed_high_price_campaign_keeps_every_queue_and_budget(self):
        targets = Path(__file__).parents[1] / "training" / "data" / "badugi_m2_high_price_targets.json"
        campaign = campaign_for_targets(HIGH_PRICE_CAMPAIGN.targets_sha256)
        design = build_design(load_priority_targets(targets, campaign), campaign)
        self.assertEqual(design["plannedCompletedAttempts"], 4_000)
        self.assertEqual(design["maxReservedDeals"], 553_115)
        self.assertEqual(len(design["queues"]), 8)
        self.assertEqual(design["acceptedPerProfilePerQueue"], 100)
        self.assertEqual({row["requiredAccepts"] for row in design["queues"]}, {500})
        self.assertLessEqual(design["binomialPlanningUnionBound"], .005)
        self.assertEqual(LEGACY_CAMPAIGN.attempts, 4_900)
        with self.assertRaises(ValueError):
            load_priority_targets(targets, LEGACY_CAMPAIGN)
        with self.assertRaises(ValueError):
            campaign_for_targets("0" * 64)
