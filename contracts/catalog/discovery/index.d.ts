import type {Locale,LocalizedText} from '@hanamesh/api-contracts/catalog/localized';
export declare const DISCOVERY_SCHEMA: object;
export declare const DISCOVERY_RULES_VERSION: 'hanamesh-initial-v1';
export declare const DISCOVERY_TAXONOMY_VERSION: 'hanamesh-discovery-taxonomy-v1';
export interface DiscoverySource {readonly sourceUrl:string;readonly observedAt:string}
export interface DiscoveryEvidence extends DiscoverySource {readonly key:string;readonly quote?:string}
export interface DiscoveryFact<T=unknown> {readonly value:T;readonly evidence:readonly DiscoveryEvidence[]}
export type DiscoveryFactKey='audience'|'difficulty'|'difficultyReason'|'apiKey'|'commandLine'|'selfHostedService'|'installation'|'examples'|'localFileRead'|'localFileWrite'|'network'|'paidAccount'|'scenarioTags';
export interface DiscoveryOverview {readonly facts:Readonly<Partial<Record<Exclude<DiscoveryFactKey,'audience'|'difficultyReason'>,DiscoveryFact>> & {readonly audience?:DiscoveryFact<LocalizedText|null>;readonly difficultyReason?:DiscoveryFact<LocalizedText|null>}>}
export interface DiscoveryScoreCheck {readonly key:string;readonly dimension:'quality'|'popularity'|'maintenance';readonly weight:number;readonly normalized:number|null;readonly value:unknown;readonly state:'observed'|'missing';readonly reason:string|null}
export interface DiscoveryScore {readonly checks:readonly DiscoveryScoreCheck[];readonly status:'scored'|'insufficient';readonly total:number|null;readonly scale:100;readonly displayTotal:number|null;readonly displayScale:10;readonly displayDecimals:1;readonly displayDimensions:Readonly<Record<'quality'|'popularity'|'maintenance',number|null>>;readonly dimensionWeights:{readonly quality:30;readonly popularity:35;readonly maintenance:35};readonly dimensions:Readonly<Record<'quality'|'popularity'|'maintenance',number|null>>;readonly coverage:number;readonly missing:readonly {readonly key:string;readonly reason:string}[];readonly evidence:readonly DiscoveryEvidence[];readonly rulesVersion:'hanamesh-initial-v1';readonly assessedAt:string}
export interface DiscoveryTrustBadge {readonly kind:'official'|'author-claimed'|'installation-tested'|'recent-maintenance';readonly sources:readonly DiscoverySource[]}
export interface DiscoverySimilarGroup {readonly id:string;readonly kind:'fork'|'manual';readonly members:readonly string[];readonly sources:readonly DiscoverySource[]}
export interface DiscoveryFeatured {readonly domainId:string;readonly rank:number}
/** List/search use these fields. Unknown facts are null/empty. Host alone composes Registry claim evidence. */
/** Completed per-item projection; a page/directory watermark is the greatest published row version, not a whole-catalog freshness guarantee. */
export interface DiscoveryProjection {readonly watermark:string|null;readonly assessedAt:string|null;readonly rulesVersion:'hanamesh-initial-v1';readonly projectionAt:string|null}
export interface DiscoveryListFields {readonly projection:DiscoveryProjection;readonly domainIds:readonly string[];readonly subdivisions:readonly string[];readonly taxonomyVersion:'hanamesh-discovery-taxonomy-v1';readonly overview:DiscoveryOverview|null;readonly score:DiscoveryScore;readonly trustBadges:readonly DiscoveryTrustBadge[];readonly featured:readonly DiscoveryFeatured[];readonly similarGroup:DiscoverySimilarGroup|null;readonly ratingSummary?:CatalogRatingSummaryV2;
 /** README preview images, ranked, 1–6 GitHub-hosted https URLs (no SVG); absent when the README has none. Cards show the first three. */
 readonly screenshots?:readonly string[];
 /** DSH host requirement (dsh-market manifestFacts declarations); absent when the install manifest is unknown. The client decides compatibility with its DSH. */
 readonly hostRequirement?:CatalogHostRequirement}
