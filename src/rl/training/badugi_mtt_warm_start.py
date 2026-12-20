"""Initialize an isolated MTT specialist from the common Badugi policy."""

from dataclasses import replace

import torch

from rl.agents.dqn_agent import DQNAgent
from rl.training.badugi_mtt_policy_contract import BASE_SIZE, CONTEXT_FEATURES

ACTION_COUNT = 6


def initialize_mtt_model(checkpoint: DQNAgent) -> DQNAgent:
    """Copy the poker weights and start with zero tournament-feature weights."""
    if checkpoint.obs_dim != BASE_SIZE or checkpoint.n_actions != ACTION_COUNT:
        raise ValueError("Expected a 96-input Badugi controller checkpoint with six actions")
    weights = {name: value.detach().clone() for name, value in checkpoint.q_network.state_dict().items()}
    first_layer = weights["net.0.weight"]
    context_size = len(CONTEXT_FEATURES)
    weights["net.0.weight"] = torch.cat(
        (first_layer, first_layer.new_zeros((first_layer.shape[0], context_size))), dim=1
    )
    model = DQNAgent(
        obs_dim=BASE_SIZE + context_size,
        n_actions=ACTION_COUNT,
        device=checkpoint.device,
        hidden_dim=first_layer.shape[0],
        hyperparams=replace(checkpoint.hyper),
    )
    model.q_network.load_state_dict(weights)
    model.target_network.load_state_dict(weights)
    return model
