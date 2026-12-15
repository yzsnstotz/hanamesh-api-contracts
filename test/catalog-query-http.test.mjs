import assert from 'node:assert/strict';
import test from 'node:test';
import { marketplaceCases } from './fixtures/marketplace-methods.mjs';
import Ajv from 'ajv/dist/2020.js';
import {DISCOVERY_SCHEMA} from '@hanamesh/api-contracts/catalog/discovery';
import {LOCALIZED_SCHEMA} from '@hanamesh/api-contracts/catalog/localized';
import {
  CATALOG_BOARD_CHANGES_HTTP_PATH,
  CATALOG_QUERY_HTTP_PATH,
  CATALOG_READINESS_HTTP_PATH,
  CATALOG_QUERY_SCHEMA,
  decodeCatalogQueryParams,
  encodeCatalogQueryParams,
} from '@hanamesh/api-contracts/catalog/query';

const query = { sort: 'latest', searchMode: 'keyword', limit: 24 };

test('Web and Market share one GET resource with byte-stable query parameters', () => {
  assert.equal(CATALOG_QUERY_HTTP_PATH, '/v1/host/catalog/query');
  const inputs = {
    ...query, q: '分面', categories: ['device', 'Business & Operations'], repoOwner: ['author', 'org'],
    domain: 'office', subdivision: 'documents',
  };
  const params = encodeCatalogQueryParams(inputs, { page: 1875 });
  assert.deepEqual(decodeCatalogQueryParams(params), {
    query: { ...inputs, categories: ['Business & Operations', 'device'] }, page: 1875,
  });
  assert.equal(params.toString(), encodeCatalogQueryParams({ ...inputs, categories: ['Business & Operations', 'device', 'Business & Operations'] }, { page: 1875 }).toString());
  assert.deepEqual(decodeCatalogQueryParams(encodeCatalogQueryParams({ ...query, after: 'a_b' })), {
    query: { ...query, after: 'a_b' },
  });
});

test('HTTP parser rejects duplicate scalars, unknown selectors and ambiguous pagination', () => {
  const base = 'sort=latest&searchMode=keyword';
  for (const tail of [
    'sort=id', 'after=x&page=2', 'page=01', 'page=0', 'page=9007199254740992',
    'limit=201', 'official=false', 'category=app', 'includeInsufficient=1', 'includeInsufficient=true', 'includeInsufficient=false', 'semanticHanaIds=forged',
  ]) {
    const limit = tail.startsWith('limit=') ? '' : '&limit=24';
    assert.throws(() => decodeCatalogQueryParams(new URLSearchParams(`${base}${limit}&${tail}`)), RangeError, tail);
  }
});

test('live Claim is a Host transport option and does not change the provider query', () => {
  const page = 2;
  const params = encodeCatalogQueryParams(query, { page, claimStatus: 'live' });
  assert.deepEqual(params.getAll('claimStatus'), ['live']);
  assert.deepEqual(decodeCatalogQueryParams(params), { query, page, claimStatus: 'live' });
  assert.deepEqual(decodeCatalogQueryParams(encodeCatalogQueryParams(query)), { query });
  assert.throws(() => encodeCatalogQueryParams(query, { claimStatus: 'cached' }), RangeError);
  for (const suffix of ['claimStatus=', 'claimStatus=cached', 'claimStatus=live&claimStatus=live']) {
    assert.throws(() => decodeCatalogQueryParams(new URLSearchParams(`sort=latest&searchMode=keyword&limit=24&${suffix}`)), RangeError);
  }
});

