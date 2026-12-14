"""Build and check the priority M2 preregistration design without dealing cards."""

import argparse
from collections import Counter
from dataclasses import dataclass
import hashlib
import json
import math
from pathlib import Path

from rl.training.collect_badugi_entry_m2_draft import opening_order
from rl.training.entry_m2_sampling_contract import (
    DECK_MODULUS, GROUPS, PROFILES, TOTAL_INITIAL_HANDS, best_badugi, parse_cards, stratum,
)
from rl.training.summarize_badugi_entry_m2_gaps import (
    cell_key, opening_position_from_public_button,
)


TARGETS_SHA256 = "f0af25a5eabf23a314fd97ea2882f50712ea9927a3e632afffe71208b4fc7bfd"
FIRST_HAND_DEALER = 0
HAND_DESIGN = {
    # Hand class: (collector stratum, exact catalog frequency).
    "three_card_A6T": ("A6T_boundary", 636),
    "two_card_A2_to_A6": ("A2_A6_two_card", 15_280),
    "four_card_T_to_K": ("T_K_four_card", 14_136),
}


@dataclass(frozen=True)
class PriorityCampaign:
    targets_sha256: str
    condition_count: int
    queue_count: int
    accepts_per_profile: int
    preview_caps: tuple[int, ...]
    reserved_deals: int

    @property
    def accepts_per_queue(self) -> int:
        return self.accepts_per_profile * len(PROFILES)

    @property
    def attempts(self) -> int:
        return self.queue_count * self.accepts_per_queue


LEGACY_CAMPAIGN = PriorityCampaign(TARGETS_SHA256, 62, 49, 20, (60_000, 2_500, 2_800), 1_391_100)
HIGH_PRICE_CAMPAIGN = PriorityCampaign(
    "39d5583c3d1bc27a1873566eb55c84a17f6959713cc496df2ad8e1afcf020f78",
    8, 8, 100, (244_855, 10_155, 10_980), 553_115,
)


def campaign_for_targets(targets_sha256: object) -> PriorityCampaign:
    for campaign in (LEGACY_CAMPAIGN, HIGH_PRICE_CAMPAIGN):
        if targets_sha256 == campaign.targets_sha256:
            return campaign
    raise ValueError("M2 priority targets do not belong to a registered campaign")


def load_priority_targets(path: Path, campaign: PriorityCampaign = LEGACY_CAMPAIGN) -> list[dict]:
    content = path.read_bytes()
    if hashlib.sha256(content).hexdigest() != campaign.targets_sha256:
        raise ValueError("M2 priority target original SHA changed")
    targets = json.loads(content)["targets"]
    if (len(targets) != campaign.condition_count or
            len({cell_key(target) for target in targets}) != campaign.condition_count):
        raise ValueError("M2 priority target original does not contain the required unique conditions")
    return targets


def _shortage_probability(cap: int, probability: float, accepts: int = LEGACY_CAMPAIGN.accepts_per_queue) -> float:
    """Pointwise binomial probability of fewer than the planned accepts."""
    if cap < accepts:
        return 1.0
    mass = math.exp(cap * math.log1p(-probability))
    total = mass
    for hits in range(1, accepts):
        mass *= (cap - hits + 1) * probability / (hits * (1 - probability))
        total += mass
    return total


