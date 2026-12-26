/* ============================================================
   site-config.js —— 全站【展示内容】的唯一数据源
   ------------------------------------------------------------
   这里只放"展示什么"，不放"长什么样"：
     · 展示内容 / 文案 / 链接  → 改本文件
     · 结构骨架                → 改 profile.html
     · 视觉风格                → 改 swiss.css
   三者互不牵连，后续反复调整展示风格时不需要搬运内容。

   本文件是纯数据，没有任何逻辑；由 <head> 中的普通 <script> 同步加载，
   所以后面的页面脚本可以安全地直接读 window.SITE_CONFIG，没有加载竞态。
   渲染逻辑统一在 /static/site.js（通过 data-bind / data-rich / data-repeat
   把数据填进 HTML 骨架），不在这里写 DOM 操作。

   注：功能性 UI 文案（登录、搜索、按钮、报错提示等）属于交互逻辑，
   仍留在各自视图里，不纳入本配置。
   ============================================================ */
window.SITE_CONFIG = {

  /* 公开展示名：全站唯一一处。改名字只改这一行。
     {name} 占位符由 site.js 替换，避免同一名字在配置里重复多份。 */
  displayName: "叶晨",

  /* 页面标题模板 */
  titles: {
    profile: "{name} · 个人介绍"
  },

  /* 导航与页脚巨型底字 */
  nav: {
    profileLabel: "个人介绍"
  },
  footerWord: {
    profile: "PROFILE"
  },

  /* 备案信息：页脚法定展示项。备案要求「底部标明备案号，并链接至工信部
     备案管理系统」，所以 href 固定指向 https://beian.miit.gov.cn/。
     页面通过 data-bind / data-bind-attr 取这里的值，不硬编码。 */
  icp: {
    text: "京ICP备2026079726号",
    href: "https://beian.miit.gov.cn/"
  },

  /* 主题设置面板的展示文案。
     以后加第三套主题：这里加一项 + 写一份覆盖语义变量的 CSS 即可，
     HTML 骨架和 theme.js 都不用动。 */
  themes: {
    panelTitle: "界面风格",
    hint: "选择会被记住，下次访问直接生效",
    current: "使用中",
    items: [
      { id: "swiss", name: "瑞士编辑主义", note: "白 / 黑 / 信号红" },
      { id: "starry", name: "星月夜", note: "夜空 / 旋涡笔触" }
    ]
  },

  /* ── 个人介绍页 ───────────────────────────────────────────── */
  profile: {
    kicker: "№ 01 — 个人介绍",
    heroSub: "后端 · AI",
    heroMeta: "软件工程大三学生，后端方向，Base 北京",

    labels: {
      skills: "专业技能",
      skillsAi: "AI 应用开发",
      projects: "项目实践",
      links: "在别处 / 代码主页",
      colophon: "关于本站"
    },

    /* 专业技能：5 条扫读式，
       不做逐句「了解」自评前缀。页面用两个 data-repeat 消费这里，
       分组标题走 labels.skillsAi。 */
    skills: {
      backend: [
        { text: "了解Java各版本特性，熟悉常见集合框架、反射、动态代理等核心机制" },
        { text: "使用Spring Boot3独立开发后端项目，了解Spring Cloud微服务全家桶" },
        { text: "熟悉MySQL数据库设计和SQL调优，实践过索引优化，理解MVCC；熟悉Redis缓存中间件，实践过分布式锁、缓存雪崩/穿透解决方案" },
        { text: "了解Docker容器化和Nginx反向代理部署" }
      ],
      ai: [
        { text: "了解langChain，langGraph，langSmith等AI开发框架，独立开发过涉及RAG、工具调用、MCP、多Agent协作的企业级AI智能体应用" },
        { text: "能利用Cursor / Trae / WorkBuddy等AI编程工具开发全栈项目，了解MCP Server和Agent Skills的开发和发布" }
      ]
    },

    /* 项目实践：每个项目一张卡。frontUrl / adminUrl 为前台与后台演示地址，
       由 tpl-project 的两个链接消费；新增项目往数组里加一项即可。 */
    projects: [
      {
        name: "个人商家售卖 + AI 销售数据分析系统",
        desc: "面向个人商家的售卖系统：前台商城 + 管理后台，接入 AI 对销售数据做分析，辅助选品与经营决策。",
        frontUrl: "https://ims.yechen.fun/", frontLabel: "前台商城",
        adminUrl: "https://ims-admin.yechen.fun/", adminLabel: "管理后台"
      }
    ],

    linksNote: "站外主页，点击将在新标签页打开。",
    links: [
      { name: "GitHub", role: "代码托管", handle: "github.com/yechen653", url: "https://github.com/yechen653" },
      { name: "Gitee", role: "代码托管", handle: "gitee.com/yechen653", url: "https://gitee.com/yechen653" },
      { name: "LeetCode", role: "刷题主页", handle: "leetcode.cn/u/xie-tk9", url: "https://leetcode.cn/u/xie-tk9/" }
    ],

    siteNote: "目前主要做个人介绍, 会将开发的一些项目部署上来"
  }
};
