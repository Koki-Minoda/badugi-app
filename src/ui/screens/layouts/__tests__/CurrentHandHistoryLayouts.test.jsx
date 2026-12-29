import React from 'react';
import {act, cleanup, fireEvent, render, screen} from '@testing-library/react';
import {afterEach, beforeEach, expect, it, vi} from 'vitest';
import GameLayoutBase from '../GameLayoutBase.jsx';
import MobileGameLayout from '../MobileGameLayout.jsx';

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.removeItem('mgx.handResult.autoNext');
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {configurable: true, value() {this.setAttribute('open', '');}});
  Object.defineProperty(HTMLDialogElement.prototype, 'close', {configurable: true, value() {this.removeAttribute('open');}});
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  delete HTMLDialogElement.prototype.showModal;
  delete HTMLDialogElement.prototype.close;
});

function view(Layout, {variant = 'nlh', onAutoNext = vi.fn(), onAction = vi.fn(), result = false} = {}) {
  const seats = [{name: 'You', stack: 500}, {name: 'CPU', stack: 500}];
  return <Layout
    headerProps={{language: 'ja', gameTitle: 'QA', ratingState: {}, rankInfo: {}}}
    sidePanelProps={{seatViews: seats, heroIndex: 0, totalPot: 30, seatConfig: [], seatTypeOptions: []}}
    tableProps={{seatViews: seats, heroSeatIndex: 0, seatLayouts: seats, boardCards: [], gameVariant: variant,
      heroDrawSelection: [], positionNameFn: () => '', phase: 'BET', tablePhase: 'BET', tableSummaryProps: {maxDraws: 3}}}
    controlsProps={{isCashGame: true, controlsPhase: 'BET', heroCanAct: true, heroPlayerForControls: seats[0],
      playerCall: onAction, playerCheck: onAction, playerFold: onAction, playerRaise: onAction,
      actionPanelInfo: {handId: 'shared-hand-id', waitingLabel: 'Your action', recentActions: [{type: 'bet', label: 'CPU Call 20'}]}}}
    overlaysProps={{handResultVisible: result, handResultSummary: {handId: 'shared-hand-id', winners: [], potDetails: [], pot: 30},
      reviewHandId: 'shared-hand-id', onNextHand: onAction, onAutoNextHand: onAutoNext}}
    debugProps={{}} debugFlags={{}} />;
}

for (const [name, Layout] of [['desktop', GameLayoutBase], ['mobile', MobileGameLayout]]) {
  it(`${name} closes history on a variant change even when the hand ID repeats`, () => {
    const onAction = vi.fn();
    const rendered = render(view(Layout, {onAction}));
    fireEvent.click(screen.getByTestId('current-hand-history-open'));
    expect(screen.getByRole('dialog').textContent).toContain('CPU Call 20');
    rendered.rerender(view(Layout, {variant: 'deuce_to_seven_triple_draw', onAction}));
    expect(screen.queryByTestId('current-hand-history')?.hasAttribute('open')).toBe(false);
    expect(onAction).not.toHaveBeenCalled();
  });

  it(`${name} cancels a nearly due auto-next until the history is closed`, () => {
    const onAutoNext = vi.fn();
    const onAction = vi.fn();
    render(view(Layout, {onAutoNext, onAction, result: true}));
    act(() => vi.advanceTimersByTime(1999));
    fireEvent.click(screen.getByTestId('current-hand-history-open'));
    expect(screen.getByTestId('hand-result-auto-next').disabled).toBe(true);
    act(() => vi.advanceTimersByTime(5000));
    expect(onAutoNext).not.toHaveBeenCalled();
    expect(onAction).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', {name: '閉じる'}));
    act(() => vi.advanceTimersByTime(1999));
    expect(onAutoNext).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(onAutoNext).toHaveBeenCalledOnce();
    expect(onAction).not.toHaveBeenCalled();
  });
}
