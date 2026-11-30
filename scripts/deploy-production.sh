#!/usr/bin/env bash
set -euo pipefail
umask 077

revision=$1
if [[ ! "$revision" =~ ^[0-9a-f]{40}$ ]]; then
  echo 'Invalid release SHA' >&2
  exit 1
fi

deploy_root="$HOME/japanese-learning"
for file in .env certs/fullchain.pem certs/privkey.pem; do
  if [[ ! -r "$deploy_root/$file" ]]; then
    printf 'Missing or unreadable production file %s\n' "$deploy_root/$file" >&2
    exit 1
  fi
done

exec 9>"$deploy_root/.deploy.lock"
flock -w 30 9

IFS= read -r resend_api_key
IFS= read -r sudo_password
: "${resend_api_key:?Empty Resend API key}"
release_dir=$(mktemp -d "$deploy_root/.release-$revision.XXXXXXXX")
trap 'rm -rf -- "$release_dir"' EXIT
tar -xzf - -C "$release_dir"

cd "$release_dir"
source scripts/ensure-production-docker.sh
ensure_production_docker

export RESEND_API_KEY="$resend_api_key"
unset resend_api_key
export DEPLOY_CERTS_DIR="$deploy_root/certs"
export DEPLOY_REVISION="$revision"
compose=(compose --project-name japanese-learning --env-file "$deploy_root/.env"
  -f docker-compose.yml -f docker-compose.production.yml --profile app)

deploy_docker "${compose[@]}" build api web
if ! deploy_docker "${compose[@]}" up -d --no-build --wait --wait-timeout 180 db api web; then
  deploy_docker "${compose[@]}" ps || true
  exit 1
fi
printf 'Deployed %s\n' "$revision"
