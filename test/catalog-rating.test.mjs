import test from 'node:test';
import assert from 'node:assert/strict';
import Ajv from 'ajv/dist/2020.js';
import {DISCOVERY_SCHEMA} from '@hanamesh/api-contracts/catalog/discovery';
import {LOCALIZED_SCHEMA} from '@hanamesh/api-contracts/catalog/localized';
import detail from './fixtures/catalog-discovery/detail.json' with {type:'json'};

const ajv = new Ajv({strict:true});
ajv.addSchema(LOCALIZED_SCHEMA);
ajv.addSchema(DISCOVERY_SCHEMA);
const valid = name => ajv.getSchema(DISCOVERY_SCHEMA.$id+'#/$defs/'+name);
const dimension = {score:8,reason:'装好就能用。'};
const card = {
  version:2, language:'zh', repository:'example/plugin', directory:'', revision:'a'.repeat(40),
  overview:{what:'插件',helps:'整理笔记',howToStart:'在市场安装',who:'笔记用户'},
  oneLiner:'整理笔记', unratedReason:null,
  dimensions:{usefulness:dimension,onboarding:dimension,documentation:dimension,maintenance:dimension,safety:{...dimension,score:null},popularity:{...dimension,score:0}},
  popularity:{stars:0,downloads30d:null,pushedAt:null},
  recommendation:'适合整理资料', cautions:['先备份'], verdict:'装好后就可以整理笔记。',
  evidence:['usefulness','onboarding','documentation'].map(section=>({section,point:'安装说明',sources:[{
    path:'README.md',lines:'3-4',quote:'Installation',
    url:'https://github.com/example/plugin/blob/'+ 'a'.repeat(40) +'/README.md#L3-L4'
  }]})),
  basisNote:null
};
const reasons = Object.fromEntries(Object.entries(card.dimensions).map(([key,value])=>[key,{reason:value.reason+' (en)'}]));
const texts = {
  overview:{what:'Plugin',helps:'Organizes notes',howToStart:'Install from the market',who:'Note takers'},
  oneLiner:'Organizes notes', unratedReason:null, dimensions:reasons,
  recommendation:'Good for notes', cautions:['Back up first'], verdict:'Install it to organize notes.',
  evidence:card.evidence.map(()=>({point:'Install guide'})), basisNote:null
};
const rating = {...card,total:8,translations:{en:texts}};

test('the rating card has six dimensions, a source language and no model total',()=>{
  assert.equal(valid('ratingCard')(card),true);
  assert.equal(valid('ratingCard')({...card,language:'en'}),true);
  for(const invalid of [
    {...card,version:1},
    {...card,total:8},
    {...card,language:'fr'},
    {...card,cautions:['一','二','三','四']},
    {...card,evidence:[{...card.evidence[0],sources:[{...card.evidence[0].sources[0],url:'javascript:alert(1)'}]}]},
    {...card,dimensions:{...card.dimensions,safety:{score:0,reason:'零分'}}},
    {...card,dimensions:{...card.dimensions,usefulness:{...dimension,score:null}}},
    {...card,dimensions:{...card.dimensions,onboarding:{...dimension,score:null}}},
    {...card,dimensions:(({usefulness,...rest})=>rest)(card.dimensions)},
    {...card,requestId:'private'},
  ]) assert.equal(valid('ratingCard')(invalid),false,JSON.stringify(invalid));
  const unrated={...card,unratedReason:'没有安装说明',dimensions:{...card.dimensions,usefulness:{...dimension,score:null}}};
  assert.equal(valid('ratingCard')(unrated),true);
});

test('the detail rating carries the platform total and per-locale translations',()=>{
  assert.equal(valid('detailItem')(detail),true);
  assert.equal(valid('detailItem')({...detail,rating}),true);
  assert.equal(valid('item')({...detail,rating}),false);
  assert.equal(valid('rating')({...rating,translations:{}}),true);
  assert.equal(valid('rating')({...rating,total:null,unratedReason:'没有安装说明',translations:{}}),true);
  for(const invalid of [
    {...rating,total:null},
    {...rating,unratedReason:'没有安装说明'},
    (({translations,...rest})=>rest)(rating),
    {...rating,translations:{fr:texts}},
    {...rating,translations:{en:{...texts,evidence:[{point:'x',quote:'y'}]}}},
    {...rating,translations:{en:{...texts,dimensions:(({usefulness,...rest})=>rest)(reasons)}}},
  ]) assert.equal(valid('rating')(invalid),false,JSON.stringify(invalid));
});

test('the bounded import batch has a closed envelope, carries cards and requires UUIDs',()=>{
  const batch={key:'scb5-fixture',items:[{hanaId:'00000000-0000-4000-8000-000000000001',rating:card}]};
  assert.equal(valid('ratingBatch')(batch),true);
  assert.equal(valid('ratingBatch')({...batch,items:[{...batch.items[0],rating}]}),false);
  assert.equal(valid('ratingBatch')({...batch,items:[]}),false);
  assert.equal(valid('ratingBatch')({...batch,items:[{hanaId:'wrong',rating:card}]}),false);
  assert.equal(valid('ratingBatch')({...batch,debug:true}),false);
});
