# Unified catalog query (U1)

The Indexer owns one selection port for lists, keyword/names search and hybrid search. Domain/subdivision are ordinary AND filters. Host composes page-bounded hydration/discovery fields and existing SL1 logs; U1 does not change Host or Web.

`CatalogQuery` and `CatalogQueryPage` are exported at `@hanamesh/api-contracts/catalog/query`. The schema definitions describe the query, identity-free selection page, names suggestions and Host log envelope. The provider returns stable 1-based `rank` on both full results and names suggestions; Host adds `searchId` per new logged search and reuses it on subsequent pages/clicks. Never cache a logged envelope across users.

The seven sorts are relevance, popular, latest, stars, downloads, id and trending. All sort orders are deterministic, with Hana ID ascending on ties. `relevance` uses the published Indexer SEARCH_ORDER_POLICY revision; `popular` without q uses Custody's published users30d, as the actual Web keyset/offset callers do; with q it uses the selected search authority. `ranking:'plugins'` retains its existing Custody order and excludes platform-official suite entries (publisher-official remains eligible); `id` uses ascending Hana ID; `trending` uses Custody published uses7d; `latest` uses catalog updated time; `stars` uses plugin stars; `downloads` uses npm30d only for a card with a valid npm package. Unknown signals sort last and remain null; known zero remains zero. A query with text admits the existing 1000-result authority window plus one count sentinel before applying the requested sort. Names mode excludes body/alias-only matches. Hybrid accepts only Semantic's existing bounded candidates and uses the existing RRF policy; it does not call a model from Indexer.

Category values have OR semantics; different dimensions have AND semantics. Source uses active source-link membership, repo is a case-insensitive exact identity; a literal owner/repo in q retains the existing repository prefix guard. Claim is an Indexer-owned projection of Registry public facts, never a cross-schema join. Unknown claim is not unclaimed. Subdivision must belong to the selected domain. Counts and results include listed plugins even when their assessment is insufficient.

Cursor is opaque keyset continuation: it binds the normalized query including page size, resolved semantic candidate order and policy, and carries the last row's stored sort key and Hana ID. A catalog write (projection epoch, authority or popularity generation) does not invalidate it; the next page continues after that row and may repeat or skip a plugin that moved meanwhile, as in Stripe `starting_after` and GitHub cursor pagination. A text-relevance rank is a window position rather than a stored key, so a text query sorted by relevance still binds its data version; a change invalidates that cursor explicitly and Host maps it to the existing paginationReset behavior. No offset paging or full-catalog application filtering/sorting is allowed.

D1 category/source facets use the official/channel directory scope and ignore q/category/source/claim/repo. Channels exclude their own channel selection. Domain/subdivision and insufficient-data counts use the common query relation with independent cap flags. New domain filtering must be composed without discarding those existing facet distinctions. Remaining edge cases are being aligned to the frozen D1 oracle during U1 implementation; this draft must not be adopted before the measured provider delivery and review. No U2 route switch, fallback path or new product ranking policy is authorized by this document.

Engineering basis: PostgreSQL 17 parameterized SELECT, deterministic ORDER BY, indexed keyset ranges, window functions and aggregation; node-postgres's parameter binding. Existing bounds (200 page/facet, 512 query bytes, 32 terms, 1000/1001 recall, 50 semantic candidates) are reused rather than new product limits.


`repoOwner` is a nonempty array of at most20 GitHub owner logins (raw list bound before case folding/dedup). Selectors are1..39 ASCII letters/digits/hyphen/underscore, including managed-user suffixes; this is a read selector, not account-name creation or availability validation. Values compare case-insensitively, normalize to lowercase, de-duplicate and sort for cursor binding. Owners are ORed; exact `repo` and every other filter still AND. Match the exact owner segment of the canonical card's current normalized GitHub repository, never a prefix, display name or source URL. Repository subdirectories remain separate cards; merged aliases do not duplicate them. Empty/oversized/non-login selectors fail explicitly; a valid absent owner returns zero.

