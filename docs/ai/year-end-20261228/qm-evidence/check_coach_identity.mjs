import { evaluateCoachQuality } from './coachQualityGate.mjs';
const request={variantId:'badugi',playerCount:6,betting:'fixed-limit',mode:'cash',street:'draw2',action:'pat'};
const candidate={schemaVersion:1,modelVersion:'synthetic',evaluatorVersion:'synthetic',implementer:'builder',
evidence:{path:'synthetic-only.json',sha256:'a'.repeat(64)},evidenceVerified:true,
scope:{variantId:'badugi',playerCounts:[6],betting:['fixed-limit'],modes:['cash'],streets:['draw2'],actions:['pat']},
checks:Object.fromEntries(['runtimeSemantics','legalActions','noPrivateInformation','heldoutSeparation','baselineCompatibility','replayLinkage','abstention','rollback'].map(k=>[k,true])),
quality:{heldoutDecisions:200,acceptableActionAgreementLower95:.96,expectedCalibrationError:.08,majorIncorrectAdvice:0,explanationGroundingRate:1},
independentReview:{status:'approved',reviewer:'builder ',reviewerType:'human',evidence:{path:'synthetic-review.json',sha256:'b'.repeat(64)}},
confidence:'Medium Confidence',baselineType:'validated-empirical'};
const result = evaluateCoachQuality(candidate,request);
console.log(JSON.stringify({head:'d5103943efe2ab5975d225298d23c43f3cbe3071',case:'reviewer equals implementer after trim',expectedEligible:false,actual:result,syntheticOnly:true},null,2));
if(result.eligible) process.exitCode=1;
