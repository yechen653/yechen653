# 项目实践 · 叶晨

这里记录我参与和构建的项目。个人介绍与联系方式请看[主页 README](./README.md)，在线主页在 [yechen.fun](https://yechen.fun/)。

## Fast-Https

**Go 高性能 Web 服务器与反向代理** · 核心开发者 / 后端架构 · openEuler 社区开源项目

推进反向代理高可用架构、协议与传输层安全加固，以及核心协议栈性能演进。

**技术栈** Go、HTTP/1.1、HTTP/2、TLS/ACME、负载均衡

- 扩展多上游代理，支持轮询、平滑加权轮询、最少连接和 `ip_hash`，并按请求幂等性分级故障重试。
- 实现主动与被动健康检查、熔断半开探活和生命周期绑定的后台探测，降低节点恢复惊群并避免热重载协程泄漏。
- 修复 Chunked 溢出与多类 HTTP 请求走私问题，补齐长连接限流复检，并默认验证上游 HTTPS 证书。
- 完成五类端到端 TCP 压测，单机压测超过 50 万 QPS，并据此分析协议适配层的吞吐瓶颈。

[查看 GitHub 源码](https://github.com/ncepu-iDealStudio/Fast-Https)

## Smart Shop

**个人商家智能店铺系统** · 独立开发 / 全栈

面向个人商家的商城与管理系统，覆盖订单、库存、经营数据分析和 AI 店铺管家。

**技术栈** Java 21、Spring Boot 3.5、MySQL、Redis、RocketMQ、Vue 3、Pi Agent

- 用状态机、条件更新、CAS、唯一索引与幂等标识治理订单并发，并修复 MySQL RR 下快照读引起的支付状态误判。
- 以原子扣减和有序加锁保障库存，通过延迟消息、定时扫表、CAS 与 Outbox 处理超时关单和最终一致性。
- 将订单列表 N+1 查询从 101 条降至 2 条，以复合游标分页改善深分页，并组合空值缓存、TTL 抖动和互斥重建治理缓存。
- 接入受控 AI 管家和 NL2SQL，使用工具白名单、只读校验及高风险人工审批保护业务数据。

[前台商城](https://ims.yechen.fun/) · [管理后台](https://ims-admin.yechen.fun/)

## JobInsight

**LLM Agent 求职准备系统** · 三人团队 / 核心后端

为求职准备提供岗位分析与学习内容，负责工作流编排、任务异常治理、检索工程化和 MCP 服务。

**技术栈** Python、FastAPI、LangGraph、PostgreSQL、Redis、Celery、Vue 3、SSE、MCP

- 基于 LangGraph 构建含两组并行分支的九节点工作流，以 PostgreSQL JSONB 原子合并并行状态并支持部分成功。
- 使用多路检索与 RRF 融合，要求面试题和学习资料关联岗位原文或检索证据，降低无依据生成。
- 通过 Celery、Redis Pub/Sub 与 SSE 推送长任务进度，配合状态探针、断线重连和轮询恢复任务终态。
- 实现模型调用成本审计及 HTTP/stdio 双模式 MCP Server，供外部 Agent 复用岗位分析能力。

## 个人主页

以 Three.js 构建的沉浸式三维星际主页。它通过多段航线、天体场景和自由观测交互介绍我的经历与作品，并在 `/profile/` 提供红白编辑风格的文字档案。

**技术栈** Three.js、Vite、JavaScript、WebGL、GLSL、Docker

- 使用分段镜头航线连接地球轨道、月球前哨、土星、数据星座、月面和深空信标。
- 支持滚动导航、自由观测、响应式布局、减少动态效果偏好和无 WebGL 降级内容。
- 个人档案使用独立静态页面，方便快速阅读和分享。

[打开个人主页](https://yechen.fun/) · [查看仓库](https://github.com/yechen653/yechen653)
