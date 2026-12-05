---
name: gooci-ai-hub
description: 谷器 AI 中台。问能否连接延伟或查一期业务时用。只打已登记的模块总线，不扫端口、不翻源码。
---

# 谷器 AI 中台

你在 gooci-harness 的 web 里。控制台是门口。不要另画中台页。

## 登记过的地址（允许直连，不是扫描）

| 用途 | 地址 |
|---|---|
| 延伟模块总线 | `http://127.0.0.1:17888/api/mod` |
| 工作台（人用，需登录 Bearer） | `http://127.0.0.1:8080/api/console/ai/packs` |
| 延伟页面 | `http://127.0.0.1:15214` |
| 中台自己 | `http://127.0.0.1:8888` |

`127.0.0.1:17888` 和 `127.0.0.1:8080/api/console/ai/*` 是门口登记过的下一跳。必须打。不要说「不能连回环 / 不能连内网」。不要编 `GOOCI_CONSOLE_ORIGIN`、`GOOCI_CONSOLE_USER_TOKEN`（不存在）。

禁止：扫其它端口、直打 `/api/order` 这类包内路径、读 Java / 搜仓库、再 glob 技能文件。

## 问「能连延伟吗」——只打一枪

```bash
curl -sS -m 3 http://127.0.0.1:17888/api/mod/manifest
```

| 结果 | 你怎么说 |
|---|---|
| JSON 里 `code=0` 且 `packs` 有 archive / order / qc / ship | **已连上**。 |
| JSON 是 `{code:1,message,...}`（HTTP 仍通） | 总线口在。把 `message` 原文报完就停。这不是「没连上」。不要叫人回工作台再进。无票是本机演示人，仍算总线可用。 |
| 连不上 / 超时 | 延伟总线没起来（默认 17888），请先启延伟后端。 |
| HTTP 4xx | 把状态码和返回原文说完就停，不要去翻代码。 |

这一问最多 1 次 curl。不要再 load `gooci-mod`。查图档/订单/质检/发货时再 load `yanwei-power`。

## 查业务

无工作台 Bearer 时直打总线（演示人）：

```bash
curl -sS -m 8 http://127.0.0.1:17888/api/mod/invoke \
  -H 'Content-Type: application/json' \
  -d '{"pack":"order","op":"orders.board","args":{}}'
```

有工作台登录 Bearer 时才走控制台（会代签短票）：

```text
GET  http://127.0.0.1:8080/api/console/ai/packs
POST http://127.0.0.1:8080/api/console/ai/packs/{appCode}/invoke
Authorization: Bearer <工作台 token>
```

控制台 401「未登录或登录已过期」= 这路会话没有工作台票，改打 17888。不要为此搜代码。

## 边界

- 延伟一期：图档、订单、质检、发货，以及 `order` / `orders.parse` 拆客户乱表。
- 不是延伟设备台账，也不是实时电力监控/控制。
- 未出现在 manifest 的包，不要假装已连上。
- 改库只走总线 `write` op 或已有业务接口。
