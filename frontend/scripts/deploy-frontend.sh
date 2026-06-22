#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

SERVICE_NAME="${FRONTEND_SERVICE_NAME:-euclid-frontend.service}"
RELEASE_DIR=".next-release"
LIVE_DIR=".next"
PREVIOUS_DIR=".next-previous-$(date +%Y%m%d%H%M%S)"

echo "Building EuclidPro frontend release in ${RELEASE_DIR}..."
rm -rf "${RELEASE_DIR}"
# npm run lint
NEXT_DIST_DIR="${RELEASE_DIR}" npm run build

if [ ! -d "${RELEASE_DIR}/static" ]; then
  echo "Build did not produce ${RELEASE_DIR}/static; aborting deploy." >&2
  exit 1
fi

echo "Swapping frontend release..."
systemctl stop "${SERVICE_NAME}"

if [ -d "${LIVE_DIR}" ]; then
  mv "${LIVE_DIR}" "${PREVIOUS_DIR}"
fi

mv "${RELEASE_DIR}" "${LIVE_DIR}"
systemctl start "${SERVICE_NAME}"
sleep 2

if npm run verify:served-assets; then
  echo "Frontend deploy verified."
  if [ -d "${PREVIOUS_DIR}" ]; then
    rm -rf "${PREVIOUS_DIR}"
  fi
  exit 0
fi

echo "Frontend asset verification failed; rolling back." >&2
systemctl stop "${SERVICE_NAME}"
rm -rf "${LIVE_DIR}"

if [ -d "${PREVIOUS_DIR}" ]; then
  mv "${PREVIOUS_DIR}" "${LIVE_DIR}"
  systemctl start "${SERVICE_NAME}"
else
  echo "No previous build was available to restore." >&2
fi

exit 1
