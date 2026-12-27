#!/usr/bin/env bash
set -euo pipefail
umask 077

revision=$1
if [[ ! "$revision" =~ ^[0-9a-f]{40}$ ]]; then
  echo 'Invalid release SHA' >&2
  exit 1
fi

deploy_root="$HOME/japanese-learning"
mkdir -p -- "$deploy_root"
exec 9>"$deploy_root/.deploy.lock"
flock -w 30 9

IFS= read -r resend_api_key
IFS= read -r sudo_password
IFS= read -r http_origin_encoded
IFS= read -r production_env_encoded
IFS= read -r fullchain_encoded
IFS= read -r private_key_encoded
: "${resend_api_key:?Empty Resend API key}"

http_origin=$(printf '%s' "$http_origin_encoded" | base64 --decode)
http_origin_pattern='^http://([A-Za-z0-9.-]+|\[[0-9A-Fa-f:]+\])(:80)?$'
certs_dir="$deploy_root/certs"
missing_tls_file=
if [[ -n "$http_origin" ]]; then
  if [[ ! "$http_origin" =~ $http_origin_pattern ]]; then
    echo 'Set PRODUCTION_HTTP_ORIGIN to an HTTP origin on port 80, for example http://192.0.2.1.' >&2
    exit 1
  fi
  export APP_BASE_URL="$http_origin"
elif [[ -z "$fullchain_encoded" && -z "$private_key_encoded" ]]; then
  for file in "$certs_dir/fullchain.pem" "$certs_dir/privkey.pem"; do
    if [[ ! -f "$file" || ! -r "$file" || ! -s "$file" ]]; then
      missing_tls_file=$file
      break
    fi
  done
elif [[ -z "$fullchain_encoded" || -z "$private_key_encoded" ]]; then
  echo 'Set both PRODUCTION_TLS_FULLCHAIN and PRODUCTION_TLS_PRIVATE_KEY in Prod_env.' >&2
  exit 1
fi

env_file="$deploy_root/.env"
if [[ -z "$production_env_encoded" && ( ! -f "$env_file" || ! -r "$env_file" ) ]]; then
  printf 'Set the individual dotenv secrets (JWT_SECRET, POSTGRES_PASSWORD, DATABASE_URL, APP_BASE_URL, RESEND_FROM) or PRODUCTION_ENV_FILE in Prod_env, or provide a readable %s.\n' "$env_file" >&2
  exit 1
fi

release_dir=$(mktemp -d "$deploy_root/.release-$revision.XXXXXXXX")
trap 'rm -rf -- "$release_dir"' EXIT
# Docker copies source modes into its images, where the API runs as a non-root user.
(umask 022; tar -xzf - -C "$release_dir")
if [[ -n "$production_env_encoded" ]]; then
  env_file="$release_dir/.env.production"
  printf '%s' "$production_env_encoded" | base64 --decode > "$env_file"
  unset production_env_encoded
fi

if [[ -z "$http_origin" && -n "$fullchain_encoded" ]]; then
  cert_stage="$release_dir/.tls-stage"
  mkdir -- "$cert_stage"
  printf '%s' "$fullchain_encoded" | base64 --decode > "$cert_stage/fullchain.pem"
  printf '%s' "$private_key_encoded" | base64 --decode > "$cert_stage/privkey.pem"
  unset fullchain_encoded private_key_encoded
  if ! openssl x509 -in "$cert_stage/fullchain.pem" -noout -checkend 0 >/dev/null 2>&1 ||
     ! cert_key=$(openssl x509 -in "$cert_stage/fullchain.pem" -noout -pubkey 2>/dev/null) ||
     ! private_key=$(openssl pkey -in "$cert_stage/privkey.pem" -passin pass: -pubout 2>/dev/null) ||
     [[ "$cert_key" != "$private_key" ]]; then
    echo 'Production TLS secrets must contain an unexpired PEM certificate chain and its matching PEM private key.' >&2
    exit 1
  fi

  # Keep the bind mount available across container restarts and isolate certificate rotations.
  bundle_id=$(cd "$cert_stage" && sha256sum fullchain.pem privkey.pem | sha256sum)
  bundle_store="$deploy_root/.tls-bundles"
  certs_dir="$bundle_store/${bundle_id%% *}"
  mkdir -p -- "$bundle_store"
  if [[ ! -d "$certs_dir" ]]; then
    mv -T -- "$cert_stage" "$certs_dir"
  else
    rm -- "$cert_stage/fullchain.pem" "$cert_stage/privkey.pem"
    rmdir -- "$cert_stage"
  fi
fi

cd "$release_dir"
source scripts/ensure-production-docker.sh
ensure_production_docker

export RESEND_API_KEY="$resend_api_key"
unset resend_api_key
export DEPLOY_CERTS_DIR="$certs_dir"
export DEPLOY_REVISION="$revision"
compose=(compose --project-name japanese-learning --env-file "$env_file"
  -f docker-compose.yml -f docker-compose.production.yml --profile app)
if [[ -n "$missing_tls_file" ]]; then
  # Let Compose resolve dotenv quoting and interpolation. Capture only the API's HTTP origin.
  app_origin=$(deploy_docker "${compose[@]}" config --format json api |
    sed -nE 's/^(.*[,{])?[[:space:]]*"APP_BASE_URL"[[:space:]]*:[[:space:]]*"(http:\/\/[^"]*)".*$/\2/p')
  if [[ ! "$app_origin" =~ $http_origin_pattern ]]; then
    printf 'HTTPS requires a readable, non-empty TLS file at %s. Install both PEM files for the SSH user or set PRODUCTION_TLS_FULLCHAIN and PRODUCTION_TLS_PRIVATE_KEY in Prod_env. For HTTP testing, set PRODUCTION_HTTP_ORIGIN to http://<host> on port 80.\n' "$missing_tls_file" >&2
    exit 1
  fi
  http_origin=$app_origin
fi
if [[ -n "$http_origin" ]]; then
  compose+=(-f docker-compose.production.http.yml)
fi

# Mạng dùng chung với stock-analysis, có thể đã được dự án đó tạo.
deploy_docker network inspect edge >/dev/null 2>&1 || deploy_docker network create edge >/dev/null

deploy_docker "${compose[@]}" build api web
if ! deploy_docker "${compose[@]}" up -d --no-build --wait --wait-timeout 180 db; then
  deploy_docker "${compose[@]}" ps db || true
  exit 1
fi

echo 'Applying database migrations and loading release content.'
if ! deploy_docker "${compose[@]}" run --rm --no-deps -T api sh -ec '
  node dist/src/db/migrate.js
  node dist/src/seed/index.js
'; then
  echo 'Database migration or content seed failed.' >&2
  exit 1
fi

if ! deploy_docker "${compose[@]}" up -d --no-build --wait --wait-timeout 180 api web; then
  deploy_docker "${compose[@]}" ps || true
  exit 1
fi
printf 'Deployed %s\n' "$revision"
