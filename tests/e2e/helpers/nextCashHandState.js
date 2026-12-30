const ACTIVE_PHASES = new Set([
  'BET', 'DRAW', 'PREFLOP', 'FLOP', 'TURN', 'RIVER',
  'THIRD', 'FOURTH', 'FIFTH', 'SIXTH', 'SEVENTH',
]);

/** Only a new canonical active hand or the rendered result's own completed history can advance. */
export function classifyCashNextHand({
  overlayVisible, previousResultHandId, resultHandId, historyRecords = [],
  canonicalHandId, previousHandCount, handCount, phase,
}) {
  if (!overlayVisible) {
    return typeof canonicalHandId === 'string' && canonicalHandId.trim()
      && canonicalHandId !== previousResultHandId
      && Number.isInteger(previousHandCount) && previousHandCount >= 0
      && Number.isInteger(handCount) && handCount === previousHandCount + 1
      && ACTIVE_PHASES.has(String(phase).toUpperCase()) ? 'active' : 'transitioning';
  }
  if (!resultHandId || resultHandId === previousResultHandId) return 'previous';
  return historyRecords.some(record => record.handId === resultHandId
    && record.events?.some(event => event.type === 'HAND_END')) ? 'settled' : 'transitioning';
}
