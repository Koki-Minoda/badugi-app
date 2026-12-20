"""Observation and terminal objective for the isolated Badugi MTT specialist."""

from dataclasses import dataclass
from math import isfinite
from typing import ClassVar, Mapping

SCHEMA = "badugi-mtt-specialist-v1"
BASE_SCHEMA = "badugi-controller-observation-v2-draft"
BASE_SIZE = 96
LEGAL_MASK = slice(32, 38)
FOLD, CALL = 0, 2

CONTEXT_FEATURES = (
    "blind_level_index",
    "remaining_field_fraction",
    "remaining_minus_paid_places_fraction",
    "paid_places_fraction",
    "in_money",
    "ante_in_big_bets",
    "starting_stack_in_big_bets",
    "remaining_stack_in_big_bets",
    "relative_field_average_stack",
    "call_payment_in_big_bets",
    "stack_after_call_in_big_bets",
    "call_payment_fraction_of_stack",
    "call_payment_fraction_of_pot_plus_call",
    "effective_live_opponent_stack_in_big_bets",
    "live_opponent_has_at_least_hero_chips_behind",
    "paid_decision",
)


def _integer(value, name, minimum=0):
    if type(value) is not int or value < minimum:
        raise ValueError(f"Invalid {name}")
    return value


@dataclass(frozen=True)
class MttFormat:
    """Official fixed prize schedule for one format, indexed from first place."""

    entrants: int
    prizes: tuple[int, ...]

    def __post_init__(self):
        _integer(self.entrants, "entrant count", 2)
        if not 1 <= len(self.prizes) < self.entrants:
            raise ValueError("A tournament requires both paid and unpaid places")
        for prize in self.prizes:
            _integer(prize, "paid prize", 1)
        if any(a < b for a, b in zip(self.prizes, self.prizes[1:])):
            raise ValueError("The prize schedule must be non-increasing")

    @classmethod
    def from_controller_config(cls, config: Mapping):
        paid = _integer(config["paidPlaces"], "paid places", 1)
        prizes = config["prizes"]
        if set(prizes) != {str(place) for place in range(1, paid + 1)}:
            raise ValueError("The paid places must match the official schedule")
        result = cls(config["players"], tuple(prizes[str(place)] for place in range(1, paid + 1)))
        if sum(result.prizes) != _integer(config["prizePool"], "prize pool", 1):
            raise ValueError("The prizes must sum to the official pool")
        return result


@dataclass(frozen=True)
class MttObservation:
    schema: ClassVar[str] = SCHEMA
    values: tuple[float, ...]
    legal_mask: tuple[int, ...]


@dataclass(frozen=True)
class MttOutcome:
    place: int
    prize: int
    prize_fraction_of_first: float


def encode_observation(decision: Mapping, tournament: MttFormat) -> MttObservation:
    """Preserve the 96 base features and append public MTT features in fixed order."""
    if (decision.get("type") != "decision" or decision.get("isTournament") is not True
            or decision.get("schemaVersion") != BASE_SCHEMA):
        raise ValueError("Expected a Badugi MTT controller decision")
    base = tuple(decision["observation"])
    mask = tuple(decision["legalMask"])
    if (len(base) != BASE_SIZE
            or any(type(value) not in (float, int) or not isfinite(value)
                   or not 0 <= value <= 1 for value in base)
            or len(mask) != 6 or any(type(value) is not int or value not in (0, 1) for value in mask)
            or not any(mask) or mask != base[LEGAL_MASK] or base[21] != 1):
        raise ValueError("Invalid canonical observation or legal mask")

    public = decision["publicMtt"]
    blind = _integer(public["blind"], "big blind", 1)
    if blind != _integer(decision["activeBigBlind"], "active big blind", 1):
        raise ValueError("MTT blind differs from the controller blind")
    big_bet = 2 * blind
    level = _integer(public["level"], "blind level")
    ante = _integer(public["ante"], "ante")
    remaining = _integer(public["remaining"], "remaining field", 2)
    paid = _integer(public["paidPlaces"], "paid places", 1)
    if remaining > tournament.entrants or paid != len(tournament.prizes):
        raise ValueError("MTT field does not match the tournament format")
    stack = _integer(public["stack"], "remaining stack")
    starting = _integer(public["startingStack"], "starting stack", 1)
    average = _integer(public["averageStack"], "average field stack", 1)
    if stack > starting:
        raise ValueError("Stack exceeds the amount carried into the hand")
    phase = decision["phase"]
    if phase not in ("BET", "DRAW") or base[8] != (phase == "DRAW"):
        raise ValueError("Invalid decision phase")
    paid_decision = phase == "BET" and mask[CALL] == 1
    transition = public["paidTransition"]
    if paid_decision != (transition is not None) or (paid_decision and mask[FOLD] != 1):
        raise ValueError("Paid decision is missing its legal fold or public pot")
    payment = pot = max_opponent = 0
    if paid_decision:
        payment = _integer(public["amounts"][CALL], "legal call payment", 1)
        if payment != min(stack, _integer(public["call"], "nominal call", 1)):
            raise ValueError("Call payment differs from the legal short-stack amount")
        pot = _integer(transition["pot"], "public pot", 1)
        actor = _integer(decision["seat"], "acting seat")
        actor_stack = None
        committed = 0
        occupied = _integer(public["occupied"], "occupied seats", 2)
        seats = transition["seats"]
        seen = set()
        for player in seats:
            seat = _integer(player["seat"], "public seat")
            chips = _integer(player["stack"], "public stack")
            if (seat >= decision["seatCount"] or seat in seen
                    or type(player["inHand"]) is not bool):
                raise ValueError("Invalid public table seats")
            seen.add(seat)
            committed += _integer(player["committed"], "public contribution")
            if seat == actor and player["inHand"]:
                actor_stack = chips
            elif player["inHand"]:
                max_opponent = max(max_opponent, chips)
        if actor_stack != stack or len(seen) != occupied or committed != pot:
            raise ValueError("Public table stacks or pot do not reconcile")

    context = (
        float(level), remaining / tournament.entrants,
        (remaining - paid) / tournament.entrants, paid / tournament.entrants,
        float(remaining <= paid), ante / big_bet, starting / big_bet, stack / big_bet,
        stack / average, payment / big_bet, (stack - payment) / big_bet,
        payment / stack if paid_decision else 0.0,
        payment / (pot + payment) if paid_decision else 0.0,
        min(stack, max_opponent) / big_bet, float(paid_decision and max_opponent >= stack),
        float(paid_decision),
    )
    return MttObservation(base + context, mask)


def terminal_outcome(focus_after: Mapping, tournament: MttFormat) -> MttOutcome | None:
    """Score a confirmed place, leaving a capped live entrant unscored."""
    place = focus_after["finishPlace"]
    settled_payout = focus_after["payout"]
    if place is None:
        if settled_payout is not None:
            raise ValueError("An unresolved place cannot have a settled payout")
        return None
    _integer(place, "confirmed place", 1)
    if place > tournament.entrants:
        raise ValueError("Confirmed place exceeds the entrant count")
    prize = tournament.prizes[place - 1] if place <= len(tournament.prizes) else 0
    if settled_payout is not None and _integer(settled_payout, "settled payout") != prize:
        raise ValueError("Settled payout differs from the official prize schedule")
    return MttOutcome(place, prize, prize / tournament.prizes[0])
