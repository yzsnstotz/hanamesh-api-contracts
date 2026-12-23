import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import Ajv from 'ajv/dist/2020.js';
import {LOCALIZED_SCHEMA} from '@hanamesh/api-contracts/catalog/localized';
const file=new URL('../contracts/catalog/discovery/schema.json',import.meta.url);
function schema(){assert.equal(existsSync(file),true,'public discovery schema is shipped');return JSON.parse(readFileSync(file,'utf8'));}
const projection={watermark:null,assessedAt:null,rulesVersion:'hanamesh-initial-v1',projectionAt:null};
const sparse={projection,domainIds:[],subdivisions:[],taxonomyVersion:'hanamesh-discovery-taxonomy-v1',overview:null,score:{checks:['readme','license','scorecard','npmDownloads7d','githubStars','pushedAt'].map((key,i)=>({key,dimension:i<3?'quality':i<5?'popularity':'maintenance',weight:[10,10,10,20,15,35][i],normalized:null,value:null,state:'missing',reason:'not_available'})),status:'insufficient',total:null,scale:100,displayTotal:null,displayScale:10,displayDecimals:1,displayDimensions:{quality:null,popularity:null,maintenance:null},dimensionWeights:{quality:30,popularity:35,maintenance:35},dimensions:{quality:null,popularity:null,maintenance:null},coverage:0,missing:[],evidence:[],rulesVersion:'hanamesh-initial-v1',assessedAt:'2026-11-19T00:00:00.000Z'},trustBadges:[],featured:[],similarGroup:null};
function validate(name,value){const ajv=new Ajv({strict:true});ajv.addSchema(LOCALIZED_SCHEMA);ajv.addSchema(schema(),'discovery');return ajv.compile({$ref:'discovery#/$defs/'+name})(value);}
test('list, search and detail share one discovery DTO; reasons are detail only',()=>{
 assert.equal(validate('listFields',sparse),true);assert.equal(validate('listFields',{...sparse,reasons:[]}),false);
 assert.equal(validate('detailFields',{...sparse,reasons:[]}),true);
 assert.equal(validate('item',{hanaId:'fixture',displayName:'existing catalog field',...sparse}),true);
 assert.equal(validate('item',{hanaId:'fixture',...sparse,reasons:[]}),false);
 assert.equal(validate('detailItem',{hanaId:'fixture',displayName:'existing catalog field',...sparse,reasons:[]}),true);
 assert.equal(validate('page',{items:[{hanaId:'00000000-0000-4000-8000-000000000001',...sparse}],next:null,total:1,capped:false,projection,domains:[],subdivisions:[],phase:'early'}),true);
});
test('unknown score is null, never zero; a scored result requires an actual total',()=>{
 assert.equal(validate('listFields',{...sparse,score:{...sparse.score,total:0}}),false);
 assert.equal(validate('listFields',{...sparse,score:{...sparse.score,status:'scored'}}),false);
 assert.equal(validate('listFields',{...sparse,score:{...sparse.score,status:'scored',total:100,displayTotal:10}}),false);
});
test('overview carries facts only; the card line is the rating card oneLiner (OPD2)',()=>{
 const evidence=[{key:'apiKey',sourceUrl:'https://github.com/example/plugin',observedAt:'2026-11-19T00:00:00Z',quote:'Synthetic fact'}];
 assert.equal(validate('listFields',{...sparse,overview:{facts:{apiKey:{value:false,evidence}}}}),true);
 assert.equal(validate('listFields',{...sparse,overview:{facts:{},does:{byLocale:{en:'Capability'}}}}),false);
 assert.equal(validate('listFields',{...sparse,overview:{facts:{},evidence}}),false);
});
test('every trust badge and similar group carries a checkable source',()=>{
 assert.equal(validate('listFields',{...sparse,trustBadges:[{kind:'official'}]}),false);
 assert.equal(validate('listFields',{...sparse,similarGroup:{id:'g',kind:'fork',members:['a','b']}}),false);
 assert.equal(validate('listFields',{...sparse,similarGroup:{id:'g',kind:'manual',members:['a'],sources:[{sourceUrl:'https://example.invalid/group',observedAt:'2026-11-19T00:00:00Z'}]}}),false);
});
test('R423 pending ratification: projection watermarks and capped counts are explicit public fields',()=>{
 const defs=schema().$defs;assert.equal(typeof defs.projection,'object','SWR metadata is public, never synthesized by consumers');
 assert.ok(defs.page.required.includes('capped'));assert.ok(defs.page.required.includes('projection'));
 assert.equal(validate('projection',{watermark:'42',assessedAt:'2026-11-19T00:00:00.000Z',rulesVersion:'hanamesh-initial-v1',projectionAt:'2026-11-19T00:00:01.000Z'}),true);
 assert.equal(validate('projection',{watermark:null,assessedAt:null,rulesVersion:'hanamesh-initial-v1',projectionAt:null}),true);
 assert.equal(validate('projection',{watermark:'-1',assessedAt:null,rulesVersion:'hanamesh-initial-v1',projectionAt:null}),false);
});

