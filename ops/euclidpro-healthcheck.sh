#!/usr/bin/env bash
set -uo pipefail

PROJECT_DIR="/projects/EuclidPro"
PUBLIC_URL="https://euclidpro.ai/"
WWW_URL="https://www.euclidpro.ai/"

log() {
  printf '[euclidpro-healthcheck] %s %s\n' "$(date --iso-8601=seconds)" "$*"
}

restart_service() {
  local service="$1"
  log "restarting ${service}"
  systemctl restart "${service}" || log "failed to restart ${service}"
}

ensure_active() {
  local service="$1"
  if ! systemctl is-active --quiet "${service}"; then
    log "${service} is not active"
    restart_service "${service}"
  fi
}

ensure_active docker
ensure_active nginx
ensure_active euclid-frontend.service
ensure_active euclid-backend.service
ensure_active cloudflared.service

if ! docker inspect -f '{{.State.Running}}' euclid_production_db 2>/dev/null | grep -q '^true$'; then
  log "postgres container is not running"
  (cd "${PROJECT_DIR}" && docker compose up -d postgres) || log "failed to start postgres"
fi

if ! curl -fsS --max-time 8 http://127.0.0.1:4000/health >/dev/null; then
  log "backend health check failed"
  restart_service euclid-backend.service
fi

if ! curl -fsSI --max-time 8 http://127.0.0.1:3000/ >/dev/null; then
  log "frontend health check failed"
  restart_service euclid-frontend.service
fi

if ! curl -fsSI --max-time 8 -H 'Host: euclidpro.ai' http://127.0.0.1:8080/ >/dev/null; then
  log "nginx tunnel listener health check failed"
  restart_service nginx
fi

if ! curl -fsSI --max-time 20 "${PUBLIC_URL}" >/dev/null; then
  log "public apex domain health check failed"
  restart_service cloudflared.service
fi

if ! curl -fsSIL --max-time 20 "${WWW_URL}" >/dev/null; then
  log "public www domain health check failed"
  restart_service cloudflared.service
fi

if ss -ltn | awk '{print $4}' | grep -Eq '(^|:)(80|443)$'; then
  log "warning: public web listener detected on 80/443; tunnel-only posture may be weakened"
fi

log "healthy"
