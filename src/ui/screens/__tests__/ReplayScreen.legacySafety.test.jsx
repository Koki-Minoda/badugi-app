import React from 'react';
import {render,screen,fireEvent,cleanup,waitFor} from '@testing-library/react';
import {test,expect,vi,afterEach} from 'vitest';
import ReplayScreen from '../ReplayScreen.jsx';
import {setHandHistoryAccessors} from '../../state/handHistoryStore.js';
import {badugiReplaySpot} from '../../personalResults/badugiReplayReview.js';
import {buildTrainingIndex,estimateEvForAction} from '../../../games/badugi/analysis/evEstimator.js';
import {extractDecisionContext} from '../../../games/badugi/analysis/featureExtract.js';
vi.mock('../../../games/badugi/analysis/evEstimator.js',()=>({buildTrainingIndex:vi.fn(()=>({metadata:{sampleCount:9,usableHands:1,totalHands:1}})),estimateEvForAction:vi.fn(()=>({ev:99,n:9,confidence:'high'}))}));
vi.mock('../../../games/badugi/analysis/featureExtract.js',()=>({extractDecisionContext:vi.fn(()=>({signature:'synthetic',phase:'BET'})),generateBetCandidates:()=>[{actionKey:'call',label:'Synthetic recommendation'}],generateDrawCandidates:()=>[]}));
vi.mock('../../personalResults/badugiReplayReview.js',()=>({badugiReplaySpot:vi.fn(()=>null)}));
vi.mock('../../tools/BadugiEquityCalculator.jsx',()=>({default:({spot})=><div data-testid="manual-equity-check">{spot.handId}</div>}));
const hand=(labels={variantId:'badugi'})=>({handId:'same-id',startedAt:1,endedAt:3,seats:[{seat:0,isHero:true,initialHand:['AS','2H','3D','4C']}],events:[{type:'HAND_START',timestamp:1},{type:'HAND_END',timestamp:3,totalPot:0}],...labels});
afterEach(()=>{cleanup();vi.clearAllMocks();badugiReplaySpot.mockReturnValue(null);setHandHistoryAccessors({readCurrent:()=>null,readBuffer:()=>[],findById:()=>null});delete window.requestIdleCallback;delete window.cancelIdleCallback;});
for(const labels of [{variantId:'badugi'},{variantId:' D03 '},{gameVariant:'BADUGI'},{gameId:'d03'},{metadata:{variantId:'Badugi'}},{ruleKey:'D03'},{metadata:{ruleKey:'badugi'}},{},{variantId:'unknown'},{variantId:'nlh',ruleKey:'badugi'}]){
 test(`withholds inferred advice for ${JSON.stringify(labels)}`,async()=>{
  const h=hand(labels);setHandHistoryAccessors({readCurrent:()=>h,readBuffer:()=>[h],findById:()=>h});render(<ReplayScreen initialHandSnapshot={h}/>);
  expect(screen.queryByRole('button',{name:/Show Analysis/i})).toBeNull();
  expect(screen.getByTestId('replay-analysis-held')).toBeTruthy();
  await new Promise(r=>setTimeout(r,10));
  expect(buildTrainingIndex).not.toHaveBeenCalled();expect(extractDecisionContext).not.toHaveBeenCalled();expect(estimateEvForAction).not.toHaveBeenCalled();
  expect(screen.getByTestId('hand-replay-screen')).toBeTruthy();
 });
}
test('excludes Badugi and unidentified hands from an explicitly non-Badugi legacy index',async()=>{
 const n=hand({variantId:'nlh'}),b=hand({variantId:'badugi',handId:'b'}),u=hand({handId:'u'});delete u.variantId;
 setHandHistoryAccessors({readCurrent:()=>n,readBuffer:()=>[n,b,u],findById:()=>n});render(<ReplayScreen initialHandSnapshot={n}/>);
 await waitFor(()=>expect(buildTrainingIndex).toHaveBeenCalled());expect(buildTrainingIndex.mock.calls.at(-1)[0]).toEqual([n]);
 fireEvent.click(screen.getByRole('button',{name:'Show Analysis'}));expect(await screen.findByText('Recommended action')).toBeTruthy();
});
test('clears visible analysis and cached estimates when a same-ID hand changes to Badugi, then permits existing non-Badugi controls',async()=>{
 const n=hand({variantId:'nlh'}),b=hand({variantId:'badugi'});let current=n;setHandHistoryAccessors({readCurrent:()=>current,readBuffer:()=>[current],findById:()=>current});
 const view=render(<ReplayScreen initialHandSnapshot={n}/>);await waitFor(()=>expect(buildTrainingIndex).toHaveBeenCalled());fireEvent.click(screen.getByRole('button',{name:'Show Analysis'}));expect(await screen.findByText('Recommended action')).toBeTruthy();
 current=b;view.rerender(<ReplayScreen initialHandSnapshot={b}/>);expect(screen.queryByText('Recommended action')).toBeNull();expect(screen.queryByRole('button',{name:/Analysis/})).toBeNull();
 current=n;view.rerender(<ReplayScreen initialHandSnapshot={n}/>);expect(await screen.findByRole('button',{name:'Show Analysis'})).toBeTruthy();expect(screen.queryByText('Recommended action')).toBeNull();
});
test('does not execute a cancelled background build after switching to Badugi',()=>{
 let callback;window.requestIdleCallback=vi.fn(fn=>{callback=fn;return 1});window.cancelIdleCallback=vi.fn();const n=hand({variantId:'nlh'});const view=render(<ReplayScreen initialHandSnapshot={n}/>);const pending=callback;
 view.rerender(<ReplayScreen initialHandSnapshot={hand({variantId:'badugi'})}/>);pending();expect(buildTrainingIndex).not.toHaveBeenCalled();
});
test('explains withheld advice in English while recorded replay controls remain usable',()=>{
 const h=hand();render(<ReplayScreen initialHandSnapshot={h} language="en"/>);
 expect(screen.getByTestId('replay-analysis-held').textContent).toContain('Estimated advice is unavailable for this hand.');
 fireEvent.click(screen.getByTestId('replay-event-row-1'));
 expect(screen.getByTestId('replay-frame-counter').textContent).toContain('Frame 2 / 2');
});

test('keeps the explicit manual calculator entry and return path without invoking inferred advice',()=>{
 const h=hand();badugiReplaySpot.mockReturnValue({handId:h.handId,remainingDraws:1});render(<ReplayScreen initialHandSnapshot={h} language="en"/>);
 fireEvent.click(screen.getByRole('button',{name:'Review this draw in the calculator'}));expect(screen.getByTestId('manual-equity-check').textContent).toBe(h.handId);
 fireEvent.click(screen.getByRole('button',{name:'Back to replay'}));expect(screen.getByTestId('hand-replay-screen')).toBeTruthy();
 expect(buildTrainingIndex).not.toHaveBeenCalled();expect(estimateEvForAction).not.toHaveBeenCalled();
});
