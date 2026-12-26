#!/bin/sh

IFS=' ' read -r method request_path request_version

while IFS= read -r header; do
    [ "$header" = "$(printf '\r')" ] && break
done

path=${request_path%%\?*}
path=${path#"/"}

case "$path" in
    *..*|*\\*)
        printf 'HTTP/1.1 404 Not Found\r\nContent-Length: 0\r\nConnection: close\r\n\r\n'
        exit 0
        ;;
esac

case "$method" in
    GET|HEAD)
        case "$path" in
            "") file="/site/index.html" ;;
            *) file="/site/$path" ;;
        esac

        if [ ! -f "$file" ]; then
            body="Not Found\n"
            printf 'HTTP/1.1 404 Not Found\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Length: %s\r\nConnection: close\r\n\r\n' "$(printf '%s' "$body" | wc -c)"
            [ "$method" = "HEAD" ] || printf '%s' "$body"
            exit 0
        fi

        case "$file" in
            *.html) content_type='text/html; charset=utf-8' ;;
            *.css) content_type='text/css; charset=utf-8' ;;
            *.js|*.mjs) content_type='application/javascript; charset=utf-8' ;;
            *.svg) content_type='image/svg+xml' ;;
            *.png) content_type='image/png' ;;
            *.jpg|*.jpeg) content_type='image/jpeg' ;;
            *.woff|*.woff2) content_type='font/woff2' ;;
            *) content_type='application/octet-stream' ;;
        esac

        case "$file" in
            *.html) cache_control='no-cache' ;;
            *) cache_control='public, max-age=31536000, immutable' ;;
        esac

        length=$(wc -c < "$file" | tr -d ' ')
        printf 'HTTP/1.1 200 OK\r\nContent-Type: %s\r\nContent-Length: %s\r\nCache-Control: %s\r\nConnection: close\r\n\r\n' "$content_type" "$length" "$cache_control"
        [ "$method" = "HEAD" ] || cat "$file"
        ;;
    *)
        printf 'HTTP/1.1 405 Method Not Allowed\r\nAllow: GET, HEAD\r\nContent-Length: 0\r\nConnection: close\r\n\r\n'
        ;;
esac