test('HTTP envelopes validate reset pages and carry search ID on both response variants', () => {
  const ajv = new Ajv({ strict: true });
  ajv.addSchema(LOCALIZED_SCHEMA);
  ajv.addSchema(DISCOVERY_SCHEMA);
  ajv.addSchema(CATALOG_QUERY_SCHEMA);
  const validate = ajv.compile({ $ref: `${CATALOG_QUERY_SCHEMA.$id}#/$defs/httpResponse` });
  const metadata = { searchId: '0192c7e8-0410-4000-8000-000000000001', semanticNotice: null, paginationReset: false };
  const names = { kind: 'names', ...metadata, page: { items: [], nextCursor: null }, cards: [] };
  assert.equal(validate(names), true, JSON.stringify(validate.errors));
  const page = {
    kind: 'page', ...metadata, pageNumber: 2, limit: 24, popularityAsOf: null, cards: [],
    page: {
      items: [], total: 25, capped: false,
      facets: { all: 101, categories: [], sources: [], channels: [], domains: [], subdivisions: [] },
      nextCursor: null, snapshot: 's', policyVersion: 2, searchMode: 'keyword', indexReady: true,
      directoryReady: true, rankingReady: true, rankingVersion: '12',
    },
  };
  assert.equal(validate(page), true, JSON.stringify(validate.errors));
  assert.equal(validate({ ...page, paginationReset: true }), false);
  assert.equal(validate({ ...page, paginationReset: true, pageNumber: 1 }), true, JSON.stringify(validate.errors));
  const { searchId, ...unbound } = page;
  assert.equal(validate(unbound), false, searchId);

  const rebuildingPage = { ...page.page, rankingReady: false, rankingVersion: null };
  assert.equal(validate({ ...page, page: rebuildingPage }), true, JSON.stringify(validate.errors));
  for (const field of ['directoryReady', 'rankingReady', 'rankingVersion']) {
    const incompletePage = { ...rebuildingPage };
    delete incompletePage[field];
    assert.equal(validate({ ...page, page: incompletePage }), false, field);
    assert.ok(validate.errors.some(error =>
      error.instancePath === '/page' && error.keyword === 'required' && error.params.missingProperty === field), field);
  }
});

test('board changes and readiness use the same opaque watermark format and require explicit nulls', () => {
  assert.equal(CATALOG_BOARD_CHANGES_HTTP_PATH, '/v1/indexer/community/board-changes');
  assert.equal(CATALOG_READINESS_HTTP_PATH, '/v1/host/catalog/readiness');
  const ajv = new Ajv({ strict: true }).addSchema(CATALOG_QUERY_SCHEMA);
  const board = ajv.compile({ $ref: `${CATALOG_QUERY_SCHEMA.$id}#/$defs/boardChangePage` });
  const readiness = ajv.compile({ $ref: `${CATALOG_QUERY_SCHEMA.$id}#/$defs/cutoverReadiness` });
  const cursor = 'a_c-72';
  const fact = {
    hanaId: '0192c7e8-0410-4000-8000-000000000001', displayName: 'Merged board',
    listingStatus: 'delisted', canonicalHanaId: '0192c7e8-0410-4000-8000-000000000002', ownerPrincipalId: null,
  };
  assert.equal(board({ items: [fact], cursor, more: false }), true, JSON.stringify(board.errors));
  assert.equal(board({ items: [{ ...fact, listingStatus: 'listed' }], cursor, more: false }), false);
  assert.equal(board({ items: [{ ...fact, ownerPrincipalId: undefined }], cursor, more: false }), false);
  assert.equal(board({ items: [], cursor, more: false }), true);
  assert.equal(board({ items: [], cursor: 'not.a.cursor', more: false }), false);
  const ready = { ready: true, claimsReady: true, popularityAsOf: '2026-11-27T00:00:00.000Z', snapshot: '12', watermark: cursor };
  assert.equal(readiness(ready), true, JSON.stringify(readiness.errors));
  assert.equal(readiness({ ...ready, popularityAsOf: null }), false);
  assert.equal(readiness({ ...ready, claimsReady: false }), false);
  assert.equal(readiness({ ...ready, claimsReady: false, ready: false }), true);
});

