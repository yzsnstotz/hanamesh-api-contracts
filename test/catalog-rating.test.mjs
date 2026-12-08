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
const levels = {problem:2,completeness:3,uniqueness:1,bestInDomain:false};
const base = {
  language:'zh', repository:'example/plugin', directory:'', revision:'a'.repeat(40),
  overview:{what:'插件',helps:'整理笔记',howToStart:'在市场安装',who:'笔记用户'},
  oneLiner:'整理笔记', shortReason:'想整理笔记的人用得上，装好就能用', unratedReason:null,
  popularity:{stars:0,downloads30d:null,pushedAt:null},
  recommendation:'适合整理资料', cautions:['先备份'], verdict:'装好后就可以整理笔记。',
  evidence:['usefulness','onboarding','documentation','safety'].map(section=>({section,point:'安装说明',sources:[{
    path:'README.md',lines:'3-4',quote:'Installation',
    url:'https://github.com/example/plugin/blob/'+ 'a'.repeat(40) +'/README.md#L3-L4'
  }]})),
  basisNote:null
};
// SCI1 (owner 12-08): the import is card v3 only; a stored v2 card stays readable on the detail.
const useful = {score:7.5,noEffect:false,reason:'常见问题，能闭环。'};
const card = {version:3,...base,
  dimensions:{usefulness:useful,onboarding:dimension,documentation:{...dimension,score:0},maintenance:dimension,safety:{...dimension,score:5.5},popularity:{...dimension,score:0}},
  domain:{primary:'setup',secondary:'code',relevance:'high',subcategory:'plugins-environment'},displayScale:'scr8-s50-v21-20261208'};
const stored = {version:2,...base,
  dimensions:{usefulness:{levels,reason:'常见问题，能闭环。'},onboarding:dimension,documentation:dimension,maintenance:dimension,safety:{...dimension,score:null},popularity:{...dimension,score:0}}};
const reasons = Object.fromEntries(Object.entries(card.dimensions).map(([key,value])=>[key,{reason:value.reason+' (en)'}]));
const texts = {
  overview:{what:'Plugin',helps:'Organizes notes',howToStart:'Install from the market',who:'Note takers'},
  oneLiner:'Organizes notes', shortReason:'Useful for anyone organizing notes; works right after install', unratedReason:null, dimensions:reasons,
  recommendation:'Good for notes', cautions:['Back up first'], verdict:'Install it to organize notes.',
  evidence:card.evidence.map(()=>({point:'Install guide'})), basisNote:null
};
const rating = {...card,total:6.2,translations:{en:texts}};
const storedRating = {...stored,dimensions:{...stored.dimensions,usefulness:{...stored.dimensions.usefulness,score:7}},total:7.6,translations:{en:texts}};
const domain = value=>({...card,domain:{...card.domain,...value}});

test('the rating card v3 has checklist scores, a no-effect flag, its domain, the display scale and no model total',()=>{
  assert.equal(valid('ratingCard')(card),true);
  assert.equal(valid('ratingCard')({...card,language:'en'}),true);
  assert.equal(valid('ratingCard')(domain({primary:'finance',secondary:null,relevance:'medium',subcategory:null})),true);
  for(const invalid of [
    stored,
    {...card,version:2},
    {...card,total:8},
    {...card,language:'fr'},
    {...card,cautions:['一','二','三','四']},
    {...card,evidence:[{...card.evidence[0],sources:[{...card.evidence[0].sources[0],url:'javascript:alert(1)'}]}]},
    {...card,dimensions:{...card.dimensions,safety:{score:11,reason:'超出'}}},
    {...card,dimensions:{...card.dimensions,safety:{score:null,reason:'没有'}}},
    {...card,dimensions:{...card.dimensions,usefulness:{...useful,score:null}}},
    {...card,dimensions:{...card.dimensions,usefulness:{score:7,reason:'缺 noEffect'}}},
    {...card,dimensions:{...card.dimensions,usefulness:{...useful,levels}}},
    {...card,dimensions:{...card.dimensions,onboarding:{...dimension,score:null}}},
    {...card,dimensions:(({usefulness,...rest})=>rest)(card.dimensions)},
    (({domain,...rest})=>rest)(card),
    (({displayScale,...rest})=>rest)(card),
    {...card,displayScale:'other'},
    domain({primary:'tools'}),domain({relevance:'高'}),domain({subcategory:null}),domain({primary:'office'}),
    domain({primary:'office',subcategory:null,secondary:'blog'}),
    {...card,requestId:'private'},
    {...card,shortReason:'一'.repeat(41)},
    (({shortReason,...rest})=>rest)(card),
  ]) assert.equal(valid('ratingCard')(invalid),false,JSON.stringify(invalid));
  const unrated={...card,unratedReason:'没有安装说明',dimensions:{...card.dimensions,usefulness:{...useful,score:null}}};
  assert.equal(valid('ratingCard')(unrated),true);
});

test('the detail rating carries the platform total and per-locale translations',()=>{
  assert.equal(valid('detailItem')(detail),true);
  assert.equal(valid('detailItem')({...detail,rating}),true);
  assert.equal(valid('item')({...detail,rating}),false);
  assert.equal(valid('rating')({...rating,translations:{}}),true);
  assert.equal(valid('rating')({...rating,total:null,unratedReason:'没有安装说明',translations:{}}),true);
  // A stored v2 card is still readable; v2 and v3 fields never mix.
  assert.equal(valid('detailItem')({...detail,rating:storedRating}),true);
  for(const invalid of [{...storedRating,domain:card.domain},{...storedRating,displayScale:card.displayScale},
    {...rating,dimensions:{...rating.dimensions,usefulness:{...useful,levels}}},(({domain,...rest})=>rest)(rating),
    {...storedRating,dimensions:{...storedRating.dimensions,usefulness:{score:7,reason:'r'}}}])
    assert.equal(valid('rating')(invalid),false,JSON.stringify(invalid));
  for(const invalid of [
    {...rating,total:null},
    {...rating,unratedReason:'没有安装说明'},
    (({translations,...rest})=>rest)(rating),
    {...rating,translations:{fr:texts}},
    {...storedRating,dimensions:stored.dimensions},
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

test('list items may carry the rating summary with the platform total and translated short texts',()=>{
  const summary={language:'zh',total:7.6,oneLiner:'整理笔记',shortReason:'想整理笔记的人用得上',recommendation:'适合整理资料',unratedReason:null,
    translations:{en:{oneLiner:'Organizes notes',shortReason:'Useful for note takers',recommendation:'Good for notes',unratedReason:null}}};
  assert.equal(valid('ratingSummary')(summary),true);
  assert.equal(valid('ratingSummary')({...summary,total:null,unratedReason:'资料不足'}),true);
  assert.equal(valid('detailItem')({...detail,rating,ratingSummary:summary}),true);
  assert.equal(valid('item')({...detail,reasons:undefined,ratingSummary:summary}),valid('item')({...detail,reasons:undefined}));
  for(const invalid of [{...summary,cautions:[]},{...summary,translations:{fr:summary.translations.en}},(({translations,...rest})=>rest)(summary)])
    assert.equal(valid('ratingSummary')(invalid),false,JSON.stringify(invalid));
});
