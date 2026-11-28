#!/usr/bin/env bash
# =============================================================================
# Castify Linux（Ubuntu 系）用 .deb パッケージのビルド
#
#   ./build.sh                          → ./dist/castify.deb を作成
#   sudo apt install ./dist/castify.deb → インストール（起動コマンド: castify）
#
# Web 版・Android 版のビルドには影響しません（Linux 版は src-tauri/ を使います）。
# 足りないビルド用パッケージ・Rust は自動でインストールします（sudo のパスワードを聞かれます）。
# =============================================================================
set -euo pipefail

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
  sudo apt-get install -y "${MISSING[@]}"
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
# 3. Node.js / yarn
# -----------------------------------------------------------------------------
command -v node >/dev/null 2>&1 || fail "Node.js が見つかりません。Node.js 20 以上をインストールしてください"
NODE_MAJOR="$(node -p 'process.versions.node.split(".")[0]')"
[ "$NODE_MAJOR" -ge 20 ] || fail "Node.js 20 以上が必要です（現在: $(node -v)）"

if command -v yarn >/dev/null 2>&1; then
  YARN=(yarn)
else
  YARN=(npx --yes yarn@1.22.22)
fi

[ -f .env ] || warn ".env がありません。Android 版と同じ .env を置くと、ログイン等のサーバー連携も使えます"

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
