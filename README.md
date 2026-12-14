# 个人主页

个人展示页 + 我实现的项目的跳转链接。纯静态站点：没有后端、数据库和构建步骤。

## 本地预览

```bash
python3 -m http.server 8000
```

打开 <http://127.0.0.1:8000/>。

页面使用 `/static/...` 绝对路径，所以需要通过 HTTP 访问，不能直接双击 `index.html`。

## 用 Docker

```bash
docker compose up --build -d
```

镜像里只有 Nginx 和静态文件，页面在 <http://127.0.0.1:8000/>。

## 改内容

- 姓名、简介、专业技能、项目与站外链接 → `static/site-config.js`（唯一数据源）
- 页面结构 → `index.html`
- 默认风格（Swiss Editorial）→ `static/swiss.css`
- 星月夜主题 → `static/starry.css`（右上角设置键切换，选择记在 localStorage）

项目链接在 `site-config.js` 的 `profile.projects` 数组里，新增一项页面上就多一张卡；
站外主页在 `profile.links`。

## 目录

```
index.html             页面骨架（不含展示文案）
static/
  site-config.js       展示内容唯一数据源
  site.js              把配置填进骨架
  swiss.css            默认主题
  starry.css           星月夜主题
  theme.js             主题切换与持久化
  starry-canvas.js     星月夜常驻油画层
  starry-3d.js         指针视差
Dockerfile             nginx:alpine，只拷 index.html 与 static/
docker-compose.yml     单服务，8000 → 80
```

## 部署

把 `index.html` 和 `static/` 放到任意静态服务器的站点根目录即可（Nginx / Caddy /
对象存储 / Pages 都行），或者直接用 `docker compose up --build -d`。

## License

个人项目，随意参考。