test('list and detail items may carry ranked README screenshots on GitHub image hosting only',()=>{
 const shots=['https://raw.githubusercontent.com/o/r/HEAD/docs/shot.png','https://github.com/user-attachments/assets/0f1e2d3c','https://user-images.githubusercontent.com/1/2.gif'];
 assert.equal(validate('listFields',{...sparse,screenshots:shots}),true);
 assert.equal(validate('detailFields',{...sparse,reasons:[],screenshots:shots}),true);
 assert.equal(validate('listFields',{...sparse,screenshots:Array.from({length:6},(_,i)=>'https://raw.githubusercontent.com/o/r/HEAD/'+i+'.png')}),true);
 for(const invalid of [[],Array.from({length:7},(_,i)=>'https://raw.githubusercontent.com/o/r/HEAD/'+i+'.png'),[shots[0],shots[0]],
  ['http://raw.githubusercontent.com/o/r/HEAD/a.png'],['https://img.shields.io/badge/a.png'],['https://raw.githubusercontent.com/o/r/HEAD/a b.png'],['https://raw.githubusercontent.com/'+'a'.repeat(2048)]])
  assert.equal(validate('listFields',{...sparse,screenshots:invalid}),false,JSON.stringify(invalid));
 const defs=schema().$defs;
 for(const name of ['listFields','item','detailFields','detailItem'])assert.deepEqual(defs[name].properties.screenshots,{$ref:'#/$defs/screenshots'});
});

test('list and detail items may carry the DSH host requirement declarations, never a verdict',()=>{
 const engine={basis:'manifest',requirement:'>=0.2.0-0',declarations:[{kind:'engine',range:'>=0.2.0-0'}]};
 const peers={basis:'manifest',requirement:'^0.2.0 ∩ ^0.2.1',declarations:[{kind:'peer',package:'@deepseek-ai/dsh',range:'^0.2.0'},{kind:'dependency',package:'@deepseek-ai/dsh-settings',range:'^0.2.1'}]};
 const undeclared={basis:'undeclared',requirement:null,declarations:[]};
 for(const value of [engine,peers,undeclared]){assert.equal(validate('listFields',{...sparse,hostRequirement:value}),true,JSON.stringify(value));assert.equal(validate('detailFields',{...sparse,reasons:[],hostRequirement:value}),true);}
 for(const invalid of [{...engine,status:'compatible'},{...engine,basis:'unavailable'},{...peers,declarations:[{kind:'peer',package:'cordis',range:'^4'}]},{...engine,declarations:[{kind:'engine',range:''}]},(({requirement,...rest})=>rest)(engine)])
  assert.equal(validate('listFields',{...sparse,hostRequirement:invalid}),false,JSON.stringify(invalid));
 const defs=schema().$defs;
 for(const name of ['listFields','item','detailFields','detailItem'])assert.deepEqual(defs[name].properties.hostRequirement,{$ref:'#/$defs/hostRequirement'});
});
test('a delisting reason and unverified npm packages are detail only, and one reason is public',()=>{
 const card={hanaId:'fixture',...sparse},detail={...card,reasons:[]},gone={listingStatus:'delisted',delistedReason:'repository-unavailable'};
 assert.equal(validate('detailItem',{...detail,...gone}),true);
 assert.equal(validate('detailItem',{...detail,listingStatus:'delisted'}),true,'any other delisting states no reason');
 for(const wrong of [{...gone,delistedReason:'security'},{delistedReason:'repository-unavailable'},{...gone,canonicalHanaId:'other'}])assert.equal(validate('detailItem',{...detail,...wrong}),false);
 assert.equal(validate('detailItem',{...detail,unverifiedNpmPackages:['@acme/tool']}),true);
 for(const wrong of [[],['a','a'],[''],'a'])assert.equal(validate('detailItem',{...detail,unverifiedNpmPackages:wrong}),false);
 for(const extra of [gone,{unverifiedNpmPackages:['@acme/tool']}])assert.equal(validate('item',{...card,...extra}),false);
});