Basis: [GitHub repository owner parameters are not case sensitive](https://docs.github.com/en/rest/repos/repos#get-a-repository) and [managed usernames include an underscore suffix within39 characters](https://docs.github.com/en/enterprise-cloud%40latest/admin/managing-iam/iam-configuration-reference/username-considerations-for-external-authentication). DSC-claim §3 G-B is adopted at Indexer's owned directory layer for U1. The filter grants no claim authority; Claim re-verifies individual repository rights. Legacy global category/source/channel facet scope remains unchanged, while current-cohort domain/subdivision/hidden counts apply repoOwner like exact repo.

## Indexer validation

Indexer 0.5.52 at `594b6d061a811bad04c965f460c948cdb755137c` requires `searchMode`, `sort`
and `limit`. A nonblank `q` is required for `hybrid` and `names`. A subdivision requires its
owning domain. Indexer checks the current taxonomy and accepts duplicate categories, which it sorts
and deduplicates. The raw `q` may occupy at most 512 UTF-8 bytes before normalization. Indexer
then applies NFKC, trimming, lowercasing and Unicode letter/number/mark tokenization and allows at
most 32 distinct terms. Use `isCatalogQueryTextWithinBounds(q)` together with the portable Schema.
The cursor is a nonempty, unpadded Base64URL token, at most 4096 characters. Indexer validates the
decoded cursor against the query (and, for text relevance only, the serving snapshot). Invalid query parameters return HTTP 400
`INDEXER_INVALID_INPUT`; malformed or stale cursors return HTTP 409
`INDEXER_SEARCH_CURSOR_INVALID` from the unified query service.

## Host HTTP transport (U2)

Web and Market use `GET /v1/host/catalog/query`. The Web same-origin proxy exposes it at
`GET /hm/v1/host/catalog/query`. Pass `sort`, `searchMode` and `limit` as query parameters.
Other `CatalogQuery` fields are optional. Encode `categories` and `repoOwner` as repeated
parameters, and booleans as `true` or `false` where allowed by the query schema. Unknown
parameters, duplicate scalar parameters and malformed wire values return HTTP 400.

The optional HTTP parameter `claimStatus=live` requests live Claim enrichment on result
cards. Omit it for the default without a live Claim read. The `names` mode skips Claim
enrichment. Pass the option to `encodeCatalogQueryParams(query, { claimStatus: 'live' })`.
The decoder returns it next to `query` and `page`.

Use `after` for a continuation. When navigating directly from a numbered URL, send its one-based
`page` instead. Omit both for the first page. Hosts resolve numbered navigation on the provider
within a single catalog snapshot. A page past the end resolves to the last page, or to page 1
for an empty catalog. An unavailable provider or exhausted read budget returns HTTP 503.
The Host makes one provider read for numbered navigation.

Successful responses use `$defs/httpResponse`. `kind: page` carries the provider page plus
`pageNumber`, `limit`, `popularityAsOf` (the publication used by applicable sorts) and `cards`.
Card and ranked item IDs match one-to-one and in order. Optional `discovery` on result cards
uses the existing list-fields schema and is read in the same snapshot as the selected cards.
The required `page.facets.all` is a nonnegative safe integer from the same snapshot and
selected query mode. It excludes the channel and category selectors. `page.total` remains
the filtered total for pagination. An empty filtered page can have a nonzero `facets.all`.
`kind: names` uses the same endpoint and
carries the names result. Both envelopes have nullable `searchId` and `semanticNotice`, and a
`paginationReset` flag. A stale well-formed continuation, or a Hybrid fallback that changes
the continuation mode, returns the first page and sets `paginationReset: true`. Malformed
cursor syntax returns HTTP 409 `INDEXER_SEARCH_CURSOR_INVALID`.

Existing `x-hm-search-surface`, `x-hm-ui-lang` and `x-hm-search-session` carry the SL1 context.
Host allocates a fresh `searchId` on a logged first search, and clients echo it as
`x-hm-search-id` with the same session on an `after` request. A continuation with a verified
Host cursor retains that ID, including when Indexer resets the page. A reset writes no search
event. A well-formed cursor the Host cannot verify returns a reset with a null `searchId`.
Hybrid resolves the actor and enforces the existing Semantic rate limit before invoking the
service. Existing non-fallback refusals (including rate limits) keep their status and `Retry-After`.

Only successful, anonymous, unlogged GETs without search terms are eligible for public caching
for 60 seconds. Authenticated requests, searches, logged envelopes and requests with
`claimStatus=live` use `no-store`.
The cache key includes all query selectors and pagination state. Delisting becomes visible
once a previously cached response expires.

## Board facts and cutover watermarks (C0)

`GET /v1/indexer/community/board-changes` returns `boardChangePage`. The first request
omits `after`. Each later request passes the prior page's opaque `cursor` as `after`.
`limit` is at most 200. `more: false` marks the read horizon for the completed batch. Use
the returned cursor even when no board changed. Responses use `no-store`.

Each item is the latest fact at the feed snapshot for its Hana ID. It carries the display
name, listed/delisted state, canonical Hana ID for a merged alias and nullable current
owner principal ID. Listed boards have no canonical target. A merged alias has a different
canonical ID. An event version may advance on an ownership transfer even when both old and
new states are claimed. The feed does not include posts, votes or their data model.

`GET /v1/host/catalog/readiness` returns `cutoverReadiness` with `no-store`. `ready` is
true when claims initialization has completed, there are no pending Registry claims at
the observed snapshot and Indexer sees a published popularity snapshot. `snapshot` is
the catalog search epoch. `watermark` is the committed board-feed horizon read in the
same PostgreSQL snapshot. Consumers compare feed positions and confirm their own merge
acknowledgements before switching writers or readers.

### Public sitemap projection

`GET /v1/host/catalog/query?view=sitemap` returns
`{kind:"sitemap-manifest",generation,segmentCount,segmentSize}` for the latest
complete publication. `generation` is a sitemap publication identifier. It binds all
child reads to the same committed set of listed canonical Hana IDs. An empty
directory has zero plugin segments. `segmentSize` is at most 2,000 URLs.

`GET /v1/host/catalog/query?view=sitemap&generation=<generation>&segment=<n>&limit=200`
returns `{kind:"sitemap-segment",generation,segment,items:[{hanaId}],nextCursor}`.
Segments are one-based. IDs within and across segments are ordered ascending. Use
`after=<nextCursor>` on the same generation and segment until `nextCursor` is
`null`. Both responses use the same GET as the directory. This view rejects
search, sort, filters, page numbers, repeated parameters and limits above 200.
Publication deliberately omits `lastmod` while no trustworthy public-content
last-modification field is available.

HTTP 400 `INDEXER_INVALID_INPUT` denotes invalid parameters. HTTP 404
`INDEXER_SITEMAP_NOT_FOUND` denotes an unavailable generation or segment. HTTP 503
`INDEXER_SITEMAP_UNAVAILABLE` denotes absent initial publication or upstream
failure. A caller starts over from the manifest for an unavailable generation.


## Detail and page signals

Web and Market use `CatalogDetailSignals` for the `signals` member on an exact-ID Hana detail and on Host catalog page cards. The runtime schema is `CATALOG_QUERY_SCHEMA.$defs.detailSignals`. Host reads store installations once for the selected page, up to 200 IDs, using one cutoff time. Empty pages and names responses skip this read. If Usage cannot provide the count, Host preserves the other signals and returns `null` with the Usage reason.

Every Host catalog page includes `directoryReady`, `rankingReady`, and `rankingVersion` from the selection snapshot. `rankingVersion` is the actual ranking settings version, or `null` when unavailable. `policyVersion` identifies the ordering policy. `indexReady` describes document coverage.

| Field | Source and meaning |
| --- | --- |
| `stars` | The individual Hana's star count from the Indexer public signal projection. |
| `repositoryStars` | The repository's star count from a separately attributed Indexer source. Include this field only when there is repository provenance. |
| `npmDownloads30d` | The same 30-day npm download count used in the Indexer rank row. |
| `storeInstalls30d` | Store installations in the previous 30 days. Usage owns this statistic and Host composes it. T1 carries forward the historical D1 evidence with the original counting rules. |
| `checkedAt` | The Indexer `observedAt` for the signal group, as a UTC timestamp. |

An unavailable field carries `null` and a matching `unknownReasons` entry. Web and Market show `—` for an unavailable value. A zero is a measured count. `not_observed` indicates a missing observation, `not_applicable` a signal that does not apply to the Hana, `source_unavailable` an unavailable provider, and `history_unavailable` an incomplete historical window. A known value has no unknown reason. Exact-ID alias and installation behavior, discovery rating, and list rank fields keep their existing contracts.

## Antigravity install methods (0.38.0)

`installMethods[]` with `channel:'antigravity'` use `kind:'agent'`. `command` is one of the two native Antigravity forms ([Antigravity plugins](https://antigravity.google/docs/plugins)): `agy plugin install <name>@<marketplace>` for an official marketplace entry (some entries have no repository URL), or `agy plugin install https://github.com/<owner>/<repo>[/tree/<ref>/<path>]` for a repository or subdirectory plugin. The schema constrains `channel` and `kind`; the Indexer owns the exact command text.

## Author marketplace install methods

`installMethods[]` with `channel:'claude'|'codex'` and `kind:'agent'` may carry `marketplaceSource:{repo,ref}` when the Indexer read the marketplace the author ships in the card's own GitHub repository (`.claude-plugin/marketplace.json` or `.agents/plugins/marketplace.json`). Users add that marketplace before installing `spec` (`<entry>@<marketplace>`): `claude plugin marketplace add <repo>` ([Claude Code plugin marketplaces](https://code.claude.com/docs/en/plugin-marketplaces)) or `codex plugin marketplace add <repo>` ([Codex plugin build](https://developers.openai.com/codex/plugins/build)). `repo` is lower-case `owner/repo`; `ref` is the 40-hex commit the Indexer read. Methods without `marketplaceSource` are unchanged.
