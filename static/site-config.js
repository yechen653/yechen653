// 个人资料、项目和公开链接。由 src/main.js 导入。
window.SITE_CONFIG = {
  displayName: "叶晨",
  icp: {
    text: "京ICP备2026079726号",
    href: "https://beian.miit.gov.cn/",
  },
  profile: {
    stack: [
      {
        title: "后端开发",
        description:
          "熟悉 Java 集合框架、反射和动态代理。用 Spring Boot 3 独立开发过后端项目，也在学习 Spring Cloud 微服务组件。",
        items: ["Java", "Spring Boot 3", "Spring Cloud"],
      },
      {
        title: "数据与部署",
        description:
          "做过 MySQL 数据库设计、SQL 调优和索引优化，理解 MVCC。实践过 Redis 分布式锁，以及缓存雪崩和穿透的处理方案。了解 Docker 容器化和 Nginx 反向代理。",
        items: ["MySQL", "Redis", "Docker", "Nginx"],
      },
      {
        title: "AI 应用",
        description:
          "独立开发过企业级智能体应用，涉及检索增强生成、工具调用、MCP 和多智能体协作。了解 MCP Server 和 Agent Skills 的开发与发布。",
        items: [
          "LangChain",
          "LangGraph",
          "LangSmith",
          "RAG",
          "MCP",
          "Agent Skills",
        ],
      },
      {
        title: "AI 编程工具",
        description: "使用 Cursor、Trae 和 WorkBuddy 辅助开发全栈项目。",
        items: ["Cursor", "Trae", "WorkBuddy"],
      },
    ],
    projects: [
      {
        name: "个人商家售卖 + AI 销售数据分析系统",
        desc: "面向个人商家的售卖系统：前台商城 + 管理后台，接入 AI 对销售数据做分析，辅助选品与经营决策。",
        frontUrl: "https://ims.yechen.fun/",
        frontLabel: "前台商城",
        adminUrl: "https://ims-admin.yechen.fun/",
        adminLabel: "管理后台",
      },
    ],

    links: [
      {
        name: "GitHub",
        role: "代码托管",
        handle: "github.com/yechen653",
        url: "https://github.com/yechen653",
      },
      {
        name: "Gitee",
        role: "代码托管",
        handle: "gitee.com/yechen653",
        url: "https://gitee.com/yechen653",
      },
      {
        name: "LeetCode",
        role: "刷题主页",
        handle: "leetcode.cn/u/xie-tk9",
        url: "https://leetcode.cn/u/xie-tk9/",
      },
    ],
  },
};
