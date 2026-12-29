import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {transformSync} from 'esbuild';
import {formatHandIdentifier} from '../../src/ui/app/historySupport.js';
import {classifyCashNextHand} from '../../tests/e2e/helpers/nextCashHandState.js';
const spec=fs.readFileSync(new URL('../../tests/e2e/all-live-core5-cash-production.spec.ts',import.meta.url),'utf8');
const app=fs.readFileSync(new URL('../../src/ui/App.jsx',import.meta.url),'utf8');
const overlaySource=fs.readFileSync(new URL('../../src/ui/components/HandResultOverlay.jsx',import.meta.url),'utf8');
const historySelectorSource=fs.readFileSync(new URL('../../src/ui/utils/cpuModelAttribution.js',import.meta.url),'utf8');
const previous=formatHandIdentifier({tableId:'deuce_to_seven_triple_draw',handNumber:40,dealerSeat:1,timestamp:1760000000000});
const next=formatHandIdentifier({tableId:'deuce_to_seven_triple_draw',handNumber:41,dealerSeat:2,timestamp:1760000001000});
const done=id=>({handId:id,events:[{type:'HAND_END'}]});
const state={overlayVisible:true,previousResultHandId:previous,resultHandId:next,historyRecords:[done(previous),done(next)]};
test('new completed overlay settles without requiring the legacy engine ID to change',()=>assert.equal(classifyCashNextHand(state),'settled'));
test('stale overlay is rejected even when a different hand has completed',()=>assert.equal(classifyCashNextHand({...state,resultHandId:previous}),'previous'));
test('new overlay without its own saved history remains transitioning',()=>assert.equal(classifyCashNextHand({...state,historyRecords:[done(previous)]}),'transitioning'));
test('missing overlay ID is rejected',()=>assert.equal(classifyCashNextHand({...state,resultHandId:null}),'previous'));
test('normal active table does not require controller ID progression',()=>assert.equal(classifyCashNextHand({...state,overlayVisible:false}),'active'));
test('matching history without HAND_END is not settled',()=>assert.equal(classifyCashNextHand({...state,historyRecords:[{handId:next,events:[{type:'BET_ACTION'}]}]}),'transitioning'));
async function readActual({rendered=next,engine='d01-hand-41',debug=next,records=[done(next)],visible=true}={}) {
  const start=spec.indexOf('const readNextHandState = async () => {');
  const end=spec.indexOf('\n          await expect.poll(readNextHandState',start);
  assert.ok(start>=0&&end>start);
  const context={classifyCashNextHand,before:{handId:'d01-hand-40'},finalizedHandId:previous,
    getProgressState:async()=>({handId:engine}),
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
