#!/usr/bin/env bash
# =============================================================================
# Castify Linux（Ubuntu 系）用 .deb パッケージのビルド
#
#   ./build.sh                          → ./dist/castify.deb を作成
#   sudo apt install ./dist/castify.deb → インストール（起動コマンド: castify）
#
# Web 版・Android 版のビルドには影響しません（Linux 版は src-tauri/ を使います）。
# 足りないビルド用パッケージ・Rust・Node.js は自動でインストールします（sudo のパスワードを聞かれます）。
# =============================================================================
set -euo pipefail

# 途中で質問を出さずに最後まで進める（Nuxt の匿名データ収集の確認・apt の設定確認など）
export NUXT_TELEMETRY_DISABLED=1
export DEBIAN_FRONTEND=noninteractive

cd "$(dirname "$(readlink -f "$0")")"
ROOT_DIR="$(pwd)"
OUTPUT_DEB="$ROOT_DIR/dist/castify.deb"

info() { printf '\033[1;36m==> %s\033[0m\n' "$*"; }
warn() { printf '\033[1;33m[警告] %s\033[0m\n' "$*"; }
fail() { printf '\033[1;31m[エラー] %s\033[0m\n' "$*" >&2; exit 1; }

[ "$(uname -s)" = "Linux" ] || fail "Linux（Ubuntu 系）で実行してください"
command -v apt-get >/dev/null 2>&1 || fail "apt が見つかりません。Ubuntu 系のディストリビューションで実行してください"

# -----------------------------------------------------------------------------
# 1. ビルドに必要なパッケージ（Tauri / WebKitGTK / MPRIS）
# -----------------------------------------------------------------------------
APT_PACKAGES=(
  build-essential
  pkg-config
  curl
  wget
  file
  xz-utils
  libssl-dev
  libwebkit2gtk-4.1-dev
  libxdo-dev
  libayatana-appindicator3-dev
  librsvg2-dev
  libdbus-1-dev
)

MISSING=()
for pkg in "${APT_PACKAGES[@]}"; do
  dpkg-query -W -f='${Status}' "$pkg" 2>/dev/null | grep -q "install ok installed" || MISSING+=("$pkg")
done
if [ "${#MISSING[@]}" -gt 0 ]; then
  info "ビルド用パッケージをインストールします: ${MISSING[*]}"
  sudo apt-get update
  sudo DEBIAN_FRONTEND=noninteractive apt-get install -y "${MISSING[@]}"
fi

# -----------------------------------------------------------------------------
# 2. Rust（Tauri のビルドに使用）
# -----------------------------------------------------------------------------
if [ -f "$HOME/.cargo/env" ]; then
  # shellcheck disable=SC1091
  . "$HOME/.cargo/env"
fi
if ! command -v cargo >/dev/null 2>&1; then
  info "Rust が見つからないため rustup でインストールします（~/.cargo）"
  curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y --profile minimal
  # shellcheck disable=SC1091
  . "$HOME/.cargo/env"
fi

# -----------------------------------------------------------------------------
# 3. Node.js（20 以上）/ yarn
#    無い・古い場合は Node.js 公式の配布物（LTS）を ~/.local/share/castify-node に自動で入れる。
#    sudo 不要・システムの Node.js には触れない（このビルドの中だけで使う）
# -----------------------------------------------------------------------------
NODE_MIN_MAJOR=20
NODE_DIST_URL="https://nodejs.org/dist/latest-v24.x"
NODE_LOCAL_DIR="$HOME/.local/share/castify-node"

# 前回このスクリプトで入れた Node.js があれば優先して使う
[ -x "$NODE_LOCAL_DIR/bin/node" ] && export PATH="$NODE_LOCAL_DIR/bin:$PATH"

node_major() {
  if command -v node >/dev/null 2>&1; then
    node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0
  else
    echo 0
  fi
}

