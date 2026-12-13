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
export type ComputePriceQuote =
  | {readonly status: 'priced'; readonly priceVersion: string; readonly usdMicros: number}
  | {readonly status: 'unpriced'; readonly priceVersion: string | null; readonly usdMicros: 0};
export type ComputeQuoteInput = Pick<UsageCompute, 'provider' | 'model' | 'inputTokens' | 'cacheWriteTokens' |
  'cacheWrite5mTokens' | 'cacheWrite1hTokens' | 'cacheReadTokens' | 'outputTokens' | 'promptTokens'>;
export interface ComputePricing<WriteContext> {
  /** USD microdollars, rounded half-up once for the full event. */
  quote(measurements: ComputeQuoteInput, options: {
    readonly context: WriteContext; readonly priceVersion?: string;
  }): Promise<ComputePriceQuote>;
}