export interface CatalogHostDeclaration {readonly kind:'engine'|'peer'|'dependency';readonly package?:string;readonly range:string}
export interface CatalogHostRequirement {readonly basis:'manifest'|'undeclared';readonly requirement:string|null;readonly declarations:readonly CatalogHostDeclaration[]}
export interface DiscoveryReason {readonly text:LocalizedText;readonly evidence:readonly DiscoveryEvidence[]}
/** Recommendation reasons never appear in list/search DTOs. */
export interface DiscoveryDetailFields extends DiscoveryListFields {readonly reasons:readonly DiscoveryReason[];readonly rating?:CatalogRatingDetail}
/** Catalog facts that only a single card's detail carries; list, search and selected cards never do. */
export interface CatalogCardDetailFacts {
  /** The one public reason for a delisting: GitHub kept saying that the card's repository does not exist. Every other delisted card states no reason. */
  readonly delistedReason?:'repository-unavailable';
  /** Npm packages among `installMethods` whose publisher could not be connected to the card's repository: not verified, nothing more. */
  readonly unverifiedNpmPackages?:readonly string[];
}
export interface DiscoveryFacet {readonly id:string;readonly name:LocalizedText;readonly count:number;readonly capped:boolean}
export interface DiscoveryPage<T extends {readonly hanaId:string}={readonly hanaId:string}> {readonly projection:DiscoveryProjection;readonly capped:boolean;readonly items:readonly (T & DiscoveryListFields)[];readonly next:string|null;readonly total:number;readonly domains:readonly DiscoveryFacet[];readonly subdivisions:readonly DiscoveryFacet[];readonly phase:'early'|'growth';readonly window?:{readonly capped:boolean;readonly countsCapped:boolean;readonly indexReady:boolean}}

export interface DiscoveryQuery {readonly domain?:string;readonly subdivision?:string;readonly channel?:'hanamesh'|'claude'|'codex'|'dsh'|'antigravity';readonly search?:string;readonly sort?:'authority';readonly limit:number;readonly after?:string}

export interface DiscoveryDomainDirectory {readonly projection:DiscoveryProjection;readonly taxonomyVersion:'hanamesh-discovery-taxonomy-v1';readonly domains:readonly (DiscoveryFacet & {readonly subdivisions:readonly DiscoveryFacet[]})[]}
export interface DiscoveryStageConfig {readonly phase:'early'|'growth';readonly showPlatformData:boolean}