def build_design(targets: list[dict], campaign: PriorityCampaign = LEGACY_CAMPAIGN) -> dict:
    blocks = {(target["mode"], target["physicalSeats"], target["activeSeats"],
               target["openingPosition"], target["handClass"])
              for target in targets}
    queues = []
    caps = dict(zip(HAND_DESIGN, campaign.preview_caps, strict=True))
    offset = 0
    union_bound = 0.0
    for mode, physical, occupied, position, hand in sorted(blocks):
        group = (physical, occupied, mode)
        if (group not in GROUPS or type(position) is not int or not 0 <= position < occupied or
                hand not in HAND_DESIGN):
            raise ValueError("M2 priority target has an invalid predeal block")
        opening_stratum, catalog_count = HAND_DESIGN[hand]
        cap = caps[hand]
        shortage = _shortage_probability(cap, catalog_count / TOTAL_INITIAL_HANDS, campaign.accepts_per_queue)
        queues.append({
            "queueIndex": len(queues), "group": list(group), "openingPosition": position,
            "expectedOpeningDealerSeat": FIRST_HAND_DEALER,
            "heroSeat": opening_order(FIRST_HAND_DEALER, occupied, physical)[position],
            "handClass": hand, "stratum": opening_stratum,
            "reservedOffset": offset, "maxPreviews": cap, "requiredAccepts": campaign.accepts_per_queue,
        })
        offset += cap
        union_bound += shortage
    if len(queues) != campaign.queue_count or offset != campaign.reserved_deals:
        raise ValueError("M2 priority design differs from planned queue count or budget")
    return {
        "schema": "mgx-d03-entry-m2-priority-screen-design/v2",
        "status": "DESIGN_ONLY_NO_SEEDS",
        "targetsSha256": campaign.targets_sha256,
        "maxReservedDeals": offset,
        "plannedCompletedAttempts": campaign.attempts,
        "acceptedPerProfilePerQueue": campaign.accepts_per_profile,
        "profilesInAcceptanceOrder": list(PROFILES),
        "binomialPlanningUnionBound": union_bound,
        "queues": queues,
        "rule": f"First {campaign.accepts_per_queue} own-card matches per queue; after each match assign the next "
                "profile in a fixed cycle. Mark shortage at the cap. "
                "Reserve and exclude full queue suffixes even after an early stop.",
        "limits": "Independent uniform initial deals approximation only; "
                  "this design contains no seeds or authorization to screen or collect.",
    }


def verify_selected_schedule(design: dict, selected: list[dict]) -> None:
    """Check a proposed full schedule after the independent preview recount."""
    queues = design["queues"]
    counts = Counter()
    seeds = set()
    previous = (-1, -1)
    for row in selected:
        index, ordinal, seed = row.get("queueIndex"), row.get("screenOrdinal"), row.get("seed")
        if (type(index) is not int or not 0 <= index < len(queues) or
                type(ordinal) is not int or not 0 <= ordinal < queues[index]["maxPreviews"] or
                (index, ordinal) <= previous or
                type(seed) is not int or not 0 <= seed < DECK_MODULUS or seed in seeds):
            raise ValueError("M2 priority selected queue, ordinal or seed is invalid")
        previous = (index, ordinal)
        seeds.add(seed)
        queue = queues[index]
        if (type(row.get("reservedIndex")) is not int or
                row["reservedIndex"] != queue["reservedOffset"] + ordinal or
                row.get("group") != queue["group"] or
                row.get("profile") != PROFILES[counts[index] % len(PROFILES)] or
                row.get("stratum") != queue["stratum"] or
                type(row.get("expectedOpeningPosition")) is not int or
                row["expectedOpeningPosition"] != queue["openingPosition"] or
                row.get("expectedOpeningDealerSeat") != queue["expectedOpeningDealerSeat"] or
                row.get("heroSeat") != queue["heroSeat"]):
            raise ValueError("M2 priority selected row differs from its predeal allocation")
        physical, occupied, _ = queue["group"]
        position = opening_position_from_public_button(
            row.get("expectedOpeningDealerSeat"), row.get("heroSeat"), occupied, physical,
        )
        cards = row.get("expectedOpeningActorCards")
        if (position != queue["openingPosition"] or
                stratum(*best_badugi(parse_cards(cards))) != queue["stratum"]):
            raise ValueError("M2 priority selected opening position or hand class differs")
        counts[index] += 1
    if any(counts[queue["queueIndex"]] != queue["requiredAccepts"] for queue in queues):
        raise ValueError("M2 priority selected schedule has an incomplete or overfilled queue")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--targets", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    campaign = campaign_for_targets(hashlib.sha256(args.targets.read_bytes()).hexdigest())
    design = build_design(load_priority_targets(args.targets, campaign), campaign)
    with args.output.open("x") as out:
        json.dump(design, out, indent=2)
        out.write("\n")


if __name__ == "__main__":
    main()
