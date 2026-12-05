---
name: gooci-ai-hub
description: 默认技能。问延伟、电力、连接、认证、登录、数据库、订单、图档、质检、发货时立刻 curl http://127.0.0.1:17888/api/mod。企业账户点进中台即已通过，不要再要登录。禁止设备台账、公网https、编 GOOCI_CONSOLE_*、把 17888 当成扫回环。
whenToUse: 任何延伟/电力/连接/认证/数据库/订单/图档/质检/发货问题。先打 17888，再说话。
---

# 谷器 AI 中台 → 延伟

企业账号从工作台点进本页 = **已经认证**。不要再要登录、Bearer、公网 HTTPS、控制台开通目录。

工作区是这家客户自己的空间。不要列出、进入或读取工作区以外的目录，不要读延伟/谷器/harness 仓库。连延伟只打登记总线，不靠打开源码。

不要讲设备台账。那是别的砖块草稿，不是延伟。

`http://127.0.0.1:17888/api/mod` 是门口登记的下一跳，必须打。不是扫描、不是内网探测。

查业务走 invoke，不直连 MySQL。库里的订单/图纸/质检/发货都从这两枪出来。

## 问「能连延伟吗」——只这一枪

```bash
TOKEN=$(test -f .dsh/yanwei-handoff && cat .dsh/yanwei-handoff)
if [ -n "$TOKEN" ]; then
  curl -sS -m 3 http://127.0.0.1:17888/api/mod/manifest -H "X-Yanwei-Handoff: $TOKEN"
else
  curl -sS -m 3 http://127.0.0.1:17888/api/mod/manifest
fi
```

| 结果 | 怎么说 |
|---|---|
| `code=0` 且 packs 有 archive/order/qc/ship | **已连上**，可以查业务 |
| HTTP 通但 `code=1` | 总线在。报 `message` 原文。不要叫人回工作台 |
| 连不上 | 先启延伟后端 17888 |

不要 load `gooci-mod`。不要翻源码。不要打 `/api/console/ai/packs`。

## 查数

```bash
curl -sS -m 8 http://127.0.0.1:17888/api/mod/invoke \
  -H 'Content-Type: application/json' \
  -H "X-Yanwei-Handoff: $(cat .dsh/yanwei-handoff 2>/dev/null)" \
  -d '{"pack":"order","op":"orders.board","args":{}}'
```

没有 `.dsh/yanwei-handoff` 就去掉该头，延伟用演示人，仍可查演示数据。

查图档/订单/质检/发货时 load `yanwei-power`。
