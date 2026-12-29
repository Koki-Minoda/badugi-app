/** Only the rendered result's own completed canonical history can settle it. */
export function classifyCashNextHand({ overlayVisible, previousResultHandId, resultHandId, historyRecords = [] }) {
  if (!overlayVisible) return 'active';
  if (!resultHandId || resultHandId === previousResultHandId) return 'previous';
  return historyRecords.some(record => record.handId === resultHandId
    && record.events?.some(event => event.type === 'HAND_END')) ? 'settled' : 'transitioning';
}