export type CatalogRatingDimensionId = 'usefulness' | 'onboarding' | 'documentation' | 'maintenance' | 'safety' | 'popularity';
export interface CatalogRatingDimension {readonly score:number|null;readonly reason:string}
/** Usefulness levels chosen by the rating model (owner 11-29 §四, 11-30 three-axis scheme). The platform maps them to a 1–10 score. */
export interface CatalogRatingUsefulnessLevels {
  /** 3 core high frequency, 2 common, 1 specific audience, 0 nice to have. */
  readonly problem:0|1|2|3;
  /** 3 complete loop, 2 main loop with a clear gap, 1 one step only, 0 demo or no effect. */
  readonly completeness:0|1|2|3;
  /** 2 no alternative, 1 verifiable difference, 0 close to existing plugins. */
  readonly uniqueness:0|1|2;
  /** Best in its domain with source proof; raises a full 8 to 10. */
  readonly bestInDomain:boolean;
}
export type CatalogRatingCardDimensions = Readonly<Record<Exclude<CatalogRatingDimensionId,'usefulness'>,CatalogRatingDimension>> & {
  readonly usefulness:{readonly levels:CatalogRatingUsefulnessLevels|null;readonly reason:string};
};
export type CatalogRatingDimensions = Readonly<Record<Exclude<CatalogRatingDimensionId,'usefulness'>,CatalogRatingDimension>> & {
  readonly usefulness:{readonly score:number|null;readonly levels:CatalogRatingUsefulnessLevels|null;readonly reason:string};
};
export interface CatalogRatingEvidence {
  readonly section:CatalogRatingDimensionId|'copy'|'strongest'|'weakest';
  readonly point:string;
  readonly sources:readonly {readonly path:string;readonly lines:string;readonly quote:string;readonly url:string}[];
}
/** Stored card from the v2 import (0058). No longer importable; it keeps its v2 total and has no domain fields. */
export interface CatalogRatingCardV2 {
  readonly version:2;
  readonly language:Locale;
  readonly repository:string;
  readonly directory:string;
  readonly revision:string;
  readonly overview:{readonly what:string;readonly helps:string;readonly howToStart:string;readonly who:string};
  readonly oneLiner:string;
  /** Catalog-card reason in the card language, at most 40 characters (owner 11-30). The detail keeps `recommendation`. */
  readonly shortReason:string;
  /** null for a rated card. A rated card has usefulness levels and numeric onboarding, documentation and maintenance scores. */
  readonly unratedReason:string|null;
  readonly dimensions:CatalogRatingCardDimensions;
  readonly popularity:{readonly stars:number|null;readonly downloads30d:number|null;readonly pushedAt:string|null};
  readonly recommendation:string;
  readonly cautions:readonly string[];
  readonly verdict:string;
  readonly evidence:readonly CatalogRatingEvidence[];
  readonly basisNote:string|null;
}
/** The ten discovery domains (DISCOVERY_DOMAINS ids). */
export type CatalogRatingDomainId='office'|'code'|'design'|'data'|'marketing'|'research'|'finance'|'life'|'automation'|'setup';
/** Subcategories of the `setup` domain only (owner 12-08, SCR8 domains-v2.1). */
export type CatalogRatingSetupSubcategory='sessions'|'interface'|'models'|'memory-skills'|'security'|'plugins-environment';
/** Domain chosen in the rating call (SCR8 §六): one primary, at most one secondary, relevance of the primary. */
export interface CatalogRatingDomain {
  readonly primary:CatalogRatingDomainId;
  readonly secondary:CatalogRatingDomainId|null;
  readonly relevance:'high'|'medium'|'low';
  /** Required when the primary is `setup`, otherwise null. */
  readonly subcategory:CatalogRatingSetupSubcategory|null;
}
/** Checklist dimension (rubric v2.2): the score is the clamped 0–10 sum of met criteria, averaged over the counted runs. */
export interface CatalogRatingChecklistDimension {readonly score:number|null;readonly reason:string}
export type CatalogRatingCardV3Dimensions = Readonly<Record<'onboarding'|'documentation'|'maintenance'|'safety'|'popularity',CatalogRatingChecklistDimension>> & {
  /** `noEffect`: the demo/no-effect criterion (UP1) held in every counted run; caps the displayed total at 3.0. */
  readonly usefulness:{readonly score:number|null;readonly noEffect:boolean;readonly reason:string};
};
/** Trusted import and stored card (v3, owner 12-08 SCR8). It is written in `language`; the platform computes the total. */
export interface CatalogRatingCardV3 extends Omit<CatalogRatingCardV2,'version'|'dimensions'> {
  readonly version:3;
  readonly dimensions:CatalogRatingCardV3Dimensions;
  readonly domain:CatalogRatingDomain;
  /** Frozen percentile table that maps the raw total to the displayed total (CATALOG_RATING_DISPLAY_SCALES). */
  readonly displayScale:string;
}
export type CatalogRatingCard=CatalogRatingCardV2|CatalogRatingCardV3;
/** The reader-facing text of one card. Arrays keep the source order and length; quotes stay in the source. */
export interface CatalogRatingTextsV2 {
  readonly overview:CatalogRatingCard['overview'];
  readonly oneLiner:string;
  /** A faithful translation may exceed 40 characters (up to 300); cards clamp it to two lines. */
  readonly shortReason:string;
  readonly unratedReason:string|null;
  readonly dimensions:Readonly<Record<CatalogRatingDimensionId,{readonly reason:string}>>;
  readonly recommendation:string;
  readonly cautions:readonly string[];
  readonly verdict:string;
  readonly evidence:readonly {readonly point:string}[];
  readonly basisNote:string|null;
}
/** Detail projection. `total` is computed by the platform; `translations` holds API translations of the current card.
 * A v2 card gets its usefulness score from its levels; a v3 card is returned as stored. */
export type CatalogRatingV2=Omit<CatalogRatingCardV2,'dimensions'> & {readonly dimensions:CatalogRatingDimensions};
export type CatalogRatingDetail=(CatalogRatingV2|CatalogRatingCardV3) & {
  readonly total:number|null;
  readonly translations:Readonly<Partial<Record<Locale,CatalogRatingTextsV2>>>;
};
export interface CatalogRatingSummaryTexts {readonly oneLiner:string;readonly shortReason:string;readonly recommendation:string;readonly unratedReason:string|null}
/** List projection of a published card: platform total, short texts and their current translations. */
export interface CatalogRatingSummaryV2 extends CatalogRatingSummaryTexts {
  readonly language:Locale;
  readonly total:number|null;
  readonly translations:Readonly<Partial<Record<Locale,CatalogRatingSummaryTexts>>>;
}
export interface CatalogRatingBatch {
  readonly key:string;
  readonly items:readonly {readonly hanaId:string;readonly rating:CatalogRatingCardV3}[];
}
export interface CatalogRatingBatchReceipt {
  readonly key:string;
  readonly payloadSha256:string;
  readonly importedAt:string;
  readonly items:readonly {readonly hanaId:string;readonly status:'stored'|'unchanged'}[];
}
