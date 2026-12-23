# @hanamesh/api-contracts

This package exposes the pinned quote-v2 provider types and exact ABI artifacts,
plus the isolated [C09 search-miss export response schemas](docs/search-miss-export.md)
at `/host/search-miss-export`.
The root and `/chain/quote-v2` export QUOTE_V2_CONTRACT metadata; provider functions are not runtime
stubs. Type-only exports describe the provider snapshot recorded in provenance.

Canonical contracts: https://github.com/yzsnstotz/hanamesh-docs/blob/main/contracts/C-CHAIN-RELEASE-QUOTE-V2.md
and C-CONTRACTS-RELEASE-QUOTE-V2.md in the same directory. ABI revision is 2.4.0.

Run `npm ci` and `npm test` (unit checks and strict TypeScript). No old generations, fee-token
schemas or unused service declaration families are exported or shipped.

The current token artifact includes OpenZeppelin 5.3.0 ERC20Permit and ERC20Votes.
Votes use ERC-6372 timestamps (`CLOCK_MODE() == "mode=timestamp"`). Holders must
explicitly delegate (including to themselves) before their balance counts as voting
power. No application automatically delegates. Permit uses the token name, version
`1`, chain ID and token address as its EIP-712 domain, with the OZ shared nonce.

The ABI 2.4.0 declarations mirror the ABI-facing Chain 0.41.0 reader snapshot listed in
`contracts/chain/quote-v2/provenance.json`, which records its commit and declaration SHA256.
The quote-list declarations (`listQuotes`, `QuoteV2QuoteList`) follow Chain 0.49.1, recorded there as `quoteListDeclarations`.
The release-start declarations follow the Chain candidate pinned in `releaseStartDeclarations`.
`readReleaseStart` and `readReleaseState` derive the start from Bond state at a confirmed block.
For a started campaign, `releaseStartFacts` returns `trigger` and UTC `startedAt` alongside the
common evidence. Use `source.blockNumber` and `source.blockHash` to identify the observation block.
The market reader exposes `readMarketAnchor`, `withMarketAnchorScope`,
`readMarketHead`, `readMarketWindow`, `readMarketState`, and `readBondLive`.
Window and state reads carry explicit anchors and sealed binding/carry facts;
live reads use the verified binding. The readonly RPC batch method union includes
`eth_chainId`. `createQuoteV2Reader` requires `readRpcBatch` at both type exports;
omitting it or passing `undefined` is invalid.

The retired direct market, quote and personal Bond readers, their batch helpers
(including `withMarketReadBatch`), and their retired DTOs are removed. Consumers
must use the current provider ports. ABI revision 2.4.0 removes standalone migration/deferred-state interfaces and
adds pair graduation and rotatable, distinct admission/root signers. This package supplies declarations and contract metadata only.

The five-provider alignment audit, including the contracts owned by Indexer,
Registry, Custody and Semantic, is in [docs/provider-alignment-0.22.13.md](docs/provider-alignment-0.22.13.md).
Those providers continue to export their own public contracts.

Consumers should use the API Contracts version declared by their own release. For Host, use
its exact API Contracts peer and the Chain commit resolved in that release's lockfile.
Import newer SDK-only reader methods and RPC helpers from `@hanamesh/server-chain/quote-v2`.

New live facts use migrated, closedAt,
migratedAt and closingQuote; migrationState has only open/completed. migrationQuote is the Bond
contribution, migrationPoolQuote includes donations. Provider declarations expose signer rotation
and advanceEpoch builders, and require a verified official pool for reserve/claim recipient guards.
Runtime still exports metadata only; implementations remain in Chain.

Claim context requires both the verified issuance pool and the actual right recipient from the trusted
state for the same campaign/entitlement IDs; the sender may be a relayer.


Host ops manifest HTTP 契约与 JSON Schema：[`docs/ops-manifest.md`](docs/ops-manifest.md)，公开子路径 `@hanamesh/api-contracts/host/ops-manifest`。清单由运行中的 Host 声明，本包不维护页面名单。

