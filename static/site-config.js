// 公开主页资料。姓名按主页所有者要求使用“叶晨”，其余内容来自最新简历。
window.SITE_CONFIG = {
  displayName: "叶晨",
  profile: {
    title: "后端工程 × AI Agent",
    target: "后端开发 / AI Agent 应用开发实习生",
    summary:
      "华北电力大学软件工程本科在读，专注后端系统与 AI 应用。喜欢把协议、并发和数据一致性问题拆清楚，再把 Agent 工作流落到真实业务里。",
    education: {
      school: "华北电力大学（211）",
      major: "软件工程",
      degree: "本科在读",
      dates: "2024.09 — 2028.06",
      location: "北京",
    },
    journey: [
      {
        title: "华北电力大学 · 软件工程",
        description: "本科在读 · 2024.09—2028.06 · 北京",
      },
      {
        title: "Go 网络服务与协议工程",
        description:
          "参与 Fast-Https 开源项目，围绕反向代理、高可用、传输安全与性能测试持续演进。",
      },
      {
        title: "后端系统与 AI Agent 应用",
        description:
          "独立构建智能店铺系统，并在 JobInsight 团队中负责 LangGraph 工作流、检索和 MCP 服务。",
      },
    ],
    stack: [
      {
        title: "Go · 网络与代理",
        description:
          "熟悉 Go 并发与网络协议，实践 Web 服务器、反向代理、HTTP/1.1 与 HTTP/2、TLS、负载均衡、健康检查、熔断限流和协议安全加固。",
        items: ["Go", "HTTP/1.1", "HTTP/2", "TLS", "负载均衡"],
      },
      {
        title: "Java · 后端工程",
        description:
          "使用 Java 21、Spring Boot 3 与 MyBatis 开发业务系统，实践状态机、CAS 并发控制、MySQL 事务与 ReadView 排查、Outbox 最终一致性，了解 Spring Cloud。",
        items: ["Java 21", "Spring Boot 3", "MyBatis", "Spring Cloud"],
      },
      {
        title: "Python · AI 应用",
        description:
          "使用 FastAPI、LangGraph 与 Celery 构建多节点 LLM 工作流和 Agent 服务，实践结构化输出、NL2SQL、多路检索 RRF、MCP Server 与成本审计。",
        items: ["FastAPI", "LangGraph", "Celery", "RRF", "NL2SQL", "MCP"],
      },
      {
        title: "数据 · 中间件",
        description:
          "使用 MySQL、PostgreSQL、Redis 与 RocketMQ，实践 N+1 和游标分页优化、MVCC、Cache-Aside、JSONB 原子更新及延迟消息兜底。",
        items: ["MySQL", "PostgreSQL", "Redis", "RocketMQ"],
      },
      {
        title: "前端 · 工程化",
        description:
          "使用 Vue 3、Vite、Pinia 完成前后端联调，熟悉 Linux、Docker、Nginx、WebSocket/SSE、QPS/P99 性能压测与自动化回归测试。",
        items: ["Vue 3", "Vite", "Linux", "Docker", "WebSocket / SSE"],
      },
    ],
    projects: [
      {
        name: "Fast-Https",
        subtitle: "Go 高性能 Web 服务器与反向代理",
        role: "核心开发者 / 后端架构 · openEuler 社区开源项目",
        summary:
          "推进反向代理高可用架构、协议与传输层安全加固，以及核心协议栈性能演进。",
        stack: "Go · HTTP/1.1 · HTTP/2 · TLS/ACME · 负载均衡",
        highlights: [
          "扩展多上游代理，支持轮询、平滑加权轮询、最少连接和 ip_hash，并按请求幂等性分级故障重试。",
          "实现主动与被动健康检查、熔断半开探活和生命周期绑定的后台探测，降低节点恢复惊群并避免热重载协程泄漏。",
          "修复 Chunked 溢出与多类 HTTP 请求走私问题，补齐长连接限流复检，并默认验证上游 HTTPS 证书。",
          "完成五类端到端 TCP 压测，单机压测超过 50 万 QPS，并据此分析协议适配层的吞吐瓶颈。",
        ],
        links: [
          {
            label: "GitHub 源码",
            url: "https://github.com/ncepu-iDealStudio/Fast-Https",
          },
        ],
      },
      {
        name: "Smart Shop",
        subtitle: "个人商家智能店铺系统",
        role: "独立开发 / 全栈",
        summary:
          "面向个人商家的商城与管理系统，覆盖订单、库存、经营数据分析和 AI 店铺管家。",
        stack: "Java 21 · Spring Boot 3.5 · MySQL · Redis · RocketMQ · Vue 3 · Pi Agent",
        highlights: [
          "用状态机、条件更新、CAS、唯一索引与幂等标识治理订单并发，并修复 MySQL RR 下快照读引起的支付状态误判。",
          "以原子扣减和有序加锁保障库存，通过延迟消息、定时扫表、CAS 与 Outbox 处理超时关单和最终一致性。",
          "将订单列表 N+1 查询从 101 条降至 2 条，以复合游标分页改善深分页，并组合空值缓存、TTL 抖动和互斥重建治理缓存。",
          "接入受控 AI 管家和 NL2SQL，使用工具白名单、只读校验及高风险人工审批保护业务数据。",
        ],
        links: [
          { label: "前台商城", url: "https://ims.yechen.fun/" },
          { label: "管理后台", url: "https://ims-admin.yechen.fun/" },
        ],
      },
      {
        name: "JobInsight",
        subtitle: "LLM Agent 求职准备系统",
        role: "三人团队 / 核心后端",
        summary:
          "为求职准备提供岗位分析与学习内容，负责工作流编排、任务异常治理、检索工程化和 MCP 服务。",
        stack: "Python · FastAPI · LangGraph · PostgreSQL · Redis · Celery · Vue 3 · SSE · MCP",
        highlights: [
          "基于 LangGraph 构建含两组并行分支的九节点工作流，以 PostgreSQL JSONB 原子合并并行状态并支持部分成功。",
          "使用多路检索与 RRF 融合，要求面试题和学习资料关联岗位原文或检索证据，降低无依据生成。",
          "通过 Celery、Redis Pub/Sub 与 SSE 推送长任务进度，配合状态探针、断线重连和轮询恢复任务终态。",
          "实现模型调用成本审计及 HTTP/stdio 双模式 MCP Server，供外部 Agent 复用岗位分析能力。",
        ],
        links: [],
      },
    ],
    links: [
      {
        name: "GitHub",
        role: "代码与开源项目",
        handle: "github.com/yechen653",
        url: "https://github.com/yechen653",
      },
      {
        name: "个人主页",
        role: "简历主页",
        handle: "yechen.fun",
        url: "https://yechen.fun/",
      },
    ],
    contact: [
      { label: "邮箱", value: "2124415756@qq.com", url: "mailto:2124415756@qq.com" },
      { label: "电话", value: "15812044631", url: "tel:+8615812044631" },
      { label: "所在地", value: "北京", url: "" },
    ],
  },
};
