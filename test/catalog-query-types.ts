import {CATALOG_QUERY_SCHEMA,CATALOG_QUERY_SORTS,decodeCatalogQueryParams,encodeCatalogQueryParams,type CatalogQuery,type CatalogQueryPage,type CatalogLoggedPage,type CatalogQueryNames} from '@hanamesh/api-contracts/catalog/query';
const q:CatalogQuery={q:'git',searchMode:'hybrid',sort:'relevance',official:true,categories:['git','office'],claim:'claimed',source:'awesome',channel:'claude',repo:'owner/repo',domain:'code',limit:20};
const page:CatalogQueryPage={items:[],total:0,capped:false,facets:{all:0,categories:[],sources:[],channels:[],domains:[],subdivisions:[]},nextCursor:null,snapshot:'fixture',policyVersion:2,searchMode:'keyword',indexReady:true,directoryReady:true,rankingReady:false,rankingVersion:null};
const {directoryReady, ...withoutDirectoryReady}=page;
const {rankingReady, ...withoutRankingReady}=page;
const {rankingVersion, ...withoutRankingVersion}=page;
// @ts-expect-error every catalog page declares whether the directory is ready
const missingDirectoryReady:CatalogQueryPage=withoutDirectoryReady;
// @ts-expect-error every catalog page declares whether ranking is ready
const missingRankingReady:CatalogQueryPage=withoutRankingReady;
// @ts-expect-error an unknown ranking version is explicit null
const missingRankingVersion:CatalogQueryPage=withoutRankingVersion;
const logged:CatalogLoggedPage={page,searchId:null,semanticNotice:null};
// @ts-expect-error unified selection has no arbitrary old sort alias
const invalidSort:CatalogQuery={...q,sort:'authority'};
// @ts-expect-error a rank is part of the public per-result contract
const invalidItem:CatalogQueryPage['items'][number]={hanaId:'id',tier:1,matchKind:'meaning',authority:0,authorityVersion:null,stars:null,npmDownloads30d:null,updatedAt:'now'};
void [CATALOG_QUERY_SCHEMA,CATALOG_QUERY_SORTS,q,page,logged,invalidSort,invalidItem,
 directoryReady,rankingReady,rankingVersion,missingDirectoryReady,missingRankingReady,missingRankingVersion];

const names:CatalogQueryNames={items:[{hanaId:'id',name:'Fixture',rank:21}],nextCursor:null};
// @ts-expect-error suggestions expose the same provider rank; callers never invent it
const missingNamesRank:CatalogQueryNames={items:[{hanaId:'id',name:'Fixture'}],nextCursor:null};
void [names,missingNamesRank];

const ownershipScope:CatalogQuery={...q,repoOwner:['Personal','Admin-Org','Managed_CODE']};
// @ts-expect-error owner selectors are a bounded list, not a single repository/string
const scalarOwner:CatalogQuery={...q,repoOwner:'owner'};
void [ownershipScope,scalarOwner];

const liveRequest=decodeCatalogQueryParams(encodeCatalogQueryParams(q,{claimStatus:'live'}));
const liveClaimMode:'live'|undefined=liveRequest.claimStatus;
// @ts-expect-error only live is accepted as an explicit transport mode
encodeCatalogQueryParams(q,{claimStatus:'cached'});
// @ts-expect-error provider queries cannot select live Claim
const providerClaimStatus:CatalogQuery={...q,claimStatus:'live'};
void [liveClaimMode,providerClaimStatus];

const detailSignals:import('@hanamesh/api-contracts/catalog/query').CatalogDetailSignals={stars:null,npmDownloads30d:100,storeInstalls30d:null,checkedAt:'2026-11-27T07:20:00Z',unknownReasons:{stars:'not_observed',storeInstalls30d:'history_unavailable'}};
void detailSignals;
import type {CatalogHttpCard} from '@hanamesh/api-contracts/catalog/query';
declare const card: CatalogHttpCard;
const hanameshOfficial: boolean = card.hanameshOfficial;
void hanameshOfficial;
// @ts-expect-error the Indexer always emits the HanaMesh-channel official fact
const missing: CatalogHttpCard = {...card, hanameshOfficial: undefined};
void missing;
