# C-POINTS · 算力准入

在既有 UsageAdmissionEvent 上添加 `action:'compute'` 分支和 `compute`、`evidence`。配对使用由 Custody 校验，Usage 校验设备签名并在同事务转交。token 计量沿用 C-USAGE，算力当量按已批准的服务端美元模型价格折算。1 当量对应 0.01 美元标价。未知价格时该事件折算为 0 美元、标记 `pending-pricing`，以后以可信事实追加重审。结算保留定价版本。

新增准入码 `USAGE_POINTS_COMPUTE_DAILY_LIMIT`、`USAGE_POINTS_COMPUTE_UNPAIRED`、`USAGE_POINTS_COMPUTE_OVER_EVENT_CAP`，新增账本 kind `points-compute`、待入账 kind `compute`，积分 breakdown 和 userPoints 增 `compute`。工厂兑换设置等价于 1 美元 10 分。未绑定及已绑定自报等级日上限分别为 20 分与 200 分，VCN 验证等级无日上限。账户 20% 上限继续适用。应用原阈值的阈上区间，曲线由 install、use、compute 各自的幂指数控制，`p=0.5` 沿用 sqrt，`p=1` 为线性。

## 同回合配对及 Host 注入的价格书

使用 `compute.useEventId` 查询原已受理 `use`。Custody 核对同设备、同插件及同渠道。事件发生时间可辅助审计，配对键为事件 UUID。

Host 将 Provider Registry 的 `module.modelPricing.lookupComputePrice` 装配成 Custody 的 `computePrices` 受信读口，原样传入准入事务的 `WriteContext`。接口输入为 `{provider,model}`，返回当前批准快照的 `{version,usdPerMillion}` 或 null。两个标识沿 C-USAGE 的短 ID，精确匹配；同一 provider 前缀的 `model` 可省略此前缀。版本由规范化价格书的 SHA-256 标识。待审版本不参与读取。

`usdPerMillion` 对应 `inputTokens,cacheWriteTokens,cacheWrite5mTokens,cacheWrite1hTokens,cacheReadTokens,outputTokens`，每项为 USD／百万 token 的非负十进制文本，最多 18 位整数和 18 位小数，无指数；`'0'` 表示明确免费，null 表示无可信单价。LiteLLM 的 USD／token 数字用原始十进制词法移位，超过精度的文件拒绝暂存。未拆分的缓存写必须有一项适用的通用费率，无法判明时返回 null。未知模型的读口返回 null，Custody 写待定价并给 0 分。换算归 Custody，在毫分入账边界取整。

交叉验收用 `@hanamesh/api-contracts/custody/points-compute/price-book.fixture.json`，覆盖已批准价表、精确小数、明确免费、未知费率及未知模型。
