# Build the static app locally with `npm ci && npm run build` first.
FROM nginx:alpine
COPY dist /site
COPY serve.sh /serve.sh
RUN chmod 755 /serve.sh

EXPOSE 80
CMD ["/bin/busybox", "nc", "-lk", "-p", "80", "-e", "/serve.sh"]
