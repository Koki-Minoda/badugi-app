import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {transformSync} from 'esbuild';
import {formatHandIdentifier} from '../../src/ui/app/historySupport.js';
import {classifyCashNextHand} from '../../tests/e2e/helpers/nextCashHandState.js';
import {canContinueGame} from '../../src/ui/app/gameProgressSupport.js';
import {canStartNextHand} from '../../src/ui/game/nextHandStartGate.js';
import {nextAliveSeat} from '../../src/ui/utils/buttonSeatUtils.js';
import {AceToFiveTripleDrawController} from '../../src/games/draw/AceToFiveTripleDrawController.js';
const spec=fs.readFileSync(new URL('../../tests/e2e/all-live-core5-cash-production.spec.ts',import.meta.url),'utf8');
const app=fs.readFileSync(new URL('../../src/ui/App.jsx',import.meta.url),'utf8');
const overlaySource=fs.readFileSync(new URL('../../src/ui/components/HandResultOverlay.jsx',import.meta.url),'utf8');
const historySelectorSource=fs.readFileSync(new URL('../../src/ui/utils/cpuModelAttribution.js',import.meta.url),'utf8');
const previous=formatHandIdentifier({tableId:'deuce_to_seven_triple_draw',handNumber:40,dealerSeat:1,timestamp:1760000000000});
const next=formatHandIdentifier({tableId:'deuce_to_seven_triple_draw',handNumber:41,dealerSeat:2,timestamp:1760000001000});
const done=id=>({handId:id,events:[{type:'HAND_END'}]});
const state={overlayVisible:true,previousResultHandId:previous,resultHandId:next,historyRecords:[done(previous),done(next)],canonicalHandId:next,previousHandCount:40,handCount:41,phase:"BET"};
test('new completed overlay settles without requiring the legacy engine ID to change',()=>assert.equal(classifyCashNextHand(state),'settled'));
test('stale overlay is rejected even when a different hand has completed',()=>assert.equal(classifyCashNextHand({...state,resultHandId:previous}),'previous'));
test('new overlay without its own saved history remains transitioning',()=>assert.equal(classifyCashNextHand({...state,historyRecords:[done(previous)]}),'transitioning'));
test('missing overlay ID is rejected',()=>assert.equal(classifyCashNextHand({...state,resultHandId:null}),'previous'));
test('normal active table does not require controller ID progression',()=>assert.equal(classifyCashNextHand({...state,overlayVisible:false}),'active'));
test('matching history without HAND_END is not settled',()=>assert.equal(classifyCashNextHand({...state,historyRecords:[{handId:next,events:[{type:'BET_ACTION'}]}]}),'transitioning'));
async function readActual({rendered=next,engine='d01-hand-41',debug=next,records=[done(next)],visible=true,canonical=next,handCount=41,previousHandCount=40,phase='BET'}={}) {
  const start=spec.indexOf('const readNextHandState = async () => {');
  const end=spec.indexOf('\n          await expect.poll(readNextHandState',start);
  assert.ok(start>=0&&end>start);
  const context={classifyCashNextHand,before:{handId:previous,state:{handCount:previousHandCount}},finalizedHandId:previous,
    getProgressState:async()=>({handId:canonical,phase,state:{handCount,controllerSnapshot:{handId:engine}}}),
    window:{__BADUGI_E2E__:{getNextHandDebug:()=>({handId:debug})}},
    page:{getByTestId:id=>{assert.equal(id,'hand-result-overlay');return {isVisible:async()=>visible,getAttribute:async key=>{assert.equal(key,'data-hand-id');return rendered;}}},evaluate:async fn=>vm.runInNewContext(`(${fn.toString()})()`,{window:{__BADUGI_E2E__:{getNextHandDebug:()=>({handId:debug}),getHandHistory:()=>[]},localStorage:{getItem:key=>{assert.equal(key,'badugi.history.hands');return JSON.stringify(records);}}}})}};
  const hs=spec.indexOf('async function historyRecords('), he=spec.indexOf('\nasync function verifyHistoryAndReplay',hs);
  assert.ok(hs>=0&&he>hs);
  vm.runInNewContext(transformSync(spec.slice(hs,he),{loader:'ts'}).code,context);
  vm.runInNewContext(transformSync(spec.slice(start,end)+'\nglobalThis.readActual=readNextHandState;',{loader:'ts'}).code,context);
  return context.readActual();
}
test('actual polling call cannot accept stale rendered overlay via unrelated progressed engine history',async()=>assert.equal(await readActual({rendered:previous,records:[done('d01-hand-41')]}),'previous'));
test('actual polling call cannot accept stale overlay through legacy/debug HAND_END exception',async()=>assert.equal(await readActual({rendered:previous,engine:'d01-hand-40'}),'previous'));
test('actual call accepts rendered canonical history namespace distinct from engine namespace',async()=>assert.equal(await readActual(),'settled'));
test('actual call retains HAND_END requirement for any new result',async()=>assert.equal(await readActual({engine:next,records:[{handId:next,events:[]}]}),'transitioning'));
test('actual call preserves ordinary active path',async()=>assert.equal(await readActual({visible:false}),'active'));
test('app uses canonical result/history ID namespace while debug remains diagnostic',()=>{
 assert.match(overlaySource,/data-hand-id=\{reviewHandId \?\? summary.handId/);
 assert.match(app,/reviewHandId: guestTrial \? null : handIdRef.current/);
 const debugStart=app.indexOf('getNextHandDebug: () => {'),debugEnd=app.indexOf('forceDealNewHandNow:',debugStart);
 assert.ok(debugStart>=0&&debugEnd>debugStart);
 assert.match(app.slice(debugStart,debugEnd),/handId: handIdRef.current/);
 assert.match(app,/handIdRef.current = newHandId/);
 assert.match(app,/beginCanonicalHandHistory\(\{\s*handId: newHandId/);
 assert.match(app,/const snapshot = cloneHandHistory\(handHistoryRef.current\)/);
 assert.match(app,/saveHandHistory\(storedSnapshot\)/);
});
function currentLine(events,legacyEvents=[],{handId='current-hand',finalized=false,buffer=[]}={}) {
 const handHistoryRef={current:{handId:'current-hand',events:[]}},currentHandHistoryRef={current:{events:legacyEvents}};
 const handHistoryBufferRef={current:buffer},handIdRef={current:handId};
 const context={handHistoryRef,currentHandHistoryRef,handHistoryBufferRef,handIdRef,normalizeCanonicalEventTimestamp:()=>1,useCallback:fn=>fn,
  seatViews:[],playersSrc:[{name:'Hero'},{name:'CPU'}],dealerSeatSrc:0,NUM_PLAYERS:2,positionName:()=>null};
 const begin=app.indexOf('const appendCanonicalHandEvent = useCallback('),end=app.indexOf('\n  const beginCanonicalHandHistory',begin);
 vm.runInNewContext(app.slice(begin,end)+'\nglobalThis.append=appendCanonicalHandEvent;',context);
 for(const event of events)context.append(event);
 if(finalized){handHistoryBufferRef.current=[...buffer,handHistoryRef.current];handHistoryRef.current=null;}
 const selectorStart=historySelectorSource.indexOf('export function findCompletedHandHistory(');
 const selectorEnd=historySelectorSource.indexOf('\nexport function decisionProvenanceForHistory',selectorStart);
 assert.ok(selectorStart>=0&&selectorEnd>selectorStart);
 vm.runInNewContext(historySelectorSource.slice(selectorStart,selectorEnd).replace(/^export /,''),context);
 const a=app.indexOf('const displayedHandHistory = '),b=app.indexOf('\n  const actionPanelInfo',a);
 assert.ok(a>=0&&b>a);
 vm.runInNewContext(app.slice(a,b)+'\nglobalThis.line=recentTableActions;',context);
 return context.line;
}
test('actual canonical append and displayed current-hand line include a real-shaped NLH bet when legacy record is empty',()=>{
 const rows=currentLine([{type:'BET_ACTION',seat:1,action:'raise',amount:25}]);assert.equal(rows.length,1);assert.match(rows[0].label,/raise 25/);
});
test('current line follows canonical new-hand events rather than a stale legacy hand',()=>{
 const rows=currentLine([{type:'DRAW_ACTION',seat:0,discarded:[3]}],[{type:'BET_ACTION',seat:1,action:'fold'}]);assert.equal(rows[0].type,'draw');assert.doesNotMatch(rows[0].label,/fold/);
});
test('current line retains the same canonical events after finalization clears the active reference',()=>{
 const events=[{type:'BET_ACTION',seat:1,action:'call',amount:25}];
 assert.deepEqual(JSON.parse(JSON.stringify(currentLine(events,[],{finalized:true}))),JSON.parse(JSON.stringify(currentLine(events))));
});
test('a missing current hand identity never displays a previous buffered hand',()=>{
 const rows=currentLine([],[],{handId:null,finalized:true,buffer:[{handId:'previous',events:[{type:'BET_ACTION',seat:1,action:'fold'}]}]});
 assert.equal(rows.length,0);
});


for (const [label, values] of [
  ['same canonical hand', {canonicalHandId: previous}],
  ['missing canonical hand', {canonicalHandId: null}],
  ['same hand count', {handCount: 40}],
  ['missing hand count', {handCount: null}],
  ['skipped hand count', {handCount: 42}],
  ['finished table', {phase: 'TABLE_FINISHED'}],
  ['missing phase', {phase: null}],
]) {
  test(`hidden result cannot certify a new active hand with ${label}`, () => {
    assert.equal(classifyCashNextHand({...state, overlayVisible: false, ...values}), 'transitioning');
  });
}
for (const [label, values] of [
  ['same canonical hand', {canonical: previous}],
  ['missing canonical hand', {canonical: null}],
  ['same hand count', {handCount: 40}],
  ['finished table', {phase: 'TABLE_FINISHED'}],
]) {
  test(`actual polling call rejects hidden ${label}`, async () => {
    assert.equal(await readActual({visible: false, ...values}), 'transitioning');
  });
}

const funded = [
  {id: 'hero', seatType: 'HUMAN', stack: 500, seatOut: false, isBusted: false},
  {id: 'cpu', seatType: 'CPU', stack: 500, seatOut: false, isBusted: false},
];
const oneFunded = [
  {id: 'hero', seatType: 'HUMAN', stack: 0, seatOut: true, isBusted: true},
  {id: 'cpu', seatType: 'CPU', stack: 3000, seatOut: false, isBusted: false},
];
function actualStart({roster = funded, recovery = null, mode = 'cash', saved = true, busy = false, finished = false} = {}) {
  const events = [];
  const oldPlayers = JSON.parse(JSON.stringify(roster));
  const summary = {handId: previous, pot: 0};
  const view = {phase: 'HAND_RESULT', visible: true, summary, showNext: true, players: oldPlayers};
  const refs = {
    phaseRef: {current: 'HAND_RESULT'}, handIdRef: {current: previous}, handCountRef: {current: 40},
    playersRef: {current: oldPlayers}, handSavedRef: {current: saved},
    tableMetadataRef: {current: {handId: previous, endTimestamp: 1}},
  };
  let controllerState = null;
  const context = {
    ...refs, useCallback: fn => fn, phase: 'HAND_RESULT', handResultVisible: true,
    mode, modeRef: {current: mode}, SAFE_RESET_PHASE: 'INIT',
    tournamentCompletedHandIdRef: {current: previous}, tournamentStateRef: {current: {isFinished: finished}},
    tournamentBreakStateRef: {current: null}, dealingRef: {current: busy},
    pendingNextHandRetryRef: {current: null}, startNextHandRef: {current: () => {}},
    completeTournamentBreak() {},
    setTimeout(fn, ms) { events.push(['timer', ms]); return 1; },
    setPhase(value) {events.push(['phase', value]); view.phase = value;},
    setShowNextButton(value) {events.push(['showNext', value]); view.showNext = value;},
    setHandResultVisible(value) {events.push(['visible', value]); view.visible = value;},
    setHandResultSummary(value) {events.push(['summary']); view.summary = value;},
    updateShowdownRef: {current(value) {events.push(['sessionPresentation', value.phase]);}},
    players: oldPlayers,
    setPlayers(value) {events.push(['players']); view.players = value;},
    gameVariant: 'ace_to_five_triple_draw', gameVariantRef: {current: 'ace_to_five_triple_draw'},
    sanitizePlayerSnapshotForVariant(value) {return value;},
    isCashCpuLifecycleEnabled: () => false,
    buildCashNextHandSnapshot(value, options) {
      events.push(['preflight', options?.forcePlayableTable ? 'recovery' : 'normal']);
      return recovery ?? value;
    },
    canContinueGame, canStartNextHand, nextAliveSeat,
    hydrateHeroTableFromTournamentState: () => null,
    trySaveHandOnceRef: {current() {events.push(['persist']);}},
    dealerIdx: 0, potsRef: {current: []}, pots: [],
    initializeButtonForFirstHand: () => 0,
    cashMixActiveRef: {current: false}, mixedGameRef: {current: null},
    dealerChoiceActiveRef: {current: false}, shiftDealerChoiceVariant() {},
    normalizeAppVariantId: value => value, setGameVariant() {},
    dealNewHandRef: {current(dealer, prepared, count) {
      events.push(['deal', count]);
      const controller = new AceToFiveTripleDrawController({tableConfig: {seatConfig: ['HUMAN', 'CPU'], structure: {sb: 5, bb: 10}}});
      controllerState = controller.createNewHandState({}, {currentPlayers: prepared, dealerIndex: dealer});
      refs.handIdRef.current = next;
      refs.handSavedRef.current = false;
      refs.tableMetadataRef.current = {handId: next, endTimestamp: null};
      return true;
    }},
    console: {warn() {}, error() {}},
  };
  const start = app.indexOf('const startNextHand = useCallback(');
  const end = app.indexOf('\n  startNextHandRef.current = startNextHand;', start);
  assert.ok(start >= 0 && end > start);
  vm.runInNewContext(app.slice(start, end) + '\nglobalThis.callActualStart = startNextHand;', context);
  return {events, view, refs, summary, oldPlayers, call: () => context.callActualStart(), controller: () => controllerState};
}
function assertRejectedUnchanged(run) {
  assert.equal(run.call(), false);
  assert.equal(run.refs.phaseRef.current, 'HAND_RESULT');
  assert.equal(run.view.phase, 'HAND_RESULT');
  assert.equal(run.view.visible, true);
  assert.equal(run.view.summary, run.summary);
  assert.equal(run.view.showNext, true);
  assert.equal(run.refs.handIdRef.current, previous);
  assert.equal(run.refs.handCountRef.current, 40);
  assert.equal(JSON.stringify(run.refs.playersRef.current), JSON.stringify(run.oldPlayers));
  assert.equal(JSON.stringify(run.view.players), JSON.stringify(run.oldPlayers));
  assert.equal(run.events.filter(event => ['deal', 'persist', 'sessionPresentation', 'players'].includes(event[0])).length, 0);
}
test('actual cash callback keeps the settled result and funds when continuation is refused', () => {
  assert.equal(canContinueGame(oneFunded), false);
  assertRejectedUnchanged(actualStart({roster: oneFunded, saved: false}));
});
test('actual cash callback stages recovered funds until actual dealer eligibility also accepts', () => {
  // Explicit finite policy-boundary fixture, not a claim about the failed CI flags.
  const recovered = funded.map(player => ({...player, sittingOut: true}));
  assert.equal(canContinueGame(recovered), true);
  assert.equal(nextAliveSeat(recovered, 0), null);
  assertRejectedUnchanged(actualStart({roster: oneFunded, recovery: recovered, saved: false}));
});
test('actual accepted cash callback commits only after preflight and starts a real finite A5 controller', () => {
  const run = actualStart({roster: oneFunded, recovery: funded, saved: false});
  assert.equal(run.call(), true);
  assert.ok(run.events.findIndex(event => event[0] === 'preflight') < run.events.findIndex(event => event[0] === 'visible'));
  assert.ok(run.events.findIndex(event => event[0] === 'persist') < run.events.findIndex(event => event[0] === 'players'));
  assert.ok(run.events.findIndex(event => event[0] === 'visible') < run.events.findIndex(event => event[0] === 'deal'));
  assert.equal(run.refs.handCountRef.current, 41);
  const actual = run.controller().engineState.players;
  assert.equal(actual.filter(player => !player.seatOut && !player.sittingOut).length, 2);
  assert.equal(actual.reduce((total, player) => total + player.stack + player.bet, 0), 1000);
});
test('actual cash callback keeps its synchronous duplicate-click guard after a real accepted deal', () => {
  const run = actualStart();
  assert.equal(run.call(), true);
  assert.equal(run.call(), false);
  assert.equal(run.events.filter(event => event[0] === 'deal').length, 1);
  assert.equal(run.refs.handCountRef.current, 41);
});
test('actual MTT finished path retains the pre-existing close timing', () => {
  const run = actualStart({mode: 'tournament-mtt', finished: true});
  assert.equal(run.call(), false);
  assert.equal(run.refs.phaseRef.current, 'BET');
  assert.equal(run.view.visible, false);
  assert.equal(run.view.summary, null);
  assert.equal(run.events.filter(event => event[0] === 'deal').length, 0);
});
test('actual busy path queues the existing bounded wait without touching the result', () => {
  const run = actualStart({busy: true});
  assert.equal(run.call(), true);
  assert.equal(run.view.visible, true);
  assert.equal(run.refs.phaseRef.current, 'HAND_RESULT');
  assert.equal(run.events.filter(event => event[0] === 'timer').length, 1);
  assert.equal(run.events.filter(event => ['deal', 'persist', 'players'].includes(event[0])).length, 0);
});
