import eventSchema from './event.schema.json' with {type: 'json'};

export const USAGE_COMPUTE_EVENT_SCHEMA = eventSchema;
export const COMPUTE_MAX_TOKENS_PER_EVENT = 2147483647;

function measurement({state, value}) {
  return {state, value};
}

export function canonicalComputeUsageEvent(event) {
  const {deviceId, hanaRef, action, occurredAt, eventId, nonce, channel, feature, success,
    remotePluginId, remotePluginName, compute, evidence} = event;
  return JSON.stringify({
    deviceId, hanaRef, action, occurredAt, eventId, nonce, channel, feature, success,
    remotePluginId, remotePluginName,
    compute: {
      useEventId: compute.useEventId,
      provider: compute.provider,
      model: compute.model,
      calls: measurement(compute.calls),
      inputTokens: measurement(compute.inputTokens),
      cacheWriteTokens: measurement(compute.cacheWriteTokens),
      cacheWrite5mTokens: compute.cacheWrite5mTokens && measurement(compute.cacheWrite5mTokens),
      cacheWrite1hTokens: compute.cacheWrite1hTokens && measurement(compute.cacheWrite1hTokens),
      cacheReadTokens: measurement(compute.cacheReadTokens),
      outputTokens: measurement(compute.outputTokens),
      reasoningTokens: measurement(compute.reasoningTokens),
      promptTokens: compute.promptTokens && measurement(compute.promptTokens),
    },
    evidence: {level: evidence.level, scheme: evidence.scheme, ref: evidence.ref, receipt: null},
  });
}
