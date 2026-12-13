# C-USAGE · v2 算力事件

客户端沿现有设备鉴权，将 `action: 'compute'` 发往 `POST /v2/usage/events`。DSH、Claude Code、Codex、Antigravity 均可提交。每条只对应一个插件的已签名 use 事件，`compute.useEventId` 为该事件的 UUID。客户端均分多插件回合的用量，纯聊天无事件。证据为 `{level:'self-reported',scheme:null,ref:null,receipt:null}`。未来的受信证据等级已占名，由服务端验证端口管理。

Claude Code、Codex 和 Antigravity（渠道 id `antigravity`，Google Antigravity 桌面 App、IDE 与 `agy` 命令行共用）携带 v2 的 feature、success 与成对可选的远程插件标识，nonce 须带 active 网站同意代次 `g<consentId>.<后缀>`。

**编排裁定 12-03，待 owner 追认**。DSH compute 由桌面现有同意弹窗授权，沿用 v1 的普通设备 nonce，格式为首字符字母数字、其后字母数字及 `_.:-`，总长 1–128。客户端只在已有 DSH 同意允许上报时发送。服务端 v2 对 `channel:'dsh'` 按既有 DSH 设备鉴权，无网站同意代次；DSH compute 省略 feature、success 和远程标识，配对可指向既有 v1 DSH use。撤回沿用 `DELETE /v1/usage/me/devices/:deviceId/events`。v1 事件及 v2 install/use 保持原签名字节。receipt 继续仅供 v1 use。

计量每项以 `{state:'reported',value:非负整数}` 或 `{state:'unavailable',value:null}` 表达。输入只计未命中缓存部分。输出已包含推理，推理只作明细。缓存写总量必须提供该测量形状，已知 TTL 时可同时带 5 分钟和 1 小时两项。两项均已报告时，如总量已报告，其和必须等于总量。总量缺失时，已报告的分项仍计入事件上限。累计非缓存输入、缓存写、缓存读、输出不得超过公开设置 `computeMaxTokensPerEvent`（本期上界 2,147,483,647），推理和缓存写明细不重复计算。一个事件的 use 引用不得指向自身。事件验证还使用 C-USAGE 的 Hana ID、安全短 ID、时间及授权规则。

签名为 UTF-8 JSON。依次为 `deviceId,hanaRef,action,occurredAt,eventId,nonce,channel,feature?,success?,remotePluginId?,remotePluginName?,compute,evidence`。嵌套字段顺序以导出的 `canonicalComputeUsageEvent` 为准。顶层与嵌套 JSON 原有键顺序不影响签名。服务端原始行与同事务接受钩子携带 compute、evidence。只含短模型标识、用量数字、同意代次及使用事件引用，不含会话内容。

`compute.useEventId` 在签名内。Custody 另核原事件已经受理为 use，且设备、插件与渠道都相同。Usage 的 `contract/fixtures.json` → `consumer.computeSigning` 为四渠道各提供同回合 use 和 compute 的签名原文及事件。

**提示长度 `compute.promptTokens`（0.38.0，编排 12-13，配合 Provider Registry 长上下文分档价）**：可选三态计量，四渠道共用。值为本事件所计请求中**单次请求提示长度的最小值**（编排 12-13 裁定：积分首要不多算，只有全部请求都过线才按高档，否则按基础价，最多少算）。单次请求提示长度**按各家原生口径**（Anthropic「A request’s prompt length counts all of its input tokens, including cache reads and cache writes」、Gemini「prompts > 200k tokens」、LiteLLM `prompt_tokens`）：

| 渠道 | 单次请求提示长度 |
|---|---|
| Claude Code（`claude`） | `input_tokens + cache_read_input_tokens + cache_creation_input_tokens` |
| Codex（`codex`） | `input_tokens`（OpenAI 的 input 已含 cached，无缓存写） |
| Antigravity（`antigravity`） | 未缓存输入 + 缓存输入 |
| DSH（`dsh`） | 已归一的 `input + cacheRead + cacheWrite` |

它只用于选价格档，整条事件的 token 按该档计；它是请求的属性，客户端把一回合按插件均分时**不均分**、也不求和。客户端拿不到逐请求数时省略；省略或 `unavailable` 按基础价（与 0.37 行为相同）。签名顺序：位于 `compute.reasoningTokens` 之后；省略时签名字节与 0.37 相同。
