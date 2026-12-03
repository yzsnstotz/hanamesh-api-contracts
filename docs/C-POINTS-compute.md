# C-POINTS · 算力准入

在既有 UsageAdmissionEvent 上添加 `action:'compute'` 分支和 `compute`、`evidence`。配对使用由 Custody 校验，Usage 校验设备签名并在同事务转交。token 计量沿用 C-USAGE，算力当量按已批准的服务端美元模型价格折算。1 当量对应 0.01 美元标价。未知价格时该事件折算为 0 美元、标记 `pending-pricing`，以后以可信事实追加重审。结算保留定价版本。

新增准入码 `USAGE_POINTS_COMPUTE_DAILY_LIMIT`、`USAGE_POINTS_COMPUTE_UNPAIRED`、`USAGE_POINTS_COMPUTE_OVER_EVENT_CAP`，新增账本 kind `points-compute`、待入账 kind `compute`，积分 breakdown 和 userPoints 增 `compute`。工厂兑换设置等价于 1 美元 10 分。未绑定及已绑定自报等级日上限分别为 20 分与 200 分，VCN 验证等级无日上限。账户 20% 上限继续适用。应用原阈值的阈上区间，曲线由 install、use、compute 各自的幂指数控制，`p=0.5` 沿用 sqrt，`p=1` 为线性。
