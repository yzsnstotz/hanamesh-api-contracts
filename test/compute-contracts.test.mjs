import test from 'node:test';
import assert from 'node:assert/strict';
import Ajv from 'ajv/dist/2020.js';
import {
  canonicalComputeUsageEvent, USAGE_COMPUTE_EVENT_SCHEMA, COMPUTE_MAX_TOKENS_PER_EVENT,
} from '@hanamesh/api-contracts/usage/compute';
import {COMPUTE_POINTS_KIND, COMPUTE_USAGE_ADMISSION_CODES} from '@hanamesh/api-contracts/custody/points-compute';
import schema from '@hanamesh/api-contracts/usage/compute/event.schema.json' with {type: 'json'};

const validate = new Ajv({strict: true}).compile(USAGE_COMPUTE_EVENT_SCHEMA);
const reported = value => ({state: 'reported', value});
const unavailable = {state: 'unavailable', value: null};
const event = {
  deviceId: 'a'.repeat(43), hanaRef: '@fixture/plugin', action: 'compute',
  occurredAt: '2026-12-03T00:00:00.000Z', eventId: '10000000-0000-4000-8000-000000000001',
  nonce: 'fixtureComputeDeviceNonce',
  channel: 'dsh', signature: 'A'.repeat(86),
  compute: {
    useEventId: '10000000-0000-4000-8000-000000000003', provider: 'fixture', model: 'fixture/model',
    calls: reported(1), inputTokens: reported(5), cacheWriteTokens: unavailable,
    cacheReadTokens: reported(0), outputTokens: reported(4), reasoningTokens: reported(1),
  },
  evidence: {level: 'self-reported', scheme: null, ref: null, receipt: null},
};
test('compute wire schema couples v2 attribution and self-reported evidence', () => {
  assert.equal(schema, USAGE_COMPUTE_EVENT_SCHEMA);
  assert.equal(validate(event), true, JSON.stringify(validate.errors));
  const agent = {...event, channel: 'codex', feature: 'skill:fixture', success: null,
    nonce: 'g10000000-0000-4000-8000-000000000002.compute'};
  assert.equal(validate(agent), true, JSON.stringify(validate.errors));
  const antigravity = {...agent, channel: 'antigravity', feature: 'mcp:hanamesh_status'};
  assert.equal(validate(antigravity), true, JSON.stringify(validate.errors));
  const prompted = {...event, compute: {...event.compute, promptTokens: reported(200001)}};
  assert.equal(validate(prompted), true, JSON.stringify(validate.errors));
  assert.equal(validate({...event, compute: {...event.compute, promptTokens: unavailable}}), true);
  for (const invalid of [
    {...event, receipt: {}},
    {...event, channel: 'claude'},
    {...event, channel: 'antigravity'},
    {...event, channel: 'gemini'},
    {...antigravity, nonce: event.nonce},
    {...agent, nonce: event.nonce},
    {...agent, remotePluginId: 'fixture'},
    {...event, evidence: {...event.evidence, level: 'vcn-verified'}},
    {...event, compute: {...event.compute, cacheWrite5mTokens: reported(2)}},
    {...event, compute: {...event.compute, promptTokens: reported(-1)}},
    {...event, compute: {...event.compute, promptTokens: 7}},
    {...event, compute: {...event.compute, inputTokens: reported(COMPUTE_MAX_TOKENS_PER_EVENT + 1)}},
    {...event, compute: {...event.compute, inputTokens: {state: 'unavailable', value: 0}}},
  ]) assert.equal(validate(invalid), false, JSON.stringify(invalid));
});
test('compute signatures normalize nested key order and exclude the signature itself', () => {
  const reverse = record => Object.fromEntries(Object.entries(record).reverse());
  const reordered = reverse({...event, compute: reverse({...event.compute, calls: reverse(event.compute.calls)}),
    evidence: reverse(event.evidence), signature: 'unused'});
  assert.equal(canonicalComputeUsageEvent(event), canonicalComputeUsageEvent(reordered));
  assert.deepEqual(Object.keys(JSON.parse(canonicalComputeUsageEvent(event))),
    ['deviceId','hanaRef','action','occurredAt','eventId','nonce','channel','compute','evidence']);
  assert.notEqual(canonicalComputeUsageEvent(event), canonicalComputeUsageEvent({...event,
    compute: {...event.compute, useEventId: event.eventId}}));
  assert.equal(canonicalComputeUsageEvent(event).includes('promptTokens'), false, 'absent promptTokens keeps the 0.37 signed bytes');
  const prompted = {...event, compute: {...event.compute, promptTokens: reported(200001)}};
  assert.deepEqual(Object.keys(JSON.parse(canonicalComputeUsageEvent(prompted)).compute).slice(-2), ['reasoningTokens', 'promptTokens']);
  assert.notEqual(canonicalComputeUsageEvent(event), canonicalComputeUsageEvent(prompted));
  assert.equal(COMPUTE_POINTS_KIND, 'points-compute');
  assert.equal(COMPUTE_USAGE_ADMISSION_CODES.length, 3);
});
