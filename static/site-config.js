/* 个人主页展示内容的唯一数据源 */
window.SITE_CONFIG = {
  displayName: "叶晨",
  titles: { profile: "叶晨 · Backend / AI Engineer" },
  nav: { profileLabel: "个人介绍" },
  footerWord: { profile: "BUILD" },
  icp: { text: "京ICP备2026079726号", href: "https://beian.miit.gov.cn/" },
  themes: {
    panelTitle: "界面风格",
    hint: "选择会被记住，下次访问直接生效",
    current: "使用中",
    items: [
      { id: "swiss", name: "信号黑", note: "黑 / 荧光绿 / 编辑网格" },
      { id: "starry", name: "星月夜", note: "夜空 / 旋涡笔触" }
    ]
  },
  profile: {
    kicker: "№ 01 — BACKEND / AI ENGINEER",
    heroSub: "BACKEND · AI",
    intro: "软件工程大三学生，专注把可靠的后端系统和有想象力的 AI 应用，做成真正可以被使用的产品。",
    location: "BEIJING, CN",
    role: "SYSTEMS + INTELLIGENCE",
    availability: "BUILDING",
    current: "shipping ideas",
    projectsNote: "从个人商家系统开始，把工程能力放进真实业务里。每一个项目都应该有清晰的目的、可以运行的结果和继续迭代的空间。",
    linksNote: "代码、刷题和持续构建的痕迹都在这里。点击后将在新标签页打开。",
    siteNote: "这里是一个会持续生长的个人主页。未来会把更多正在开发、已经上线和仍在思考的项目放进来。",
    stats: { current: "BACKEND + AI", domains: "02", stack: "08+" },
    stack: [
      { name: "Java" }, { name: "Spring Boot" }, { name: "Spring Cloud" }, { name: "MySQL" },
      { name: "Redis" }, { name: "Docker" }, { name: "RAG" }, { name: "LangGraph" }, { name: "MCP" }
    ],
    skills: {
      backend: [
        { text: "理解 Java 各版本特性、常见集合框架、反射与动态代理等核心机制" },
        { text: "使用 Spring Boot 3 独立开发后端项目，了解 Spring Cloud 微服务体系" },
        { text: "熟悉 MySQL 数据库设计与 SQL 调优，实践过索引优化与 MVCC" },
        { text: "熟悉 Redis 缓存中间件，实践过分布式锁、缓存雪崩与缓存穿透方案" },
        { text: "了解 Docker 容器化与 Nginx 反向代理部署" }
      ],
      ai: [
        { text: "了解 LangChain、LangGraph、LangSmith，开发过 RAG、工具调用与 MCP 应用" },
        { text: "独立开发过多 Agent 协作的企业级 AI 智能体应用" },
        { text: "能利用 Cursor、Trae、WorkBuddy 等 AI 编程工具完成全栈项目" },
        { text: "了解 MCP Server 与 Agent Skills 的开发和发布" }
      ]
    },
    projects: [
      {
        kind: "FULL-STACK / AI",
        name: "个人商家售卖 + AI 销售数据分析系统",
        desc: "面向个人商家的售卖系统，包含前台商城与管理后台，并接入 AI 对销售数据进行分析，辅助选品与经营决策。",
        stack: "SPRING BOOT · MYSQL · REDIS · AI",
        frontUrl: "https://ims.yechen.fun/", frontLabel: "前台商城",
        adminUrl: "https://ims-admin.yechen.fun/", adminLabel: "管理后台"
      }
    ],
    links: [
      { name: "GitHub", role: "代码托管", handle: "github.com/yechen653", url: "https://github.com/yechen653" },
      { name: "Gitee", role: "代码托管", handle: "gitee.com/yechen653", url: "https://gitee.com/yechen653" },
      { name: "LeetCode", role: "刷题主页", handle: "leetcode.cn/u/xie-tk9", url: "https://leetcode.cn/u/xie-tk9/" }
    ]
  }
};