观测台只读 DTO 与 JSON Schema 候选：[`docs/observatory.md`](docs/observatory.md)，子路径
`@hanamesh/api-contracts/ops/observatory`。每个指标附来源与 available/pending/manual；
模块拥有统计与授权，Host 只组合。观测契约沿正式 v0.26.0 基点保留；0.35.0 增加储备分页、钱包身份覆盖和平台 gas 记账覆盖；0.34.0 在目录查询上加推荐排序说明与 `direction`、发现条目可带 `screenshots` 与 `hostRequirement`、观测台作业声明带模块九语 `displayName`；0.33.0 在目录卡片上加 Indexer 给出的 `hanameshOfficial`；0.32.0 把发现详情的评分卡换成 v2（新增实用价值维度、卡片来源语言和按语言的翻译，总分由平台计算），沿用目录查询、观测台伴随契约、localized-v2 与本人发行读口。

OB1 追加的 ops 页面声明候选采用 manifest schemaVersion 2：模块必填
`group: {id,labelKey,order}`、组内 `order`、`permission: {policyId}`；Host 组合 `pages`，
原精确 GET 允许集 `paths` 保留独立职责。见 [`docs/ops-manifest.md`](docs/ops-manifest.md)。
当前包候选版本 **0.40.0** 给单卡详情加两个可选字段 `delistedReason`（只有 `repository-unavailable` 一个值）和 `unverifiedNpmPackages`，列表都不带。0.39.0 更新 Quote V2 类型。调用方通过 `listQuotes({quotes})` 指定报价币，释放起点的确认块从 `source` 读取。0.38.1 把目录安装方式的 `marketplaceSource` 限定为 Claude 和 Codex 的 `kind:'agent'` 方式，其他渠道或安装方式带上它会校验失败。0.38.0 增加第四渠道 `antigravity`（目录查询、卡片、安装方式、发现页与算力用量）和算力事件可选的 `compute.promptTokens`（只用于选分档价）。0.37.3 把评分卡导入改为 v3（条目分、展示分换算版本、主领域与相关度）。0.37.2 增加算力用量和点数契约。0.37.1 补齐观测台作业声明的 `heavy` 资源。0.37.0 将目录概述收束为事实，卡片的能力短句由评分卡 `ratingSummary.oneLiner` 提供。0.36.0 引入的绑定设备账号读口、市场关系和安装回执契约继续可用。观测声明的文本、actor 访问、路由绑定及覆盖与结算快照见 [观测台伴随契约](docs/ops-companions.md)。Host 与 Web 的同批采用由编排协调。

编排11-19更正的 feeTo 协议手续费采用结构化 Factory 设置和 LP 持仓页：
`ObservatoryIncome.protocolFees` / `ObservatoryParameter.protocolFee`，已持有、未铸费LP、
可提取底层资产分开；详见 [`docs/observatory.md`](docs/observatory.md)。

## Shared plugin discovery candidate

`@hanamesh/api-contracts/catalog/discovery` exports the common list/search/detail DTOs and JSON Schema2020-12; see [catalog-discovery.md](docs/catalog-discovery.md). Indexer owns scoring/taxonomy/evidence projection; Web and the independent Market render the same fields. Final additive minor version is assigned by orchestration.


Shared nine-language text: `@hanamesh/api-contracts/catalog/localized` exports `Locale`,
nonempty sparse `LocalizedText`, `LOCALES` and JSON Schema2020-12.
API0.28.0 replaces discovery's three-key text with `localized-v2`; see
[catalog-localized.md](docs/catalog-localized.md) for fallback and consumer follow-up.


Own issuer reads: API0.29.0 adds `@hanamesh/api-contracts/issuer/read` and its schema;
see [issuer-read.md](docs/issuer-read.md). Identity owns current attached-wallet scope,
Registry owns bounded public Hana names, Indexer owns authenticated time/token pages,
and Host composes those public ports. API 0.30.0 adds an exact issuance total and the
[independent frozen issuer rewards contract](docs/issuer-account.md).

## Custody 0.39.0 HTTP candidates

- [Issuance quotes and point phases](docs/custody-issuance-quote.md)
- [Pending registration and deadline notices](docs/custody-release-notice.md)

Bound-device account views and Market installation failure categories: [device account reads](docs/device-account-reads.md).