test('sitemap reads a closed manifest or a generation-bound segment at the same public GET', async () => {
  const { decodeCatalogSitemapParams, encodeCatalogSitemapParams } = await import('@hanamesh/api-contracts/catalog/query');
  const generation = '0192c7e8-0410-4000-8000-000000000001';
  const after = '0192c7e8-0410-4000-8000-000000000002';
  const manifest = { view: 'sitemap' };
  const segment = { view: 'sitemap', generation, segment: 2, limit: 200, after };
  assert.equal(decodeCatalogSitemapParams(new URLSearchParams('sort=id')), null);
  assert.deepEqual(decodeCatalogSitemapParams(encodeCatalogSitemapParams(manifest)), manifest);
  assert.deepEqual(decodeCatalogSitemapParams(encodeCatalogSitemapParams(segment)), segment);
  for (const tail of [`generation=${generation}`, 'q=hello', 'limit=1', 'view=sitemap', `generation=${generation}&segment=0&limit=1`, `generation=${generation}&segment=1&limit=201`, `generation=${generation}&segment=1&limit=2&after=other`]) {
    assert.throws(() => decodeCatalogSitemapParams(new URLSearchParams(`view=sitemap&${tail}`)), RangeError, tail);
  }
  const ajv = new Ajv({ strict: true }).addSchema(CATALOG_QUERY_SCHEMA);
  const valid = ajv.compile({ $ref: `${CATALOG_QUERY_SCHEMA.$id}#/$defs/sitemapResponse` });
  assert.equal(valid({ kind: 'sitemap-manifest', generation, segmentCount: 0, segmentSize: 2000 }), true, JSON.stringify(valid.errors));
  const page = { kind: 'sitemap-segment', generation, segment: 2, items: [{ hanaId: after }], nextCursor: null };
  assert.equal(valid(page), true, JSON.stringify(valid.errors));
  assert.equal(valid({ ...page, items: [{ hanaId: after, lastmod: 'guessed' }] }), false);
});

test('catalog cards carry the Indexer-owned hanameshOfficial fact as a required boolean', () => {
  const ajv = new Ajv({ strict: true });
  ajv.addSchema(LOCALIZED_SCHEMA);
  ajv.addSchema(DISCOVERY_SCHEMA);
  ajv.addSchema(CATALOG_QUERY_SCHEMA);
  const validate = ajv.compile({ $ref: `${CATALOG_QUERY_SCHEMA.$id}#/$defs/httpCard` });
  const card = {
    hanaId: '0192c7e8-0410-4000-8000-000000000003', displayName: 'HanaMesh 套件', githubRepo: 'yzsnstotz/hanamesh-usage',
    repoSubdirectory: null, npmPackageName: '@hanamesh/usage', summary: { en: null, zh: null }, categories: [], keywords: [],
    publisher: null, ownerPrincipalId: null, sourceLinks: [], channels: ['hanamesh', 'dsh'], installMethods: [],
    oneClickInstall: { allowed: false, reason: null }, npmOwnership: null, browseOnlyReason: null, official: true, hanameshOfficial: true,
  };
  assert.equal(validate(card), true, JSON.stringify(validate.errors));
  assert.equal(validate({ ...card, hanameshOfficial: false }), true, JSON.stringify(validate.errors));
  const { hanameshOfficial, ...derived } = card;
  assert.equal(validate(derived), false, String(hanameshOfficial));
  assert.ok(validate.errors.some(error => error.keyword === 'required' && error.params.missingProperty === 'hanameshOfficial'));
  assert.equal(validate({ ...card, hanameshOfficial: 'true' }), false);
});

test('sort direction is an optional desc/asc selector on every ranking sort, never on id', () => {
  const ajv = new Ajv({strict:true}); ajv.addSchema(LOCALIZED_SCHEMA); ajv.addSchema(DISCOVERY_SCHEMA); ajv.addSchema(CATALOG_QUERY_SCHEMA);
  const valid = ajv.getSchema(CATALOG_QUERY_SCHEMA.$id + '#/$defs/query');
  for (const sort of ['relevance', 'popular', 'latest', 'stars', 'downloads', 'trending']) for (const direction of ['desc', 'asc']) {
    const value = { ...query, sort, direction };
    assert.equal(valid(value), true, JSON.stringify(value));
    assert.deepEqual(decodeCatalogQueryParams(encodeCatalogQueryParams(value)), { query: value });
  }
  assert.equal(valid({ ...query, sort: 'id', direction: 'desc' }), true);
  for (const bad of [{ sort: 'id', direction: 'asc' }, { direction: 'up' }, { direction: 'ASC' }]) {
    assert.equal(valid({ ...query, ...bad }), false, JSON.stringify(bad));
    assert.throws(() => encodeCatalogQueryParams({ ...query, ...bad }), RangeError, JSON.stringify(bad));
  }
  assert.throws(() => decodeCatalogQueryParams(new URLSearchParams('sort=latest&searchMode=keyword&limit=24&direction=asc&direction=desc')), RangeError);
});

