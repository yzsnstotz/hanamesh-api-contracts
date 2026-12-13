# C-POINTS · 算力准入

在既有 UsageAdmissionEvent 上添加 `action:'compute'` 分支和 `compute`、`evidence`。配对使用由 Custody 校验，Usage 校验设备签名并在同事务转交。token 计量沿用 C-USAGE，Provider Registry 按已批准的价格版本把 token 换算成美元微分，Custody 再换算成算力当量和积分。1 当量对应 0.01 美元标价。未知价格时该事件折算为 0 美元、标记 `pending-pricing`，以后以可信事实追加重审。结算保留定价版本。

新增准入码 `USAGE_POINTS_COMPUTE_DAILY_LIMIT`、`USAGE_POINTS_COMPUTE_UNPAIRED`、`USAGE_POINTS_COMPUTE_OVER_EVENT_CAP`，新增账本 kind `points-compute`、待入账 kind `compute`，积分 breakdown 和 userPoints 增 `compute`。工厂兑换设置等价于 1 美元 10 分。未绑定及已绑定自报等级日上限分别为 20 分与 200 分，VCN 验证等级无日上限。账户 20% 上限继续适用。应用原阈值的阈上区间，曲线由 install、use、compute 各自的幂指数控制，`p=0.5` 沿用 sqrt，`p=1` 为线性。

## 同回合配对及 Provider Registry 折算

使用 `compute.useEventId` 查询原已受理 `use`。Custody 核对同设备、同插件及同渠道。事件发生时间可辅助审计，配对键为事件 UUID。

**编排最新裁定**。Host 将 Provider Registry 的 `module.modelPricing.quote(measurements, {context, priceVersion?})` 装配给 Custody，原样传入准入事务的 `WriteContext`。`measurements` 为 C-USAGE 的 provider、model 及非缓存输入、缓存写（含可选 TTL）、缓存读和输出观测。报价回包为 `{status,priceVersion,usdMicros}`。`priced` 表示以批准的快照成功报价，`unpriced` 表示模型未知、计量不可用或缺可信费率，此时 `usdMicros:0`。能确定已批准版本时仍返回该版本，未能选定批准版本时为 null。

Registry 用 USD／百万 token 的十进制字符串存单价。整数和小数各最多 18 位。以精确整数累计整条算力事件，再对美元微分做一次 half-up。`usdMicros` 为 JSON 安全非负整数，百万分之一美元。Custody 按 10000 usdMicros = 1 当量、1 美元 = 10 分换算；对 unpriced 保留待定价重审。原价留在 Provider Registry，费用重审经其报价接口进行。

交叉验收用 `@hanamesh/api-contracts/custody/points-compute/price-book.fixture.json`，覆盖批准版、精确小数、明确免费、TTL 费率、priced 和 unpriced。

**0.38.0**：`ComputeQuoteInput` 增加可选 `promptTokens`。Custody 把事件的 `compute.promptTokens` 原样透传给 `quote`（不均分、不求和）；省略或 `unavailable` 时 Provider Registry 按基础价。分档规则归 Provider Registry（取已越过的最高门槛，整条计量按该档计）。
