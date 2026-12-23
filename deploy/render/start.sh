#!/usr/bin/env bash
# Starts the API and Caddy side by side (deploy/render/Dockerfile). Caddy is ready in a second, so visitors see the
# web app while Java is still starting. If one of the two stops, the container stops, and Render starts it again.

SERVER_PORT=8081 java @java.options -XX:AOTCache=app.aot -jar app.jar &
api=$!
caddy run --config Caddyfile --adapter caddyfile &
web=$!

# Render says "stop" with SIGTERM: pass it on, so that both finish what they are doing.
trap 'kill -TERM "$api" "$web" 2>/dev/null' TERM INT

wait -n "$api" "$web"
code=$?
kill -TERM "$api" "$web" 2>/dev/null
wait
exit "$code"
