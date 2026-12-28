import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import * as timing from 'file:///Users/koki/Documents/Codex/Worktrees/badugi-app/mgx-mtt-wait-preparation-20261228/src/ui/utils/npcAutoActionTiming.js';
const cwd='/Users/koki/Documents/Codex/Worktrees/badugi-app/mgx-mtt-wait-preparation-20261228';
const base='43959429993f9d6cc7a1c6369b1b185a37852d55';
const head='69ab348dd6f7cf7d0cf5b94d72972f9506098ed5';
let assertions=0;
function eq(actual,expected,label){assert.equal(actual,expected,label);assertions++;}
eq(execFileSync('git',['rev-parse','HEAD'],{cwd,encoding:'utf8'}).trim(),head,'pinned head');
const source=readFileSync(cwd+'/src/ui/App.jsx','utf8');
const original=execFileSync('git',['show',base+':src/ui/App.jsx'],{cwd,encoding:'utf8'});
const beforeImport='import { BOARD_NPC_AUTO_ACTION_DELAY_MS, NPC_AUTO_ACTION_DELAY_MS, runNpcDrawAllInAutoFastPath } from "./utils/npcAutoActionTiming.js";';
const afterImport='import { BOARD_NPC_AUTO_ACTION_DELAY_MS, npcAutoActionDelayMs, runNpcDrawAllInAutoFastPath } from "./utils/npcAutoActionTiming.js";';
const afterDelay='}, npcAutoActionDelayMs({ isTournament }));';
eq(source.split(afterDelay).length-1,1,'one delay call changed');
eq(source.replace(afterImport,beforeImport).replace(afterDelay,'}, NPC_AUTO_ACTION_DELAY_MS);'),original,
   'complete App equality after reversing exactly the import and timer delay expression');
eq(timing.npcAutoActionDelayMs(),450,'omitted mode keeps Cash');
eq(timing.npcAutoActionDelayMs({}),450,'empty options keep Cash');
eq(timing.npcAutoActionDelayMs({isTournament:false}),450,'Cash keeps 450ms');
eq(timing.npcAutoActionDelayMs({isTournament:true}),180,'MTT chooses 180ms');
eq(timing.BOARD_NPC_AUTO_ACTION_DELAY_MS,380,'Board delay stays 380ms');
eq(timing.NPC_AUTO_ACTION_DELAY_MS,450,'Cash constant stays 450ms');
const oldTiming=execFileSync('git',['show',base+':src/ui/utils/npcAutoActionTiming.js'],{cwd,encoding:'utf8'});
const newTiming=readFileSync(cwd+'/src/ui/utils/npcAutoActionTiming.js','utf8');
const marker='export function shouldBypassNpcDrawAllInAutoDelay';
eq(newTiming.slice(newTiming.indexOf(marker)),oldTiming.slice(oldTiming.indexOf(marker)),
   'complete existing all-in and hero fast-path source unchanged');
let calls=0;
eq(timing.runNpcDrawAllInAutoFastPath({phase:'DRAW',seatIndex:2,player:{allIn:true,stack:0},autoResolveCpuDrawIfNeeded:()=>{calls++;}}),true,'NPC draw fast-path remains immediate');
eq(calls,1,'exactly one fast-path callback');
eq(timing.runNpcDrawAllInAutoFastPath({phase:'DRAW',seatIndex:0,player:{allIn:true,stack:0},autoResolveCpuDrawIfNeeded:()=>{calls++;}}),false,'Hero action remains manual');
eq(calls,1,'Hero fast-path never invoked');
eq(timing.runNpcDrawAllInAutoFastPath({phase:'BET',seatIndex:2,player:{allIn:true,stack:0},autoResolveCpuDrawIfNeeded:()=>{calls++;}}),false,'BET all-in branch unchanged');
eq(calls,1,'no BET draw callback');
console.log(JSON.stringify({head,base,result:'pass',assertions,scope:'source-equivalence and timing selection, not full App/browser effect execution',verified:['App callback/cleanup/dependencies/actor guards identical after reverting only delay and import','Cash450/Board380/MTT180','NPC all-in DRAW immediate; Hero and BET unchanged'],limits:['No physical-device readability claim','No public URL/browser action','No exact-head CI/security result','The measurement script defaults to the public URL; callers must explicitly choose the authorized local URL for this run']},null,2));
