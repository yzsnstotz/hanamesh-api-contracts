import type {UsageCompute, UsageEvidence} from '../../usage/compute/index.js';

export interface ComputeAdmissionFacts {
  readonly action: 'compute';
  readonly compute: UsageCompute;
  readonly evidence: UsageEvidence;
}
export type ComputeUsageAdmissionCode = typeof COMPUTE_USAGE_ADMISSION_CODES[number];
export declare const COMPUTE_USAGE_ADMISSION_CODES: readonly [
  'USAGE_POINTS_COMPUTE_DAILY_LIMIT',
  'USAGE_POINTS_COMPUTE_UNPAIRED',
  'USAGE_POINTS_COMPUTE_OVER_EVENT_CAP',
];
export declare const COMPUTE_POINTS_KIND: 'points-compute';
export interface ComputePointsBreakdown {readonly compute: number}
export interface ComputePointsPolicy {
  readonly points: {readonly computePerUnit: number};
  readonly compute: {
    readonly tierCaps: {readonly unbound: number; readonly bound: number};
    readonly anomalyThreshold?: number;
  };
  readonly evidenceWeights: Readonly<Record<UsageEvidence['level'], number>>;
}
export interface ComputeDiminishingExponents {
  readonly install: number;
  readonly use: number;
  readonly compute: number;
}
export type ComputePriceFact =
  | {readonly status: 'priced'; readonly priceVersion: string; readonly usd: number}
  | {readonly status: 'pending-pricing'; readonly priceVersion: string | null; readonly usd: 0};

export interface ComputeModelKey {
  readonly provider: string;
  readonly model: string;
}
export type ComputePriceCategory = 'inputTokens' | 'cacheWriteTokens' | 'cacheWrite5mTokens' |
  'cacheWrite1hTokens' | 'cacheReadTokens' | 'outputTokens';
export interface ComputePrice {
  /** SHA-256 of the approved, normalized price book. */
  readonly version: string;
  /** USD per million tokens. Decimal text, up to 18 digits on each side of the decimal point. */
  readonly usdPerMillion: Readonly<Record<ComputePriceCategory, string | null>>;
}
export interface ComputePriceReader<WriteContext> {
  lookupComputePrice(model: ComputeModelKey, context: WriteContext): Promise<ComputePrice | null>;
}
