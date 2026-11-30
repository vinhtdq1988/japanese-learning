#!/usr/bin/env bash
set -euo pipefail

: "${RESEND_API:?Set the RESEND_API GitHub secret}"
: "${IP_ADDRESS:?Set IP_ADDRESS in GitHub Actions}"
: "${SSH_USERNAME:?Set SSH_USERNAME in GitHub Actions}"
: "${SSHPASS:?Set the SSH_PASSWORD GitHub secret}"
: "${SSH_KNOWN_HOSTS:?Set SSH_KNOWN_HOSTS to the trusted server host key}"

if [[ ! "$GITHUB_SHA" =~ ^[0-9a-f]{40}$ ]]; then
  echo 'Invalid commit SHA' >&2
  exit 1
fi
if [[ ! "$SSH_PORT" =~ ^[0-9]{1,5}$ ]] || (( 10#$SSH_PORT < 1 || 10#$SSH_PORT > 65535 )); then
  echo 'SSH_PORT must be between 1 and 65535' >&2
  exit 1
fi
if [[ "$RESEND_API" == *$'\n'* || "$RESEND_API" == *$'\r'* ]]; then
  echo 'RESEND_API must be a single line' >&2
  exit 1
fi
if [[ "$SSHPASS" == *$'\n'* || "$SSHPASS" == *$'\r'* ]]; then
  echo 'SSH_PASSWORD must be a single line' >&2
  exit 1
fi

production_env=${PRODUCTION_ENV_FILE:-}
if [[ -z "$production_env" &&
      -n "${JWT_SECRET:-}${POSTGRES_PASSWORD:-}${DATABASE_URL:-}${APP_BASE_URL:-}${RESEND_FROM:-}" ]]; then
  production_env=$(bash scripts/create-production-env.sh)
fi

umask 077
known_hosts=$(mktemp)
trap 'rm -f -- "$known_hosts"' EXIT
printf '%s\n' "$SSH_KNOWN_HOSTS" > "$known_hosts"

http_origin=${PRODUCTION_HTTP_ORIGIN:-}
if [[ -n "$http_origin" ]]; then
  unset PRODUCTION_TLS_FULLCHAIN PRODUCTION_TLS_PRIVATE_KEY
fi

# Send the deployment settings before the tracked source archive.
remote_script=$(base64 -w 0 scripts/deploy-production.sh)
{
  printf '%s\n' "$RESEND_API" "$SSHPASS"
  for contents in "$http_origin" "$production_env" "${PRODUCTION_TLS_FULLCHAIN:-}" "${PRODUCTION_TLS_PRIVATE_KEY:-}"; do
    printf '%s' "$contents" | base64 -w 0
    printf '\n'
  done
  git archive --format=tar.gz "$GITHUB_SHA"
} | sshpass -e ssh -T -p "$SSH_PORT" -l "$SSH_USERNAME" \
  -o "UserKnownHostsFile=$known_hosts" -o GlobalKnownHostsFile=/dev/null \
  -o StrictHostKeyChecking=yes -o PubkeyAuthentication=no -o NumberOfPasswordPrompts=1 \
  -o ConnectTimeout=20 -o ServerAliveInterval=15 -o ServerAliveCountMax=3 \
  -- "$IP_ADDRESS" "bash -c \"\$(printf '%s' '$remote_script' | base64 -d)\" -- '$GITHUB_SHA'"
