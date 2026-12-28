"""Independent synthetic contract probes; no research/held-out data or training."""
import copy
import hashlib
import json
import math
import pathlib
import random
import sys
import torch

from rl.training.badugi_mtt_policy_contract import MttFormat, encode_observation, terminal_outcome
from rl.training.badugi_mtt_warm_start import initialize_mtt_model
from rl.agents.dqn_agent import DQNAgent

source = pathlib.Path('src/rl/__tests__/test_badugi_mtt_policy_contract.py')
namespace = {}
exec(compile(source.read_text(), str(source), 'exec'), namespace)
fixture = namespace['BadugiMttPolicyContractTests']()
fixture.setUp()
original = encode_observation(fixture.decision, fixture.stage)
checks = 0

def verify(condition, label):
    global checks
    if not condition:
        raise AssertionError(label)
    checks += 1

randomizer = random.Random(202612280502)
for factor in (1, 2, 7, 100):
    decision = copy.deepcopy(fixture.decision)
    decision['activeBigBlind'] *= factor
    public = decision['publicMtt']
    for key in ('blind', 'ante', 'stack', 'startingStack', 'averageStack', 'call'):
        public[key] *= factor
    public['amounts'] = [None if v is None else v * factor for v in public['amounts']]
    public['paidTransition']['pot'] *= factor
    for player in public['paidTransition']['seats']:
        player['stack'] *= factor
        player['committed'] *= factor
        player['privateCards'] = ['unread-private-marker']
    randomizer.shuffle(public['paidTransition']['seats'])
    candidate = encode_observation(decision, fixture.stage)
    verify(candidate == original, 'chip-unit/seat-order/private-field invariance')
    verify(all(math.isfinite(v) for v in candidate.values), 'finite encoded values')

for place in range(1, fixture.stage.entrants + 1):
    expected = fixture.stage.prizes[place - 1] if place <= len(fixture.stage.prizes) else 0
    outcome = terminal_outcome({'finishPlace': place, 'payout': expected}, fixture.stage)
    verify(outcome.prize == expected and outcome.place == place, 'full-place settlement')
verify(terminal_outcome({'finishPlace': None, 'payout': None}, fixture.stage) is None,
       'unresolved outcome stays unscored')

with torch.random.fork_rng():
    torch.manual_seed(202612280502)
    reference = DQNAgent(96, 6, hidden_dim=17)
    source_parameters = {name: value.detach().clone() for name, value in reference.q_network.state_dict().items()}
    candidate = initialize_mtt_model(reference)
    with torch.no_grad():
        values = torch.rand(257, 96)
        # Synthetic public contexts probe score neutrality before any training.
        contexts = torch.randn(257, 16) * 100
        expected = reference.q_network(values)
        actual = candidate.q_network(torch.cat((values, contexts), dim=1))
        verify(torch.allclose(expected, actual, atol=1e-6, rtol=1e-5), 'warm-start score neutrality')
        masks = torch.rand(257, 6) > 0.5
        masks[:, 0] = True
        verify(torch.equal(expected.masked_fill(~masks, -1e9).argmax(1),
                           actual.masked_fill(~masks, -1e9).argmax(1)), 'masked action neutrality')
        for parameter in candidate.q_network.parameters():
            parameter.add_(0.01)
    verify(all(torch.equal(source_parameters[name], value)
               for name, value in reference.q_network.state_dict().items()), 'source model preserved')
    verify(not candidate.optimizer.state and candidate.train_steps == 0, 'new optimizer and training state')

paths = ['src/rl/training/badugi_mtt_policy_contract.py', 'src/rl/training/badugi_mtt_warm_start.py']
print(json.dumps({'result': 'pass', 'assertions': checks, 'synthetic_decisions': 257,
                  'scope': 'contract and initialization only; no training, strength, live controller, or production claim',
                  'source_sha256': {p: hashlib.sha256(pathlib.Path(p).read_bytes()).hexdigest() for p in paths}}, indent=2))
