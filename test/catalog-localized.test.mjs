import test from 'node:test';
import assert from 'node:assert/strict';
import Ajv from 'ajv/dist/2020.js';
import * as localized from '@hanamesh/api-contracts/catalog/localized';
import {LOCALIZED_SCHEMA, LOCALIZED_SCHEMA_VERSION, LOCALES, LOCALIZED_FALLBACK_LOCALE} from '@hanamesh/api-contracts/catalog/localized';
import {DISCOVERY_SCHEMA} from '@hanamesh/api-contracts/catalog/discovery';
import jsonSchema from '@hanamesh/api-contracts/catalog/localized/schema.json' with {type:'json'};
const ajv=new Ajv({strict:true});
ajv.addSchema(LOCALIZED_SCHEMA);ajv.addSchema(DISCOVERY_SCHEMA);
const validate=ajv.getSchema(LOCALIZED_SCHEMA.$id);
const locale=ajv.compile({$ref:LOCALIZED_SCHEMA.$id+'#/$defs/locale'});
const definition=name=>ajv.compile({$ref:DISCOVERY_SCHEMA.$id+'#/$defs/'+name});
const evidence=[{key:'audience',sourceUrl:'https://example.invalid/source',observedAt:'2026-11-20T00:00:00Z',quote:'Source stays unchanged'}];
const texts={zh:'搜索代码',en:'Search code',ja:'コードを検索','pt-BR':'Pesquisar código',es:'Buscar código',ko:'코드 검색',vi:'Tìm kiếm mã',id:'Cari kode',ru:'Поиск кода'};

test('shared exports freeze nine canonical tags and the schema version',()=>{
 assert.deepEqual(LOCALES,['zh','en','ja','pt-BR','es','ko','vi','id','ru']);
 assert.equal(LOCALIZED_SCHEMA_VERSION,'localized-v2');
 assert.equal(LOCALIZED_FALLBACK_LOCALE,'en');
 assert.deepEqual(jsonSchema,LOCALIZED_SCHEMA);
 assert.deepEqual(LOCALIZED_SCHEMA.$defs.locale.enum,LOCALES);
 assert.deepEqual(Object.keys(LOCALIZED_SCHEMA.$defs.localizedText.properties.byLocale.properties),LOCALES);
 for(const lang of LOCALES)assert.equal(locale(lang),true);
 for(const invalid of ['pt','pt-br','en-US','fr','EN','',null,1])assert.equal(locale(invalid),false);
 assert.equal(Object.isFrozen(LOCALES),true);
 // OPD2: the card line is the rating card oneLiner; the old capability sentence and its limits are gone.
 assert.equal('does' in LOCALIZED_SCHEMA.$defs,false);assert.equal('DOES_LIMITS' in localized,false);assert.equal('DOES_LIMITS_VERSION' in localized,false);
});

test('nine-language and sparse fixtures validate; missing English is a real missing translation',()=>{
 assert.equal(validate({byLocale:texts}),true);
 for(const lang of LOCALES)assert.equal(validate({byLocale:{[lang]:texts[lang]}}),true);
 assert.equal(validate({byLocale:{ru:''}}),true,'existing empty-string semantics are unchanged');
 assert.equal(validate({byLocale:{en:'x'.repeat(1000)}}),true,'no invented generic-text cap');
});

test('old shapes, empty maps, null translations, bad types and unknown tags are rejected',()=>{
 const invalid=[null,{},[],{zh:'中',en:'English',ja:'日'},{byLocale:{}},{byLocale:null},{byLocale:[]},{byLocale:'en'},
  {byLocale:{en:null}},JSON.parse(JSON.stringify({byLocale:{en:undefined}})),{byLocale:{en:42}},{byLocale:{en:false}},{byLocale:{en:{}}},
  {byLocale:{en:['a']}},{byLocale:{en:'ok'},source:'English'},{byLocale:{en:'ok'},zh:'旧'},
  {byLocale:{en:'ok',fr:'Non'}},{byLocale:{'pt-br':'não'}},{byLocale:{pt:'não'}}];
 for(const value of invalid)assert.equal(validate(value),false,JSON.stringify(value));
});

test('discovery references shared textual facts and reason shapes; null facts preserve evidence rules',()=>{
 const overview=definition('overview'),reason=definition('reason');
 for(const lang of LOCALES){
  const text={byLocale:{[lang]:texts[lang]}};
  assert.equal(overview({facts:{audience:{value:text,evidence},difficultyReason:{value:text,evidence}}}),true);
  assert.equal(reason({text,evidence}),true);
 }
 assert.equal(overview({facts:{audience:{value:null,evidence:[]}}}),true);
 assert.equal(overview({facts:{audience:{value:null,evidence}}}),false);
 for(const removed of [{does:{byLocale:{en:'Search code'}}},{does:null},{evidence}])assert.equal(overview({facts:{},...removed}),false,JSON.stringify(removed));
 for(const old of [{zh:'中',en:'English',ja:'日'},'legacy string',{byLocale:{}}]){
  for(const field of ['audience','difficultyReason'])assert.equal(overview({facts:{[field]:{value:old,evidence}}}),false);
  assert.equal(reason({text:old,evidence}),false);
 }
 assert.equal(reason({text:{byLocale:texts},evidence:[]}),false);
});

test('every page and directory facet name requires shared LocalizedText',()=>{
 let count=0;
 function walk(node){
  if(!node||typeof node!=='object')return;
  if(node.properties?.name){
   count++;assert.deepEqual(node.properties.name,{$ref:LOCALIZED_SCHEMA.$id});
   const check=ajv.compile(node.properties.name);
   assert.equal(check({byLocale:texts}),true);assert.equal(check('old name'),false);assert.equal(check({zh:'中',en:'English',ja:'日'}),false);
  }
  for(const child of Object.values(node))walk(child);
 }
 walk(DISCOVERY_SCHEMA);assert.equal(count,4,'page domain/subdivision and directory domain/subdivision');
});
