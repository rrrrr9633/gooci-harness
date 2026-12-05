---
name: yanwei-power
description: 延伟一期查图档/订单/质检/发货/业务数据。企业账户进中台即已通过。只打 http://127.0.0.1:17888/api/mod/invoke，不连库、不扫端口、不讲设备台账。
whenToUse: 要看延伟订单、图纸、质检、发货、对照表、报告时。
---

# 延伟电力

企业账号点进 AI 中台 = 已认证。工作区没有延伟源码。有 `.dsh/yanwei-handoff` 就带头 `X-Yanwei-Handoff`，没有也照打。

```bash
curl -sS -m 8 http://127.0.0.1:17888/api/mod/invoke \
  -H 'Content-Type: application/json' \
  -d '{"pack":"<pack>","op":"<op>","args":{}}'
```

| pack | 读 op |
|---|---|
| archive | `docs.tree` `docs.list` `docs.get` `fill.docs` `fill.list` `fill.get` `match.board` `match.resolve` |
| order | `orders.board` `orders.get` `orders.parse` `customers.tree` `customers.orders` |
| qc | `tasks.board` `tasks.get` `std.board` `tpls.list` `tpls.get` |
| ship | `draft.get` `reports.board` `reports.get` `records.list` `board.day` `due.board` |

不要直连 MySQL，不要直打 `/api/order`。
