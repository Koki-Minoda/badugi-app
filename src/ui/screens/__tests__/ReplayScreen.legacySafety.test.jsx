import React from 'react';
import {render,screen,fireEvent,cleanup,waitFor,act} from '@testing-library/react';
import {test,expect,vi,afterEach} from 'vitest';
import ReplayScreen from '../ReplayScreen.jsx';
import {setHandHistoryAccessors} from '../../state/handHistoryStore.js';
import {getHands} from '../../../utils/history.js';
import {readPersistedHandHistory,findPersistedHandHistoryById} from '../../utils/persistedHandHistory.js';
import {badugiReplaySpot} from '../../personalResults/badugiReplayReview.js';
import {buildTrainingIndex,estimateEvForAction} from '../../../games/badugi/analysis/evEstimator.js';
import {extractDecisionContext,generateBetCandidates,generateDrawCandidates} from '../../../games/badugi/analysis/featureExtract.js';
vi.mock('../../../games/badugi/analysis/evEstimator.js',()=>({buildTrainingIndex:vi.fn(()=>({metadata:{sampleCount:9,usableHands:1,totalHands:1}})),estimateEvForAction:vi.fn(()=>({ev:99,n:9,confidence:'high'}))}));
vi.mock('../../../games/badugi/analysis/featureExtract.js',()=>({extractDecisionContext:vi.fn(()=>({signature:'synthetic',phase:'BET'})),generateBetCandidates:vi.fn(()=>[{actionKey:'call',label:'Synthetic recommendation'}]),generateDrawCandidates:vi.fn(()=>[])}));
vi.mock('../../personalResults/badugiReplayReview.js',()=>({badugiReplaySpot:vi.fn(()=>null)}));
vi.mock('../../tools/BadugiEquityCalculator.jsx',()=>({default:({spot})=><div data-testid="manual-equity-check">{spot.handId}</div>}));
const hand=(labels={variantId:'badugi'})=>({handId:'same-id',startedAt:1,endedAt:3,seats:[{seat:0,isHero:true,initialStack:100,initialHand:['AS','2H','3D','4C']}],events:[{type:'HAND_START',timestamp:1},{type:'HAND_END',timestamp:3,totalPot:0}],...labels});
// Public synthetic bankroll deltas exercise attribution, not strategic optimality.
const observedHand=(variantId,handId,action,finalStack)=>hand({variantId,handId,buttonSeat:0,seats:[{seat:0,isHero:true,initialStack:100,finalStack,initialHand:['AS','2H','3D','4C']},{seat:1,initialStack:100,finalStack:200-finalStack,initialHand:['KS','QH','JD','10C']}],events:[{type:'HAND_START',timestamp:1},{type:'BET_ACTION',timestamp:2,seat:0,action,amount:action==='raise'?20:10,pot:50,toCall:10,betRound:0,drawRound:0},{type:'HAND_END',timestamp:3,totalPot:50}]});
async function connectRealEstimator(){
 const feature=await vi.importActual('../../../games/badugi/analysis/featureExtract.js');
 const estimator=await vi.importActual('../../../games/badugi/analysis/evEstimator.js');
 extractDecisionContext.mockImplementation(feature.extractDecisionContext);
 generateBetCandidates.mockImplementation(feature.generateBetCandidates);
 generateDrawCandidates.mockImplementation(feature.generateDrawCandidates);
 buildTrainingIndex.mockImplementation(estimator.buildTrainingIndex);
 estimateEvForAction.mockImplementation(estimator.estimateEvForAction);
}
afterEach(()=>{cleanup();vi.clearAllMocks();buildTrainingIndex.mockImplementation(()=>({metadata:{sampleCount:9,usableHands:1,totalHands:1}}));estimateEvForAction.mockImplementation(()=>({ev:99,n:9,confidence:'high'}));extractDecisionContext.mockImplementation(()=>({signature:'synthetic',phase:'BET'}));generateBetCandidates.mockImplementation(()=>[{actionKey:'call',label:'Synthetic recommendation'}]);generateDrawCandidates.mockImplementation(()=>[]);badugiReplaySpot.mockReturnValue(null);setHandHistoryAccessors({readCurrent:()=>null,readBuffer:()=>[],findById:()=>null});delete window.requestIdleCallback;delete window.cancelIdleCallback;});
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
test('isolates the NLH legacy index from recognized PLO and draw histories',async()=>{
 const n=hand({variantId:'nlh',handId:'nlh-target'});
 const alias=hand({variantId:' NLH ',handId:'nlh-alias'});
 const p=hand({variantId:'plo',handId:'foreign-plo'});
 const d=hand({variantId:'D01',handId:'foreign-draw'});
 const b=hand({variantId:'badugi',handId:'held-badugi'});
 const conflict=hand({variantId:'nlh',ruleKey:'plo',handId:'held-conflict'});
 const unknown=hand({variantId:'unrecognized',handId:'held-unknown'});
 setHandHistoryAccessors({readCurrent:()=>n,readBuffer:()=>[n,p,d,b,conflict,unknown,alias],findById:()=>n});
 render(<ReplayScreen initialHandSnapshot={n}/>);
 await waitFor(()=>expect(buildTrainingIndex).toHaveBeenCalled());
 expect(buildTrainingIndex.mock.calls.at(-1)[0]).toEqual([n,alias]);
});
test.each(['plo','D01'])('isolates a %s target from NLH and other recognized histories',async variantId=>{
 const target=hand({variantId,handId:'target'}),foreign=hand({variantId:'nlh',handId:'foreign'});
 setHandHistoryAccessors({readCurrent:()=>target,readBuffer:()=>[foreign,target],findById:()=>target});
 render(<ReplayScreen initialHandSnapshot={target}/>);
 await waitFor(()=>expect(buildTrainingIndex).toHaveBeenCalled());
 expect(buildTrainingIndex.mock.calls.at(-1)[0]).toEqual([target]);
});
test('does not recommend a PLO-derived finite estimate in a real-estimator NLH replay',async()=>{
 await connectRealEstimator();
 const n=observedHand('nlh','nlh-target','call',90),p=observedHand('plo','plo-foreign','raise',150);
 setHandHistoryAccessors({readCurrent:()=>n,readBuffer:()=>[n,p],findById:()=>n});
 render(<ReplayScreen initialHandSnapshot={n}/>);
 await waitFor(()=>expect(buildTrainingIndex).toHaveBeenCalled());
 fireEvent.click(screen.getByTestId('replay-event-row-1'));
 fireEvent.click(screen.getByRole('button',{name:'Show Analysis'}));
 const recommendation=await screen.findByText('Recommended action');
 expect(recommendation.parentElement.textContent).toContain('Call');
 expect(recommendation.parentElement.textContent).not.toContain('Raise (2x)');
 const raiseCall=estimateEvForAction.mock.calls.findIndex(([input])=>input.actionKey==='RAISE:2X');
 expect(raiseCall).toBeGreaterThanOrEqual(0);
 expect(estimateEvForAction.mock.results[raiseCall].value).toMatchObject({ev:null,n:0,closestHands:[]});
 expect(buildTrainingIndex.mock.calls.at(-1)[0]).toEqual([n]);
});
test('keeps an empty same-variant real index at null estimates and existing insufficient-confidence text',async()=>{
 await connectRealEstimator();
 const n=observedHand('nlh','not-in-buffer','call',90),p=observedHand('plo','foreign-only','raise',150);
 setHandHistoryAccessors({readCurrent:()=>n,readBuffer:()=>[p],findById:()=>n});
 render(<ReplayScreen initialHandSnapshot={n}/>);
 await waitFor(()=>expect(buildTrainingIndex).toHaveBeenCalled());
 fireEvent.click(screen.getByTestId('replay-event-row-1'));
 fireEvent.click(screen.getByRole('button',{name:'Show Analysis'}));
 expect(await screen.findByText('Insufficient confidence.')).toBeTruthy();
 expect(buildTrainingIndex.mock.results.at(-1).value.metadata).toMatchObject({totalHands:0,usableHands:0,sampleCount:0});
 expect(estimateEvForAction.mock.results.length).toBeGreaterThan(0);
 expect(estimateEvForAction.mock.results.every(result=>result.value.ev===null&&result.value.n===0)).toBe(true);
 expect(screen.queryByText(/^EV [+-]/)).toBeNull();
 expect(screen.getByTestId('hand-replay-screen')).toBeTruthy();
});
test('clears a visible real estimate and rebuilds only the new same-ID variant',async()=>{
 await connectRealEstimator();
 const n=observedHand('nlh','same-id','call',90),p=observedHand('plo','same-id','raise',150);let current=n;
 setHandHistoryAccessors({readCurrent:()=>current,readBuffer:()=>[n,p],findById:()=>current});
 const view=render(<ReplayScreen initialHandSnapshot={n}/>);
 await waitFor(()=>expect(buildTrainingIndex).toHaveBeenCalled());
 fireEvent.click(screen.getByTestId('replay-event-row-1'));fireEvent.click(screen.getByRole('button',{name:'Show Analysis'}));
 expect((await screen.findByText('Recommended action')).parentElement.textContent).toContain('Call');
 current=p;view.rerender(<ReplayScreen initialHandSnapshot={p}/>);
 expect(screen.queryByText('Recommended action')).toBeNull();
 await waitFor(()=>expect(buildTrainingIndex.mock.calls.at(-1)[0]).toEqual([p]));
 expect(screen.queryByText('Recommended action')).toBeNull();
 fireEvent.click(screen.getByTestId('replay-event-row-1'));fireEvent.click(screen.getByRole('button',{name:'Show Analysis'}));
 const recommendation=await screen.findByText('Recommended action');
 expect(recommendation.parentElement.textContent).toContain('Raise (2x)');
 expect(recommendation.parentElement.textContent).not.toContain('Call');
});
test('reads the fresh buffer with the same target when an idle build begins',()=>{
 const callbacks=[];window.requestIdleCallback=vi.fn(fn=>{callbacks.push(fn);return callbacks.length});window.cancelIdleCallback=vi.fn();
 const n=hand({variantId:'nlh',handId:'n'}),alias=hand({variantId:'NLH',handId:'later-n'}),p=hand({variantId:'plo',handId:'p'}),d=hand({variantId:'D01',handId:'later-d'});
 let buffer=[n,p];setHandHistoryAccessors({readCurrent:()=>n,readBuffer:()=>buffer,findById:()=>n});render(<ReplayScreen initialHandSnapshot={n}/>);
 expect(callbacks.length).toBeGreaterThan(0);expect(buildTrainingIndex).not.toHaveBeenCalled();
 buffer=[n,d,alias];act(()=>callbacks.at(-1)());
 expect(buildTrainingIndex.mock.calls.at(-1)[0]).toEqual([n,alias]);
});
test('withholds missing observed endpoints without using foreign outcomes in a real replay',async()=>{
 await connectRealEstimator();
 const n=observedHand('nlh','missing-observed-end','call',90),p=observedHand('plo','foreign-outcome','raise',150);
 n.seats.forEach(seat=>{delete seat.finalStack;});
 setHandHistoryAccessors({readCurrent:()=>n,readBuffer:()=>[n,p],findById:()=>n});
 render(<ReplayScreen initialHandSnapshot={n}/>);
 await waitFor(()=>expect(buildTrainingIndex).toHaveBeenCalled());
 fireEvent.click(screen.getByTestId('replay-event-row-1'));
 fireEvent.click(screen.getByRole('button',{name:'Show Analysis'}));
 expect(await screen.findByText('Insufficient confidence.')).toBeTruthy();
 expect(buildTrainingIndex.mock.results.at(-1).value.metadata).toMatchObject({totalHands:1,usableHands:0,sampleCount:0});
 expect(estimateEvForAction.mock.results.length).toBeGreaterThan(0);
 expect(estimateEvForAction.mock.results.every(result=>result.value.ev===null&&result.value.n===0)).toBe(true);
 expect(screen.queryByText(/^EV [+-]/)).toBeNull();
 expect(screen.getByTestId('hand-replay-screen')).toBeTruthy();
});
test('reuses the target cache when only a foreign history changes before refresh',()=>{
 const callbacks=[];window.requestIdleCallback=vi.fn(fn=>{callbacks.push(fn);return callbacks.length});window.cancelIdleCallback=vi.fn();
 const n=hand({variantId:'nlh',handId:'n'});let buffer=[n,hand({variantId:'plo',handId:'p-before'})];
 setHandHistoryAccessors({readCurrent:()=>n,readBuffer:()=>buffer,findById:()=>n});render(<ReplayScreen initialHandSnapshot={n}/>);
 act(()=>callbacks.at(-1)());expect(buildTrainingIndex).toHaveBeenCalledTimes(1);const scheduled=callbacks.length;
 buffer=[n,hand({variantId:'plo',handId:'p-after'})];fireEvent.click(screen.getByRole('button',{name:'Refresh'}));
 expect(callbacks).toHaveLength(scheduled);expect(buildTrainingIndex).toHaveBeenCalledTimes(1);
});
test('rejects the cancelled old callback and isolates the new same-ID non-Badugi target',()=>{
 const callbacks=[];window.requestIdleCallback=vi.fn(fn=>{callbacks.push(fn);return callbacks.length});window.cancelIdleCallback=vi.fn();
 const n=hand({variantId:'nlh'}),p=hand({variantId:'plo'});let current=n;
 setHandHistoryAccessors({readCurrent:()=>current,readBuffer:()=>[n,p],findById:()=>current});
 const view=render(<ReplayScreen initialHandSnapshot={n}/>);const old=callbacks.at(-1);
 current=p;view.rerender(<ReplayScreen initialHandSnapshot={p}/>);const fresh=callbacks.at(-1);
 expect(fresh).not.toBe(old);act(()=>old());expect(buildTrainingIndex).not.toHaveBeenCalled();
 act(()=>fresh());expect(buildTrainingIndex.mock.calls.at(-1)[0]).toEqual([p]);
 expect(screen.queryByText('Recommended action')).toBeNull();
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


// Finite UI boundary regressions use synthetic storage and real feature/EV helpers.
const TYPED_CASH_KEY='badugi.history.hands';
const TYPED_TOURNEY_KEY='badugi.history.tournamentHands';
afterEach(()=>{localStorage.removeItem(TYPED_CASH_KEY);localStorage.removeItem(TYPED_TOURNEY_KEY);});
function typedStorage(records,targetId=records[0].handId){
 let raw;
 const replace=next=>{raw=JSON.stringify(next);localStorage.setItem(TYPED_CASH_KEY,raw);localStorage.setItem(TYPED_TOURNEY_KEY,'[]');};
 replace(records);
 setHandHistoryAccessors({readCurrent:()=>findPersistedHandHistoryById(targetId),readBuffer:()=>readPersistedHandHistory(),findById:id=>findPersistedHandHistoryById(id)});
 return{targetId,replace,read:()=>findPersistedHandHistoryById(targetId),unchanged:()=>expect(localStorage.getItem(TYPED_CASH_KEY)).toBe(raw)};
}
function typedIdle(){
 const callbacks=[];
 window.requestIdleCallback=vi.fn(callback=>{callbacks.push(callback);return callbacks.length;});
 window.cancelIdleCallback=vi.fn();
 return{callbacks,run:()=>act(()=>callbacks.at(-1)())};
}
class TypedFailureCapture extends React.Component{
 state={failed:false};
 static getDerivedStateFromError(){return{failed:true};}
 componentDidCatch(error){this.props.errors.push(error);}
 render(){return this.state.failed?<div data-testid="typed-test-only-error">Observed unprotected component error</div>:this.props.children;}
}
function typedReplay(props){
 const errors=[];const view=render(<TypedFailureCapture errors={errors}><ReplayScreen {...props}/></TypedFailureCapture>);
 return{errors,view};
}
function typedMalformed(field,id){
 const h=observedHand('nlh',id,'call',90);
 if(field!=='initialStack')delete h.seats[0].initialStack;
 if(field==='stack')delete h.seats[0].startStack;
 h.seats[0][field]={valueOf:null,toString:null};
 // Initial-first feature extraction must not silently use a valid lower alias.
 if(field==='initialStack')h.seats[0].startStack=100;
 if(field==='startStack')h.seats[0].stack=100;
 return h;
}
function typedHeld(errors){
 expect(errors).toHaveLength(0);
 expect(screen.getByTestId('replay-analysis-held')).toBeTruthy();
 expect(screen.queryByRole('button',{name:'Show Analysis'})).toBeNull();
 expect(screen.queryByText(/^EV [+-]/)).toBeNull();
 expect(screen.getByTestId('hand-replay-screen')).toBeTruthy();
}
for(const field of ['initialStack','startStack','stack'])test(`typed feature boundary holds stored malformed effective ${field} before selected extraction`,async()=>{
 await connectRealEstimator();typedIdle();const f=typedStorage([typedMalformed(field,'typed-'+field)]);
 expect(getHands()[0].seats[0][field]).toEqual({valueOf:null,toString:null});
 expect(f.read().seats[0][field]).toEqual({valueOf:null,toString:null});
 const {errors}=typedReplay({handId:f.targetId});
 fireEvent.click(screen.getByTestId('replay-event-row-1'));
 typedHeld(errors);expect(extractDecisionContext).not.toHaveBeenCalled();expect(buildTrainingIndex).not.toHaveBeenCalled();
 expect(screen.getByTestId('replay-frame-counter').textContent).toContain('Frame 2 / 3');f.unchanged();
});
test('typed feature boundary excludes a malformed partial-known stored hand before background extraction',async()=>{
 await connectRealEstimator();const idle=typedIdle();const f=typedStorage([typedMalformed('initialStack','typed-buffer-only')]);
 const query=observedHand('nlh','typed-valid-query','call',90);const {errors}=typedReplay({initialHandSnapshot:query});
 expect(idle.callbacks.length).toBeGreaterThan(0);expect(buildTrainingIndex).not.toHaveBeenCalled();
 expect(()=>idle.run()).not.toThrow();expect(errors).toHaveLength(0);
 expect(buildTrainingIndex.mock.calls.at(-1)[0]).toEqual([]);
 expect(buildTrainingIndex.mock.results.at(-1).value.metadata.sampleCount).toBe(0);
 fireEvent.click(screen.getByTestId('replay-event-row-1'));fireEvent.click(screen.getByRole('button',{name:'Show Analysis'}));
 expect(screen.getByText('Insufficient confidence.')).toBeTruthy();
 expect(estimateEvForAction.mock.results.length).toBeGreaterThan(0);
 expect(estimateEvForAction.mock.results.every(result=>result.value.ev===null&&result.value.n===0)).toBe(true);
 expect(screen.queryByText(/^EV [+-]/)).toBeNull();f.unchanged();
});
test('typed feature boundary changes the existing ID key when a same-ID stored sample becomes ineligible',async()=>{
 await connectRealEstimator();const idle=typedIdle();const sample=observedHand('nlh','typed-same-stored-id','call',90);const f=typedStorage([sample]);
 const query=observedHand('nlh','typed-separate-query','call',90);const {errors}=typedReplay({initialHandSnapshot:query});
 idle.run();fireEvent.click(screen.getByTestId('replay-event-row-1'));fireEvent.click(screen.getByRole('button',{name:'Show Analysis'}));
 expect(screen.getByText('Recommended action').parentElement.textContent).toContain('Call');
 expect(estimateEvForAction.mock.results.some(result=>result.value.ev===-10&&result.value.n===1)).toBe(true);
 const scheduled=idle.callbacks.length;f.replace([typedMalformed('initialStack',sample.handId)]);
 fireEvent.click(screen.getByRole('button',{name:'Refresh'}));
 expect(idle.callbacks.length).toBeGreaterThan(scheduled);expect(()=>idle.run()).not.toThrow();
 expect(buildTrainingIndex.mock.calls.at(-1)[0]).toEqual([]);expect(errors).toHaveLength(0);
 expect(screen.getByText('Insufficient confidence.')).toBeTruthy();expect(screen.queryByText(/^EV [+-]/)).toBeNull();f.unchanged();
});
test('typed feature boundary filters the actual stored buffer again when an idle callback starts',async()=>{
 await connectRealEstimator();const idle=typedIdle();const sample=observedHand('nlh','typed-deferred','call',90);const f=typedStorage([sample]);
 const query=observedHand('nlh','typed-deferred-query','call',90);const {errors}=typedReplay({initialHandSnapshot:query});
 expect(idle.callbacks.length).toBeGreaterThan(0);expect(buildTrainingIndex).not.toHaveBeenCalled();
 f.replace([typedMalformed('initialStack',sample.handId)]);
 expect(()=>idle.run()).not.toThrow();expect(buildTrainingIndex.mock.calls.at(-1)[0]).toEqual([]);expect(errors).toHaveLength(0);f.unchanged();
});
test('typed feature boundary keeps cancelled idle callbacks inert after unmount',async()=>{
 await connectRealEstimator();const idle=typedIdle();const f=typedStorage([observedHand('nlh','typed-cancelled','call',90)]);
 const {view}=typedReplay({handId:f.targetId});expect(idle.callbacks.length).toBeGreaterThan(0);const pending=idle.callbacks.at(-1);
 view.unmount();expect(window.cancelIdleCallback).toHaveBeenCalled();expect(()=>act(()=>pending())).not.toThrow();expect(buildTrainingIndex).not.toHaveBeenCalled();f.unchanged();
});
test('typed feature boundary distinguishes missing outcomes from explicitly missing effective feature stacks',async()=>{
 await connectRealEstimator();let idle=typedIdle();const h=observedHand('nlh','typed-missing-outcome','call',90);h.seats.forEach(seat=>{delete seat.finalStack;});
 let f=typedStorage([h]);let shown=typedReplay({handId:f.targetId});idle.run();
 fireEvent.click(screen.getByTestId('replay-event-row-1'));fireEvent.click(screen.getByRole('button',{name:'Show Analysis'}));
 expect(screen.getByText('Insufficient confidence.')).toBeTruthy();expect(estimateEvForAction.mock.results.every(result=>result.value.ev===null&&result.value.n===0)).toBe(true);f.unchanged();shown.view.unmount();
 extractDecisionContext.mockClear();buildTrainingIndex.mockClear();idle=typedIdle();
 const missing=observedHand('nlh','typed-missing-feature','call',90);delete missing.seats[0].initialStack;
 f=typedStorage([missing]);shown=typedReplay({handId:f.targetId});fireEvent.click(screen.getByTestId('replay-event-row-1'));
 typedHeld(shown.errors);expect(extractDecisionContext).not.toHaveBeenCalled();expect(buildTrainingIndex).not.toHaveBeenCalled();f.unchanged();
});
test('typed feature boundary retains actual numeric-string and zero controls without inventing outcomes',async()=>{
 await connectRealEstimator();
 for(const initial of [' 100 ',0]){
  const idle=typedIdle();const h=observedHand('nlh','typed-control-'+String(initial),'call',initial===0?0:90);h.seats[0].initialStack=initial;
  const f=typedStorage([h]);const {errors,view}=typedReplay({handId:f.targetId});idle.run();
  fireEvent.click(screen.getByTestId('replay-event-row-1'));fireEvent.click(screen.getByRole('button',{name:'Show Analysis'}));
  expect(errors).toHaveLength(0);expect(screen.queryByTestId('replay-analysis-held')).toBeNull();
  expect(estimateEvForAction.mock.results.some(result=>result.value.ev===(initial===0?0:-10)&&result.value.n===1)).toBe(true);f.unchanged();view.unmount();
  extractDecisionContext.mockClear();buildTrainingIndex.mockClear();estimateEvForAction.mockClear();
 }
});
test('typed feature boundary separately holds a non-JSON Symbol in-memory hand',async()=>{
 await connectRealEstimator();typedIdle();const h=observedHand('nlh','typed-non-json-only','call',90);h.seats[0].initialStack=Symbol('synthetic-unknown-stack');
 setHandHistoryAccessors({readCurrent:()=>h,readBuffer:()=>[h],findById:()=>h});const {errors}=typedReplay({initialHandSnapshot:h});
 fireEvent.click(screen.getByTestId('replay-event-row-1'));typedHeld(errors);expect(extractDecisionContext).not.toHaveBeenCalled();expect(buildTrainingIndex).not.toHaveBeenCalled();
});
