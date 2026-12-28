import unittest

import torch

from rl.agents.dqn_agent import DQNAgent
from rl.training.badugi_mtt_warm_start import initialize_mtt_model


class BadugiMttWarmStartTests(unittest.TestCase):
    def test_warm_start_preserves_scores_and_has_independent_state(self):
        with torch.random.fork_rng():
            torch.manual_seed(20261202)
            reference = DQNAgent(96, 6, hidden_dim=32)
            model = initialize_mtt_model(reference)
            values = torch.rand(20, 96)
            context = torch.rand(20, 16) * 20
            with torch.no_grad():
                self.assertEqual(model.obs_dim, 112)
                self.assertEqual(model.train_steps, 0)
                self.assertEqual(len(model.optimizer.state), 0)
                expanded = torch.cat((values, context), dim=1)
                torch.testing.assert_close(model.q_network(expanded), reference.q_network(values))
                torch.testing.assert_close(model.target_network(expanded), model.q_network(expanded))
                self.assertEqual(torch.count_nonzero(model.q_network.net[0].weight[:, 96:]).item(), 0)
                anchor = reference.q_network.net[0].weight.clone()
                model.q_network.net[0].weight.add_(1)
                torch.testing.assert_close(reference.q_network.net[0].weight, anchor)
                self.assertIsNot(model.hyper, reference.hyper)

    def test_rejects_an_incompatible_checkpoint(self):
        with self.assertRaises(ValueError):
            initialize_mtt_model(DQNAgent(26, 6, hidden_dim=16))


if __name__ == "__main__":
    unittest.main()
