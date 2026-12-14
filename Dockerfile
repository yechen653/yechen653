# 纯静态站点：只用 Nginx 提供 index.html 与 static/。
FROM nginx:alpine

COPY index.html /usr/share/nginx/html/index.html
COPY static /usr/share/nginx/html/static

EXPOSE 80