test('an author-marketplace agent method may carry marketplaceSource {repo, ref}; other shapes are rejected', () => {
  const ajv = new Ajv({ strict: true }); ajv.addSchema(LOCALIZED_SCHEMA); ajv.addSchema(DISCOVERY_SCHEMA); ajv.addSchema(CATALOG_QUERY_SCHEMA);
  const validate = ajv.compile({ $ref: `${CATALOG_QUERY_SCHEMA.$id}#/$defs/httpCard` });
  const method = { channel: 'claude', kind: 'agent', spec: 'memvault@memvault', command: null, allowBuild: [], sourceId: 'github-search', sourceRef: 'o/memvault' };
  const card = {
    hanaId: '0192c7e8-0410-4000-8000-000000000004', displayName: 'MemVault', githubRepo: 'o/memvault',
    repoSubdirectory: 'plugins/memvault', npmPackageName: null, summary: { en: null, zh: null }, categories: [], keywords: [],
    publisher: null, ownerPrincipalId: null, sourceLinks: [], channels: ['claude'], installMethods: [method],
    oneClickInstall: { allowed: false, reason: null }, npmOwnership: null, browseOnlyReason: null, official: false, hanameshOfficial: false,
  };
  const withSource = source => ({ ...card, installMethods: [{ ...method, marketplaceSource: source }] });
  assert.equal(validate(card), true, JSON.stringify(validate.errors));
  assert.equal(validate(withSource({ repo: 'o/memvault', ref: 'a'.repeat(40) })), true, JSON.stringify(validate.errors));
  for (const bad of [{ repo: 'O/MemVault', ref: 'a'.repeat(40) }, { repo: 'o/memvault', ref: 'main' }, { repo: 'o/memvault' }, { repo: 'o/memvault', ref: 'a'.repeat(40), extra: 1 }]) {
    assert.equal(validate(withSource(bad)), false, JSON.stringify(bad));
  }
});

test('marketplaceSource is limited to Claude and Codex agent methods, leaving old methods unchanged', () => {
  const ajv = new Ajv({ strict: true });
  ajv.addSchema(LOCALIZED_SCHEMA);
  ajv.addSchema(DISCOVERY_SCHEMA);
  ajv.addSchema(CATALOG_QUERY_SCHEMA);
  const validate = ajv.compile({ $ref: `${CATALOG_QUERY_SCHEMA.$id}#/$defs/httpCard` });
  const card = method => ({
    hanaId: '0192c7e8-0410-4000-8000-000000000004', displayName: 'MemVault', githubRepo: 'o/memvault',
    repoSubdirectory: 'plugins/memvault', npmPackageName: null, summary: { en: null, zh: null }, categories: [], keywords: [],
    publisher: null, ownerPrincipalId: null, sourceLinks: [], channels: [method.channel], installMethods: [method],
    oneClickInstall: { allowed: false, reason: null }, npmOwnership: null, browseOnlyReason: null, official: false, hanameshOfficial: false,
  });
  const mismatches = [];
  for (const { method, withSource, allowed } of marketplaceCases) {
    assert.equal(validate(card(method)), true, JSON.stringify(validate.errors));
    const actual = validate(card(withSource));
    if (actual !== allowed) mismatches.push({ method: withSource, expected: allowed, actual });
  }
  assert.deepEqual(mismatches, []);
});
