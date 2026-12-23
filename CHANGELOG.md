# 0.40.0 candidate

- Card detail (`detailItem`) may carry two optional fields. List, search and selected cards refuse both; the type is `CatalogCardDetailFacts`.
  - `delistedReason`: the only value is `repository-unavailable`, and only together with `listingStatus:"delisted"`. A card delisted for any other reason carries no reason. Install facts of a delisted card stay withheld.
  - `unverifiedNpmPackages`: names of npm packages in `installMethods` whose publisher could not be connected to the card's repository. It means not verified, nothing more. Omitted when there is none.
- No existing field changes. A reader that checks card keys exactly must accept both before a provider emits them.

# 0.39.0 candidate

- Breaking type change for release starts. Both reader results drop `startTransaction`, and `QuoteV2StartTransaction` is retired. A started `QuoteV2CustodyStartFact` no longer carries `transactionHash`, `blockNumber` or `blockHash` at the top level. The confirmed observation block remains in `source`.

- Quote list follows Chain 0.49.1: `listQuotes({quotes})` reads the requested quotes from the current Factory `quoteConfig`, and `quotes[].configured` is removed. `GET /v1/host/issuance/launch-support` answers 503 `HOST_QUOTE_NOT_AVAILABLE` when no quote is enabled, never 200 with an empty list.

# 0.38.1 candidate

- Catalog query: `installMethods[].marketplaceSource` is accepted only on `kind:'agent'` methods for the `claude` and `codex` channels. Methods without it are unchanged.

# 0.38.0 candidate

