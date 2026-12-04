# Account views from a bound device

Browser requests use the current session and the existing Origin checks. Native clients sign the HTTP method,
concrete pathname, timestamp, fresh nonce and SHA-256 of the outgoing body as
specified by the existing Identity device-auth protocol. The pathname excludes
the query string. Signed writes carry the exact JSON bytes sent on the wire. A
device client may omit Origin on signed writes. A supplied write Origin must be
trusted. The owning module validates the credential and resolves the account.
Clients send no account selector. Personal account reads require a valid session
or a bound device, with the device-local Usage behavior described below.
Account responses use `Cache-Control: no-store`.

| Owner | HTTP routes accepting bound device signatures | Response |
|---|---|---|
| Custody | GET `/v1/custody/me/ledger` | Returns `{items}`. Accepts `hanaId`, `direction` (`asc` or `desc`), `limit` and `after`. For the latest six use `direction=desc&limit=6`. Continue with the last row's `id` as `after` and the same filters and sort order. A page shorter than the requested limit ends the scan. |
| Custody | GET `/v1/custody/me/intents` | Signed requests accept `limit&after` (default 50, maximum 100) and return `{items,nextAfter}`. Pass the last returned `nextAfter` as `after`. A null cursor ends the scan. |
| Custody | GET `/v1/custody/me/{balance,points-airdrops,pending-operations,issuer-rewards}` | Same view and pagination as the respective browser route. |
| Custody | GET `/v1/custody/boost/me`, GET `/v1/custody/releases/pending-registration/me` | Boost cards and pending registration notices. |
| Custody | POST `/v1/custody/boost/promotions/:promotionId/claim` | Body `{}`; existing eligibility, verified-email and once-per-account rules. The result is the card grant. |
| Custody via Host | GET `/v1/host/release-claims` and GET `/v1/host/release-claims/targets/:protocol/:chainId/:deploymentId/:release/hanas/:hanaId/requests/:requestId` | Release rights and eligibility, with the existing account and deployment boundaries. A signed discovery page can be empty and still carry a `nextCursor`; continue until the cursor is null. |
| Identity | GET `/v1/identity/me/{devices,agents,wallets,wallets/attached-addresses}` | Same response as the browser view. |
| Identity | POST `/v1/identity/me/agents/revoke` | Body `{agentId}`; result `{agent}`. The Agent must belong to the verified account. |
| Identity | GET `/v1/identity/me` | Existing `principal` represents the authenticated subject. A bound device additionally receives `account: {principalId, displayName}`. |
| Identity | GET `/v1/identity/me/login-methods` | `{methods, emailVerified}`; distinct sorted provider IDs, including `wallet-eoa` and `passkey` when present. Email verification is separately reported as a contact fact. |
| Usage | GET `/v1/usage/me/contributions?from&to&limit&after` | Same aggregate as the browser view for the same account and window. Native windows are at most 90 days. The client requests 30 days. An unbound device retains its own aggregate. |
| Claim | GET `/v1/claim/me/claims?limit&after` | Device result `{items, nextAfter}`; default 50, limit 1–100; `nextAfter` is the last visible claim ID or null. |
| Claim | GET `/v1/claim/claims/:claimId`, GET `/v1/claim/hanas/:hanaId/first-claim` | The verified account's claim or first-claim fact. |
| Indexer via Host | GET `/v1/host/me/{issued-tokens,issuer-rewards}?deploymentId&limit&cursor`, and Indexer GET `/v1/indexer/me/issued-tokens` | Existing paginated issuer DTOs and current attached-wallet scope. See [issuer-account](issuer-account.md). |

Registry GET `/v1/registry/me/saved` and GET `/v1/registry/me/following` accept
`limit` and `cursor`. They return the account's normal live keyset page. POST to
the same routes with `{hanaId, saved}` or `{authorPrincipalId, following}`.
The boolean sets the desired relation, including removal when false. The
success DTO carries the same fields and `durability: 'committed'`.
GET `/v1/registry/hanas/:hanaId/author-state` returns the verified viewer's existing
following state. For a known state, `following.following` is a boolean. An
unavailable state carries a null value and a reason. The shared client types live at
`@hanamesh/api-contracts/registry/personal`.

Raw Usage event reads and withdrawal retain device-local scope. Wallet changes,
chain prepares and transactions, login-method changes, device binding and new
plugin claims retain their existing credential requirements.

## Market Host installation confirmation

On a confirmation failure `error.code` remains diagnostic and `error.kind`
carries the DSH installation failure category if supplied by the installer.
The value set is published at `@hanamesh/api-contracts/host/install-confirmation`.
Missing or unrecognized categories use the generic UI message. The native DSH installation result reports the same category at `packageResult.kind`. Both client paths look up the same published enum.
