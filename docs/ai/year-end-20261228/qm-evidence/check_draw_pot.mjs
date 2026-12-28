import assert from 'node:assert/strict';
import { DeuceToSevenTripleDrawEngine } from 'file:///Users/koki/Documents/Codex/Worktrees/badugi-app/mgx-draw-pot-preparation-20261228/src/games/draw/DeuceToSevenTripleDrawEngine.js';
import { DeuceToSevenSingleDrawEngine } from 'file:///Users/koki/Documents/Codex/Worktrees/badugi-app/mgx-draw-pot-preparation-20261228/src/games/draw/DeuceToSevenSingleDrawEngine.js';
import { AceToFiveTripleDrawEngine } from 'file:///Users/koki/Documents/Codex/Worktrees/badugi-app/mgx-draw-pot-preparation-20261228/src/games/draw/AceToFiveTripleDrawEngine.js';
import { buildDrawObservationPayload, buildDrawObservationVector } from 'file:///Users/koki/Documents/Codex/Worktrees/badugi-app/mgx-draw-pot-preparation-20261228/src/rl/drawObservationSchema.js';

const rows=[];
let assertions=0;
function check(state, variantId, label, initialChips) {
  // Independent oracle uses chip conservation, not metadata/pots/bet summation.
  const expected = initialChips-state.players.reduce((sum,p)=>sum+p.stack,0);
  const seatIndex=state.actingPlayerIndex??0;
  const payload=buildDrawObservationPayload({state,seatIndex,variantId});
  assert.equal(payload.features.pot,expected,label);assertions++;
  const vector=buildDrawObservationVector(payload);
  const normalized=Math.min(1,expected/(Math.max(...state.players.map(p=>p.stack),1)*6));
  assert.ok(Math.abs(vector[24]-normalized)<1e-12,label+' normalized');assertions++;
  const explicit=buildDrawObservationPayload({state:{...state,pot:expected},seatIndex,variantId});
  assert.equal(explicit.features.pot,expected,label+' no explicit-total double count');assertions++;
  const nullPot=buildDrawObservationPayload({state:{...state,pot:null},seatIndex,variantId});
  assert.equal(nullPot.features.pot,expected,label+' null explicit total falls back');assertions++;
  rows.push({variantId,label,street:state.street,drawRound:state.drawRoundIndex,expected,observed:payload.features.pot});
}

for(const [variantId,Engine] of [['D01',DeuceToSevenTripleDrawEngine],['D02',AceToFiveTripleDrawEngine],['S01',DeuceToSevenSingleDrawEngine]]) {
  const engine=new Engine();
  let state=engine.applyForcedBets(engine.initHand({seatConfig:['HUMAN','CPU'],startingStack:100,dealerIndex:0,structure:{sb:1,bb:2}}));
  check(state,variantId,'forced bets',200);
  for(const [type,label] of [['RAISE','raise'],['RAISE','reraise'],['CALL','call collected']]) {
    const previous=JSON.stringify(state);
    const result=engine.applyBettingAction(state,{seatIndex:state.actingPlayerIndex,type},{withActionState:true});
    assert.equal(JSON.stringify(state),previous,'engine preserves source snapshot');assertions++;
    check(result.actionState,variantId,label+' before automatic collection',200);
    state=result.state;
    check(state,variantId,label+' after transition',200);
  }
  while(state.street==='DRAW') {
    state=engine.applyDrawAction(state,{seatIndex:state.actingPlayerIndex,type:'DRAW',discardIndexes:[]});
    check(state,variantId,'pat draw transition',200);
  }
  state=engine.applyBettingAction(state,{seatIndex:state.actingPlayerIndex,type:'BET'});
  check(state,variantId,'postdraw bet on collected pot',200);
  if(variantId!=='S01') {
    state=engine.applyBettingAction(state,{seatIndex:state.actingPlayerIndex,type:'CALL'});
    check(state,variantId,'postdraw call collected',200);
  }
}

{
  const engine=new DeuceToSevenTripleDrawEngine();
  let state=engine.applyForcedBets(engine.initHand({seatConfig:['HUMAN','CPU','CPU'],startingStack:100,dealerIndex:0,structure:{sb:1,bb:2}}));
  for(const type of ['CALL','FOLD','CHECK']) {
    state=engine.applyBettingAction(state,{seatIndex:state.actingPlayerIndex,type});
    check(state,'D01','three-seat '+type,300);
  }
  assert.equal(buildDrawObservationPayload({state,seatIndex:0,variantId:'D01'}).features.pot,5);assertions++;
}

{
  const state={street:'BET',players:[{stack:90,hand:[],betThisRound:4},{stack:90,hand:[],betThisRound:6}],pots:[{amount:10},{amount:7}]};
  assert.equal(buildDrawObservationPayload({state,seatIndex:0,variantId:'D01'}).features.pot,27);assertions++;
}
console.log(JSON.stringify({head:'bc52b855aed335e1468a5f4b4efffb17c1f373f1',result:'pass',assertions,decisionStates:rows.length,oracle:'initial chips minus remaining stacks before payout',rows,limits:['No ONNX inference, model-strength/chip-EV experiment, browser/physical-device run, or deployment','Controller source/static dispatch reviewed separately; direct Node controller import is unsuitable due existing ONNX WASM loader']},null,2));
