import type {Locale,LocalizedText} from '@hanamesh/api-contracts/catalog/localized';
import {LOCALES,LOCALIZED_SCHEMA_VERSION,LOCALIZED_FALLBACK_LOCALE} from '@hanamesh/api-contracts/catalog/localized';
import type {DiscoveryOverview,DiscoveryReason,DiscoveryFacet} from '@hanamesh/api-contracts/catalog/discovery';
const all:LocalizedText={byLocale:{zh:'文',en:'English',ja:'日','pt-BR':'Texto',es:'Texto',ko:'문',vi:'Chữ',id:'Teks',ru:'Текст'}};
const sparse:LocalizedText={byLocale:{ru:'Текст'}};
const tags:readonly Locale[]=LOCALES;
const versions:readonly ['localized-v2','en']=[LOCALIZED_SCHEMA_VERSION,LOCALIZED_FALLBACK_LOCALE];
// @ts-expect-error map must contain at least one real translation
const empty:LocalizedText={byLocale:{}};
// @ts-expect-error removed top-level three-key shape
const old:LocalizedText={zh:'文',en:'English',ja:'日'};
// @ts-expect-error unknown locale
const unknown:Locale='fr';
// @ts-expect-error only canonical pt-BR
const wrongCase:Locale='pt-br';
// @ts-expect-error extra locale in a literal
const extra:LocalizedText={byLocale:{en:'English',fr:'Non'}};
// @ts-expect-error null translations are not strings
const nullEntry:LocalizedText={byLocale:{en:null}};
// @ts-expect-error explicit undefined is not a real translation
const undefinedEntry:LocalizedText={byLocale:{en:undefined}};
// @ts-expect-error removed declaration; no old-type alias retained
import type {DiscoveryLocalizedText} from '@hanamesh/api-contracts/catalog/discovery';
const overview:DiscoveryOverview={facts:{audience:{value:all,evidence:[]},difficultyReason:{value:null,evidence:[]}}};
// @ts-expect-error OPD2: the card line is the rating card oneLiner; overview has no capability sentence
const removedDoes:DiscoveryOverview={does:sparse,facts:{}};
// @ts-expect-error typed audience cannot accept legacy string value
const badAudience:DiscoveryOverview={facts:{audience:{value:'old',evidence:[]}}};
const reason:DiscoveryReason={text:all,evidence:[]};
const facet:DiscoveryFacet={id:'tools',name:sparse,count:1,capped:false};
// @ts-expect-error facet name is localized
const badFacet:DiscoveryFacet={id:'tools',name:'old',count:1,capped:false};
void [all,sparse,tags,versions,removedDoes,empty,old,unknown,wrongCase,extra,nullEntry,undefinedEntry,overview,badAudience,reason,facet,badFacet];
