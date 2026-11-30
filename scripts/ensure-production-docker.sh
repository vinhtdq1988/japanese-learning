#!/usr/bin/env bash

as_root() {
  if (( EUID == 0 )); then
    "$@"
  else
    printf '%s\n' "$sudo_password" | sudo -S -p '' "$@"
  fi
}

deploy_docker() {
  if [[ "$docker_use_sudo" == true ]]; then
    as_root --preserve-env=RESEND_API_KEY,DEPLOY_CERTS_DIR,DEPLOY_REVISION,APP_BASE_URL docker "$@"
  else
    docker "$@"
  fi
}

docker_client_ready() {
  local version
  version=$(deploy_docker compose version --short 2>/dev/null) || return 1
  [[ "$version" =~ ^v?[0-9]+\.[0-9]+\.[0-9]+ ]] || return 1
  [[ "$(printf '2.24.4\n%s\n' "${version#v}" | sort -V | sed -n '1p')" == 2.24.4 ]] || return 1
  deploy_docker buildx version >/dev/null 2>&1
}

docker_ready() {
  command -v docker >/dev/null &&
    deploy_docker info >/dev/null 2>&1 &&
    docker_client_ready
}

apt_docker() {
  as_root env DEBIAN_FRONTEND=noninteractive apt-get -o DPkg::Lock::Timeout=120 "$@"
}

ubuntu_docker_codename() (
  # Keep values from os-release local to this check.
  [[ -r /etc/os-release ]] || exit 1
  source /etc/os-release
  [[ "${ID:-}" == ubuntu ]] || exit 1
  codename="${UBUNTU_CODENAME:-${VERSION_CODENAME:-}}"
  [[ "$codename" =~ ^[a-z][a-z0-9-]*$ ]] || exit 1
  printf '%s\n' "$codename"
)

configure_docker_apt() {
  local codename=$1
  apt_docker update
  if apt-cache show docker-compose-plugin >/dev/null 2>&1; then
    return
  fi
  if [[ -e /etc/apt/sources.list.d/docker.sources || -e /etc/apt/sources.list.d/docker.list ]]; then
    echo 'The existing Docker APT source does not offer docker-compose-plugin. Check its configuration.' >&2
    return 1
  fi

  apt_docker install -y --no-remove ca-certificates curl
  curl --fail --silent --show-error --location --retry 3 --connect-timeout 15 --max-time 120 \
    https://download.docker.com/linux/ubuntu/gpg -o "$release_dir/docker.asc"
  as_root install -m 0755 -d /etc/apt/keyrings
  as_root install -m 0644 "$release_dir/docker.asc" /etc/apt/keyrings/docker.asc
  cat > "$release_dir/docker.sources" <<EOF
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: $codename
Components: stable
Architectures: $(dpkg --print-architecture)
Signed-By: /etc/apt/keyrings/docker.asc
EOF
  as_root install -m 0644 "$release_dir/docker.sources" /etc/apt/sources.list.d/docker.sources
  apt_docker update
}

ensure_production_docker() {
  local codename
  docker_use_sudo=false
  if docker_ready; then
    echo 'Docker Engine, Compose, and Buildx are ready.'
    return
  fi
  if (( EUID != 0 )) && command -v sudo >/dev/null; then
    docker_use_sudo=true
    if docker_ready; then
      echo 'Docker Engine, Compose, and Buildx are ready via sudo.'
      return
    fi
  fi
  if ! codename=$(ubuntu_docker_codename); then
    echo 'Docker Engine, Compose >= 2.24.4, and Buildx must already be available on non-Ubuntu hosts.' >&2
    return 1
  fi
  if ! command -v systemctl >/dev/null || ! as_root true; then
    echo 'Docker setup on Ubuntu requires systemd and an SSH account with root or sudo access.' >&2
    return 1
  fi

  if ! command -v dockerd >/dev/null; then
    echo 'Installing Docker Engine and plugins from the Docker APT repository.'
    configure_docker_apt "$codename"
    apt_docker install -y --no-remove docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
  elif ! docker_client_ready; then
    echo 'Installing missing or outdated Docker Compose and Buildx plugins.'
    if [[ "$(dpkg-query -W -f='${db:Status-Status}' docker.io 2>/dev/null || true)" == installed ]]; then
      apt_docker update
      apt_docker install -y --no-remove docker-buildx docker-compose-v2
    else
      configure_docker_apt "$codename"
      apt_docker install -y --no-remove docker-buildx-plugin docker-compose-plugin
    fi
  fi

  if ! deploy_docker info >/dev/null 2>&1; then
    as_root systemctl enable --now docker
  fi
  if ! docker_ready; then
    echo 'Docker Engine is unreachable or Compose >= 2.24.4 and Buildx are unavailable after setup.' >&2
    return 1
  fi
  echo 'Docker Engine, Compose, and Buildx are ready.'
}