install_local_node() {
  local arch tarball tmp_dir
  case "$(uname -m)" in
    x86_64) arch="x64" ;;
    aarch64 | arm64) arch="arm64" ;;
    *) fail "この CPU（$(uname -m)）向けの Node.js は自動インストールできません。Node.js ${NODE_MIN_MAJOR} 以上を手動でインストールしてください" ;;
  esac

  tmp_dir="$(mktemp -d)"
  curl -fsSL "$NODE_DIST_URL/SHASUMS256.txt" -o "$tmp_dir/SHASUMS256.txt" \
    || fail "Node.js の情報を取得できませんでした（ネット接続を確認してください）"
  tarball="$(awk -v suffix="-linux-${arch}.tar.xz" 'substr($2, length($2) - length(suffix) + 1) == suffix { print $2; exit }' "$tmp_dir/SHASUMS256.txt")"
  [ -n "$tarball" ] || fail "Node.js のダウンロードファイルが見つかりませんでした"

  info "Node.js をインストールします: ${tarball%.tar.xz} → $NODE_LOCAL_DIR"
  curl -fL --progress-bar "$NODE_DIST_URL/$tarball" -o "$tmp_dir/$tarball" \
    || fail "Node.js をダウンロードできませんでした"
  (cd "$tmp_dir" && grep " ${tarball}\$" SHASUMS256.txt | sha256sum -c --status) \
    || fail "ダウンロードした Node.js のチェックサムが一致しません"

  rm -rf "$NODE_LOCAL_DIR"
  mkdir -p "$NODE_LOCAL_DIR"
  tar -xJf "$tmp_dir/$tarball" -C "$NODE_LOCAL_DIR" --strip-components=1
  rm -rf "$tmp_dir"

  export PATH="$NODE_LOCAL_DIR/bin:$PATH"
  hash -r
}

# Node.js が無い・古い、または yarn も npx も無い場合に自動インストール
if [ "$(node_major)" -lt "$NODE_MIN_MAJOR" ] \
  || { ! command -v yarn >/dev/null 2>&1 && ! command -v npx >/dev/null 2>&1; }; then
  install_local_node
fi
[ "$(node_major)" -ge "$NODE_MIN_MAJOR" ] \
  || fail "Node.js ${NODE_MIN_MAJOR} 以上を用意できませんでした（現在: $(node -v 2>/dev/null || echo なし)）"
info "Node.js $(node -v) を使用します"

if command -v yarn >/dev/null 2>&1; then
  YARN=(yarn)
else
  YARN=(npx --yes yarn@1.22.22)
fi

[ -f .env ] || warn ".env がありません。Android 版と同じ .env を置くと、ログイン等のサーバー連携も使えます"

# yarn のキャッシュは一時フォルダに置き、終了時に消す
# （root で実行すると /usr/local/share/.cache/yarn に 3GB 以上残り、OS のイメージが肥大化するため）
YARN_CACHE_DIR="$(mktemp -d)"
export YARN_CACHE_FOLDER="$YARN_CACHE_DIR"
trap 'rm -rf "$YARN_CACHE_DIR"' EXIT

info "依存パッケージをインストールしています"
"${YARN[@]}" install --frozen-lockfile

# -----------------------------------------------------------------------------
# 4. 出力先 dist/ の準備
#    nuxt generate は dist が無いと .output/public へのシンボリックリンクを作るため、
#    先に通常のフォルダとして作っておく（Capacitor は .output/public を直接参照する）
# -----------------------------------------------------------------------------
[ -L dist ] && rm -f dist
mkdir -p dist
rm -f "$OUTPUT_DEB"

# -----------------------------------------------------------------------------
# 5. 画面（Nuxt）の静的書き出し → Tauri で .deb を作成
# -----------------------------------------------------------------------------
info "画面を書き出しています（nuxt generate）"
"${YARN[@]}" generate

info "Linux アプリをビルドしています（初回は数分かかります）"
rm -rf src-tauri/target/release/bundle/deb
"${YARN[@]}" tauri build --bundles deb

BUILT_DEB="$(find src-tauri/target/release/bundle/deb -maxdepth 1 -name '*.deb' | head -n 1)"
[ -n "$BUILT_DEB" ] || fail ".deb が作成されませんでした"

cp "$BUILT_DEB" "$OUTPUT_DEB"
# apt（_apt ユーザー）が読めるように
chmod 644 "$OUTPUT_DEB"

info "完了: $OUTPUT_DEB"
echo
echo "  インストール: sudo apt install ./dist/castify.deb"
echo "  起動:         アプリメニューの「Castify」 または castify コマンド"
