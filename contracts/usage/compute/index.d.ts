export type ComputeMeasurement =
  | {readonly state: 'reported'; readonly value: number}
  | {readonly state: 'unavailable'; readonly value: null};

export interface UsageCompute {
  /** Reference to the signed plugin use on the same device and channel. */
  readonly useEventId: string;
  readonly provider: string;
  readonly model: string;
  readonly calls: ComputeMeasurement;
  /** Input excludes separately reported cache read/write. */
  readonly inputTokens: ComputeMeasurement;
  readonly cacheWriteTokens: ComputeMeasurement;
  /** Omitted when the producer cannot split cache writes by TTL. */
  readonly cacheWrite5mTokens?: ComputeMeasurement;
  readonly cacheWrite1hTokens?: ComputeMeasurement;
  readonly cacheReadTokens: ComputeMeasurement;
  /** Includes reasoning, which is a breakdown and must never be billed again. */
  readonly outputTokens: ComputeMeasurement;
  readonly reasoningTokens: ComputeMeasurement;
  /** Prompt length of one request in the provider's native terms (Claude: input + cache_read + cache_creation;
   * Codex: input_tokens, which already includes cached input and has no cache write; Antigravity: uncached input +
   * cached input; DSH: normalized input + cacheRead + cacheWrite), the smallest among the requests
   * counted in this event (orchestration 12-13: never over-count; the high tier applies only when every request
   * crossed it). It only selects a long-context price tier; it is a property of a request, so it is not
   * divided when one turn is split across plugins and is never summed. Omitted when the producer cannot measure it
   * per request; omitted or unavailable is priced at the base rate. */
  readonly promptTokens?: ComputeMeasurement;
}
export interface UsageEvidenceReceipt {
  readonly issuerKeyRef: string;
  readonly algorithm: 'ed25519';
  readonly signature: string;
  readonly digest: string;
}
export type SelfReportedUsageEvidence = {
  readonly level: 'self-reported';
  readonly scheme: null;
  readonly ref: null;
  readonly receipt: null;
};
export type UsageEvidence = SelfReportedUsageEvidence | {
  readonly level: 'provider-queryable' | 'vcn-verified';
  readonly scheme: string | null;
  readonly ref: string | null;
  readonly receipt: UsageEvidenceReceipt | null;
};
interface UsageComputeEventBase {
  readonly deviceId: string;
  readonly hanaRef: string;
  readonly action: 'compute';
  readonly occurredAt: string;
  readonly eventId: string;
  readonly nonce: string;
  readonly compute: UsageCompute;
  readonly evidence: SelfReportedUsageEvidence;
}
export type UnsignedComputeUsageEvent = UsageComputeEventBase & (
  | {readonly channel: 'dsh'}
  | {readonly channel: 'claude' | 'codex' | 'antigravity'; readonly feature: string; readonly success: boolean | null} & (
      | {readonly remotePluginId: string; readonly remotePluginName: string}
      | {readonly remotePluginId?: never; readonly remotePluginName?: never}
    )
);
export type UsageComputeEvent = UnsignedComputeUsageEvent & {readonly signature: string};
export interface ComputeUsageSettings {
  readonly computeMaxTokensPerEvent: number;
}
export declare const USAGE_COMPUTE_EVENT_SCHEMA: object;
export declare const COMPUTE_MAX_TOKENS_PER_EVENT: 2147483647;
/** UTF-8 JSON in the C-USAGE order. Receives a structurally validated v2 compute event. */
export declare function canonicalComputeUsageEvent(event: UnsignedComputeUsageEvent): string;
