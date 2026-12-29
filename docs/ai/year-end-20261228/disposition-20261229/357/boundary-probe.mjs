import assert from 'node:assert/strict';
import {compareBadugiFinalBet} from '/Users/koki/Documents/Codex/Worktrees/badugi-app/mgx-pr357-integration-20261229/src/ui/tools/badugiEquity.js';
import {evaluateBadugi} from '/Users/koki/Documents/Codex/Worktrees/badugi-app/mgx-pr357-integration-20261229/src/games/badugi/utils/badugiEvaluator.js';
import {evaluateFinalDraw} from '/Users/koki/Documents/Codex/Worktrees/badugi-app/mgx-pr357-integration-20261229/src/ui/personalResults/badugiFinalDraw.js';
let checks=0;
for(const [rank,label] of [[8,'8'],[9,'9'],[10,'10'],[11,'J'],[12,'Q'],[13,'K']]) {
 const hands=[['AS','2H','3D','4C'],['5S','6H','7D',label+'C']];
 assert.equal(evaluateBadugi(hands[1]).kicker,rank-1); checks++;
 for(let limit=0;limit<=13;limit++) {
  const evaluate=(lead,call)=>compareBadugiFinalBet({hands,remainingDraws:0,settings:{pot:20,bet:10,lead,call}}).actions[0];
  assert.equal(evaluate(limit,0).terminal.leadWeight,rank<=limit?1:0);checks++;
  assert.equal(evaluate(0,limit).ev,rank<=limit?30:20);checks++;
 }
}
const x=evaluateFinalDraw({cards:['AS','3H','5D','10C'],pot:3,range:'balanced',opponentDraw:0,knownDead:['7H','4D']});
assert.ok(Math.abs(x.actions.find(a=>a.id==='pat').ev-1.5)<1e-10);checks++;
console.log(JSON.stringify({target:'d1290f8455bdbc5ae5ee9c42865b86eab3d9675b',result:'PASS',assertions:checks,scope:'deterministic hypothetical rank-unit fixtures only; no strategy qualification, model, research or heldout evaluation'}));