- Fourth channel `antigravity` (Google Antigravity: desktop App, IDE and the `agy` CLI share one plugin directory). Owner 12-13: channel id `antigravity`. Catalog query `channel`, card `channels` and `installMethods[].channel`, and discovery query `channel` accept `antigravity`. Compute usage events accept `channel:'antigravity'` with the same agent fields as Claude Code and Codex (feature, success, optional paired remote plugin identity, website consent generation nonce). Antigravity install methods use the existing `kind:'agent'`; `command` is one of the two native forms (https://antigravity.google/docs/plugins): `agy plugin install <name>@<marketplace>` for official marketplace entries (32 of the 135 have no repository URL) or `agy plugin install https://github.com/<owner>/<repo>[/tree/<ref>/<path>]`; no new kind. Breaking for 0.x readers: a reader pinned to an earlier version rejects the new channel value.
- Compute usage events accept optional `compute.promptTokens` (three-state measurement): the smallest single-request prompt length among the requests in the event, in each provider's native terms (Claude input+cache_read+cache_creation; Codex input_tokens; Antigravity uncached+cached input; DSH normalized input+cacheRead+cacheWrite), so the high tier applies only when every request crossed it (never over-counts). It selects the Provider Registry long-context price tier; it is not divided across plugins or summed. Omitted/unavailable prices at the base rate. Signed after `reasoningTokens`; omitted keeps 0.37 signed bytes.

# 0.37.3 candidate

- Rating card v3 (SCI1, owner 12-08, SCR8): `ratingCard` (the `ratingBatch` import) is version 3 only. Usefulness, onboarding, documentation and safety are checklist scores 0–10 (rubric v2.2, averaged over the counted runs); usefulness adds `noEffect`; the card carries `domain` (`primary`, at most one other `secondary`, `relevance` high/medium/low, a `subcategory` only for `setup`) and `displayScale` (`scr8-s50-v21-20261208`). The version 2 import and `usefulness.levels` on import are removed (no v2 writer). The detail `rating` reads a stored v2 or v3 card; v2 and v3 fields never mix. Breaking for 0.x writers: imports must send v3. Indexer 0.5.66 vendors the same bytes.

# 0.37.2 candidate

- Export the CPU1 compute usage schema and canonical event signer used by DSH, Claude Code and Codex.
- Export the Custody compute points contract and shared pricing fixture.
- Verify the complete 1–11 starter-pick ranks on discovery list and search cards. Retire the separate featured response fixture with Host 0.7.42.

# 0.37.1 candidate

- Observatory job declarations accept `heavy` in `declaration.resources` and allow up to four resource entries. The response and contribution schemas and the `ObservatoryJobDeclaration` type reflect Shared job-contracts 0.4.1. Host must update its Contracts pin in the same rollout.

# 0.37.0 candidate

- Remove discovery `overview.does` and the overview-level `evidence` that cited it (OPD2, orchestration 12-05). The one-line capability on cards is the rating card `oneLiner` (`ratingSummary.oneLiner` and its translations); `overview` now carries `facts` only and rejects `does`/`evidence`. Also removed: localized `$defs.does`, `DOES_LIMITS` and `DOES_LIMITS_VERSION`. Breaking for 0.x consumers: providers must stop emitting both fields, and readers pinned to an earlier version reject the new overview shape only when it is non-null (it previously required `does`).

# 0.36.0 candidate

- Publish bound-device account and Registry personal relationship contracts.
- Share Market installation failure categories across Host and local DSH entry points.

# 0.35.0 candidate

- Observatory income can carry a paginated platform reserve snapshot, with per-token initial, issued and remaining amounts. Market fee metrics identify platform and Hana custody amounts separately.
- Observatory market people metrics can report observed and resolved wallet coverage alongside canonical issuer and trader counts.
- Observatory gas spending can carry the platform sender accounting activation time and deployment receipt coverage. The metric mapping names the confirmed Custody claims and Router settlement jobs.

# 0.34.0 candidate

- Catalog query `sort=relevance` without `q` is the unified market's recommended order: plugins with a rating card platform total first, then the initial score, then unscored (owner 12-02). With `q` it stays the search rank. Discovery starter picks (featured) use the same tiers.
- List and detail discovery items may carry `hostRequirement` (`basis` manifest/undeclared, `requirement`, `declarations` of engine/peer/dependency ranges): the DSH host requirement of the first DSH install target whose manifest is known, per dsh-market `manifestFacts`/`deriveHostCompatibility` (verdict left to the client). Absent when unknown.
- Catalog query `direction` (`desc` default, `asc`): every ranking sort can ascend (dsh-market SortDir). Unknown values stay last in both directions and HanaID stays the ascending tie-break; `sort=id` has no direction (`asc` is invalid). The direction is bound into the cursor.
- List and detail discovery items may carry `screenshots`: 1–6 README preview images in ranked order (https on raw/user-images/camo.githubusercontent.com or github.com, no SVG), absent when the README has none. The Indexer extracts them from the README it already reads (dsh-market `extractReadmeImageCandidates`).
- Observatory job declarations may carry `displayName`: the owning module's operator-facing job name in the nine site languages, unchanged from the Shared job-contracts declaration; absent on a job recorded before its module declared one.

# 0.33.0 candidate

- `CatalogHttpCard.hanameshOfficial: boolean` (required): the Indexer's HanaMesh-channel official fact (four-piece suite), from the same `official_channel_members` authority as `official=true` with `channel=hanamesh|dsh`. Consumers (Host passes it through, Web displays it) no longer derive it from `sourceLinks` or `suite`. Breaking for 0.x consumers that build cards: Host must emit the field.

# 0.32.0 candidate

- Replace the published rating card v1 with v2 (no v1 reader): a sixth dimension `usefulness`, evidence section `usefulness`, a source `language` from the catalog locales, and per-locale `translations` of the card text.
- Usefulness carries three levels (problem, completeness, uniqueness) plus `bestInDomain`; the platform maps them to the 1–10 usefulness score.
- Cards carry `shortReason` (≤40 characters in the card language; translations up to 300) for catalog cards; the detail keeps `recommendation`.
- List and detail items may carry `ratingSummary` (total, one-liner, recommendation, unrated reason and their translations).
- Imported `ratingCard` values carry no total. The detail `rating.total` is computed by the platform from the dimension scores (usefulness 40, onboarding 19, documentation 15, maintenance 15, safety 11).

# 0.30.0 candidate

- Retain the unified catalog query, localized verification email, and authenticated token-visible GitHub namespaces.
- Add frozen issuer account entitlements and independent reward history. Require the exact total in issuer reads.
- Add Custody issuance quotes and pending-registration notice HTTP contracts.
