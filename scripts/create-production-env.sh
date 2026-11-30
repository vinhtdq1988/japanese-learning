#!/usr/bin/env bash
set -euo pipefail

APP_BASE_URL=${PRODUCTION_HTTP_ORIGIN:-${APP_BASE_URL:-}}
lines=()
for key in JWT_SECRET POSTGRES_PASSWORD DATABASE_URL APP_BASE_URL RESEND_FROM; do
  value=${!key:-}
  if [[ -z "$value" ]]; then
    printf 'Set %s in the GitHub environment Prod_env.\n' "$key" >&2
    exit 1
  fi
  if [[ "$value" == *$'\n'* || "$value" == *$'\r'* ]]; then
    printf '%s in Prod_env must be a single line.\n' "$key" >&2
    exit 1
  fi

  # Compose interpolates dollars in double-quoted dotenv values.
  value=${value//\\/\\\\}
  value=${value//\"/\\\"}
  value=${value//\$/\$\$}
  lines+=("$key=\"$value\"")
done
printf '%s\n' "${lines[@]}"
