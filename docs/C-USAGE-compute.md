# C-USAGE · v2 算力事件

客户端沿现有设备鉴权与网站同意代次，将 `action: 'compute'` 发往 `POST /v2/usage/events`。DSH、Claude Code、Codex 均可提交。每条只对应一个插件的已签名 use 事件，`compute.useEventId` 为该事件的 UUID。客户端均分多插件回合的用量，纯聊天无事件。证据为 `{level:'self-reported',scheme:null,ref:null,receipt:null}`。未来的受信证据等级已占名，由服务端验证端口管理。

Claude Code 和 Codex 继续携带 v2 的 feature、success 与成对可选的远程插件标识。DSH compute 只携带 channel，仍须提供 v2 同意代次 nonce。v1 事件及 v2 install/use 保持原签名字节。receipt 继续仅供 v1 use。

计量每项以 `{state:'reported',value:非负整数}` 或 `{state:'unavailable',value:null}` 表达。输入只计未命中缓存部分。输出已包含推理，推理只作明细。缓存写总量必须提供该测量形状，已知 TTL 时可同时带 5 分钟和 1 小时两项。两项均已报告时，如总量已报告，其和必须等于总量。总量缺失时，已报告的分项仍计入事件上限。累计非缓存输入、缓存写、缓存读、输出不得超过公开设置 `computeMaxTokensPerEvent`（本期上界 2,147,483,647），推理和缓存写明细不重复计算。一个事件的 use 引用不得指向自身。事件验证还使用 C-USAGE 的 Hana ID、安全短 ID、时间及授权规则。

签名为 UTF-8 JSON。依次为 `deviceId,hanaRef,action,occurredAt,eventId,nonce,channel,feature?,success?,remotePluginId?,remotePluginName?,compute,evidence`。嵌套字段顺序以导出的 `canonicalComputeUsageEvent` 为准。顶层与嵌套 JSON 原有键顺序不影响签名。服务端原始行与同事务接受钩子携带 compute、evidence。只含短模型标识、用量数字、同意代次及使用事件引用，不含会话内容。

`compute.useEventId` 在签名内。Custody 另核原事件已经受理为 use，且设备、插件与渠道都相同。Usage 的 `contract/fixtures.json` → `consumer.computeSigning` 为三渠道各提供同回合 use 和 compute 的签名原文及事件。
