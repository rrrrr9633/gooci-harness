---
name: gooci-mod
description: 业务包挂上谷器 AI 中台的插口。每个包只接 manifest + invoke。不要在「能否连接」时加载本技能。
whenToUse: 只在做新包或改接线时。问延伟连没连上不要加载。
---

# 业务包挂上 AI 中台

只在做新包、改接线时用。问「延伟连上了吗」去 `gooci-ai-hub`，不要读本文件、不要读仓库源码。

```
工作台点 AI 中台 → 客户沙箱里的 harness 界面 :8888
  → GET  {apiOrigin}/api/mod/manifest
  → POST {apiOrigin}/api/mod/invoke   { pack, op, args }
```

清单字段：`protocol=gooci.mod/v1`，`system`，`packs[]`：`pack` `appCode` `name` `entry` `ops[]`（`name` `risk` `args` `note`）。

本机延伟 `apiOrigin`：`http://127.0.0.1:17888`。这是登记地址，允许直连。

身份：请求可带 `X-Yanwei-Handoff`。没有票 → 本机演示人。不要直改库。

不要：给包再开 `/api/ai/...`；直打包内路径；扫端口；改 harness 源码。
