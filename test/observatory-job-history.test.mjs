import test from 'node:test';
import assert from 'node:assert/strict';
import Ajv from 'ajv';
import {OBSERVATORY_SCHEMA,OBSERVATORY_CONTRIBUTION_SCHEMA} from '@hanamesh/api-contracts/ops/observatory';
const validate=new Ajv({strict:true}).compile(OBSERVATORY_SCHEMA),at='2026-11-19T00:00:00.000Z';
const validateContribution=new Ajv({strict:true}).compile(OBSERVATORY_CONTRIBUTION_SCHEMA);
const source={module:'host',port:'readJobResultHistory',definition:'Persisted Host results, per instance/module/job; window clipped to coverage',asOf:at};
const result={eventId:'00000000-0000-4000-8000-000000000001',sequence:'1',runId:'fixture-run',outcome:'failed',recordedAt:at,persistedAt:at,code:'FIXTURE_FAILED',reason:null,reports:[{kind:'failed',receivedAt:at,code:'FIXTURE_FAILED',reason:null}]};
const job={instanceId:'fixture-a',moduleId:'fixture',jobName:'sweep',healthIntervalMs:60000,availability:'available',source,coverageStartedAt:at,status:'failed',lastSuccessAt:null,lastFailureAt:at,latestResult:'failed',latestResultAt:at,failures:1,failureWindow:{from:at,to:'2026-11-20T00:00:00.000Z'},paused:null,reason:'FIXTURE_FAILED',results:[result]};
const body=()=>({schemaVersion:1,timezone:'UTC',generatedAt:at,income:[],spending:[],people:[],parameters:[],health:[{id:'host.jobs',source,availability:'available',value:{status:'unknown',lastSuccessAt:null,failures:null,failureWindow:null,paused:null,reason:null,attention:'unknown',jobHistory:{instanceId:'fixture-a',jobs:[structuredClone(job)]}}}]});
test('N9 per-job health preserves genuine timestamps, bounded results and separate raw report receipts',()=>{assert.equal(validate(body()),true,JSON.stringify(validate.errors));});
test('N9 missing history is pending/unknown, with null timestamps and failure count',()=>{const v=body(),j=v.health[0].value.jobHistory.jobs[0];j.source={...j.source,asOf:null};Object.assign(j,{availability:'pending',status:'unknown',lastFailureAt:null,latestResult:null,latestResultAt:null,coverageStartedAt:null,failures:null,failureWindow:null,results:[],reason:'JOB_HISTORY_NOT_RECORDED'});assert.equal(validate(v),true,JSON.stringify(validate.errors));});
test('N9 rejects exception payloads and unbounded result lists',()=>{for(const change of [j=>{j.results[0].stack='PRIVATE';},j=>{j.results=Array.from({length:101},()=>result);},j=>{j.results[0].outcome='progress';},j=>{j.results[0].reports[0].prompt='PRIVATE';}]){const v=body();change(v.health[0].value.jobHistory.jobs[0]);assert.equal(validate(v),false);}});

test('N9 cron jobs preserve exact public identity and schedule without inventing a health interval',()=>{const v=body(),j=v.health[0].value.jobHistory.jobs[0];Object.assign(j,{jobName:'search_miss_weekly',healthIntervalMs:null,status:'unknown',declaration:{tags:[],resources:[],schedule:{pattern:'0 2 * * 1',start:'scheduled',healthIntervalMs:null,options:{protect:true,timezone:'UTC'}}}});assert.equal(validate(v),true,JSON.stringify(validate.errors));j.healthIntervalMs=0;assert.equal(validate(v),false);});
test('both Observatory schemas accept the four job resources and reject unknown or oversized resource lists',()=>{
 const v=body(),declaration={tags:[],resources:['db','rpc','ai','heavy']};
 v.health[0].value.jobHistory.jobs[0].declaration=declaration;
 const contribution={module:'host',income:[],spending:[],people:[],parameters:[],health:v.health};
 for(const [verify,payload] of [[validate,v],[validateContribution,contribution]]){
  declaration.resources=['db','rpc','ai','heavy'];
  assert.equal(verify(payload),true,JSON.stringify(verify.errors));
  declaration.resources=['db','unknown'];
  assert.equal(verify(payload),false);
  declaration.resources=['db','rpc','ai','heavy','db'];
  assert.equal(verify(payload),false);
 }
});
test('OPX2 a job carries its module-declared name in all nine site languages, or none when recorded before',()=>{const v=body(),j=v.health[0].value.jobHistory.jobs[0];const name={zh:'语义向量同步',en:'Semantic vector sync',ja:'セマンティックベクトルの同期','pt-BR':'Sincronização de vetores semânticos',es:'Sincronización de vectores semánticos',ko:'시맨틱 벡터 동기화',vi:'Đồng bộ vector ngữ nghĩa',id:'Sinkronisasi vektor semantik',ru:'Синхронизация семантических векторов'};
 j.declaration={tags:[],resources:['db'],displayName:name};assert.equal(validate(v),true,JSON.stringify(validate.errors));
 j.declaration={tags:[],resources:['db']};assert.equal(validate(v),true,JSON.stringify(validate.errors));
 const {ru,...eight}=name;j.declaration={tags:[],resources:['db'],displayName:eight};assert.equal(validate(v),false);
 j.declaration={tags:[],resources:['db'],displayName:{...name,fr:'x'}};assert.equal(validate(v),false);
 j.declaration={tags:[],resources:['db'],displayName:{...name,en:''}};assert.equal(validate(v),false);});
