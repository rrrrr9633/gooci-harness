---
name: yanwei-power
description: 延伟电力一期。图文档、订单、质检、发货。只打 http://127.0.0.1:17888/api/mod，不直打包内路径。
---

# 延伟电力

总线（允许直连）：`http://127.0.0.1:17888/api/mod`
无 `X-Yanwei-Handoff` 时是本机演示人，仍可读写演示数据。不要扫其它端口，不要翻源码。

| 砖块 | appCode | pack | 入口 |
|---|---|---|---|
| 图文档 | EXT_YANWEI_ARCHIVE | archive | `?entry=draw` |
| 质检 | EXT_YANWEI_QUALITY | qc | `?entry=qc` |
| 订单 | EXT_YANWEI_ORDER | order | `?entry=order` |
| 报告生成器 | EXT_YANWEI_REPORT | ship | `?entry=delivery` |

先：

```bash
curl -sS -m 3 http://127.0.0.1:17888/api/mod/manifest
```

再：

```bash
curl -sS -m 8 http://127.0.0.1:17888/api/mod/invoke \
  -H 'Content-Type: application/json' \
  -d '{"pack":"<pack>","op":"<op>","args":{}}'
```

读 op：

- archive：`docs.tree` `docs.list` `docs.get` `fill.docs` `fill.list` `fill.get` `match.board` `match.resolve` `match.packs`
- order：`orders.board` `orders.get` `orders.parse` `customers.tree` `customers.orders`
- qc：`tasks.board` `tasks.get` `std.board` `tpls.list` `tpls.get`
- ship：`draft.get` `pick.lines` `reports.board` `reports.get` `records.list` `board.day` `due.board`

`orders.parse` 只拆表不落库。匹配页模板是填参模板，不是质检报告模板。
