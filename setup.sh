#!/usr/bin/env bash
# ═══════════════════════════════════════════════════════════════
#  Dev Forge — Full Mac Setup Script (M1 / M2 / M3 + Intel)
#
#  What this does, in order:
#    1. Xcode Command Line Tools
#    2. Homebrew
#    3. MongoDB Community (local, no auth — mirrors your dev setup)
#    4. nvm + Node.js v20 LTS
#    5. npm install (all project dependencies)
#    6. Creates .env with working local values
#    7. npx prisma generate
#    8. npm run seed  (wipes + re-seeds MongoDB)
#    9. Prints "npm run dev" to start
#
#  Run from inside the project folder:
#    bash setup.sh
# ═══════════════════════════════════════════════════════════════
set -euo pipefail

# ── Colour helpers ───────────────────────────────────────────────
RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'
BLUE='\033[0;34m'; CYAN='\033[0;36m'; BOLD='\033[1m'; RESET='\033[0m'

ok()   { echo -e "${GREEN}  ✔  $1${RESET}"; }
info() { echo -e "${BLUE}  →  $1${RESET}"; }
warn() { echo -e "${YELLOW}  ⚠  $1${RESET}"; }
fail() { echo -e "${RED}  ✖  $1${RESET}"; exit 1; }
step() { echo -e "\n${BOLD}${CYAN}━━  $1${RESET}"; }

# ── Header ───────────────────────────────────────────────────────
clear
echo ""
echo -e "${BOLD}  ██████╗ ███████╗██╗   ██╗    ███████╗ ██████╗ ██████╗  ██████╗ ███████╗${RESET}"
echo -e "${BOLD}  ██╔══██╗██╔════╝██║   ██║    ██╔════╝██╔═══██╗██╔══██╗██╔════╝ ██╔════╝${RESET}"
echo -e "${BOLD}  ██║  ██║█████╗  ██║   ██║    █████╗  ██║   ██║██████╔╝██║  ███╗█████╗  ${RESET}"
echo -e "${BOLD}  ██║  ██║██╔══╝  ╚██╗ ██╔╝    ██╔══╝  ██║   ██║██╔══██╗██║   ██║██╔══╝  ${RESET}"
echo -e "${BOLD}  ██████╔╝███████╗ ╚████╔╝     ██║     ╚██████╔╝██║  ██║╚██████╔╝███████╗${RESET}"
echo -e "${BOLD}  ╚═════╝ ╚══════╝  ╚═══╝      ╚═╝      ╚═════╝ ╚═╝  ╚═╝ ╚═════╝ ╚══════╝${RESET}"
echo ""
echo -e "  ${CYAN}College Complaint & Accountability Platform${RESET}"
echo -e "  ${CYAN}Machine setup — run once on a fresh Mac${RESET}"
echo ""

# ── Guard: must run from project root ───────────────────────────
if [[ ! -f "package.json" ]]; then
  fail "Run this script from inside the project folder (same folder as package.json)."
fi

PROJECT_DIR="$(pwd)"
NODE_VERSION="20"

# ══════════════════════════════════════════════════════════════════
#  1. Architecture detection
# ══════════════════════════════════════════════════════════════════
step "1/8  Detecting machine"
ARCH="$(uname -m)"
if [[ "$ARCH" == "arm64" ]]; then
  ok "Apple Silicon (arm64)"
  HOMEBREW_PREFIX="/opt/homebrew"
else
  ok "Intel (x86_64)"
  HOMEBREW_PREFIX="/usr/local"
fi

# ══════════════════════════════════════════════════════════════════
#  2. Xcode Command Line Tools
# ══════════════════════════════════════════════════════════════════
step "2/8  Xcode Command Line Tools"
if xcode-select -p &>/dev/null; then
  ok "Already installed"
else
  info "Installing — a system dialog will appear, click Install..."
  xcode-select --install
  echo -n "  Waiting for Xcode CLT to finish"
  until xcode-select -p &>/dev/null; do
    echo -n "."; sleep 5
  done
  echo ""
  ok "Installed"
fi

# ══════════════════════════════════════════════════════════════════
#  3. Homebrew
# ══════════════════════════════════════════════════════════════════
step "3/8  Homebrew"
if command -v brew &>/dev/null; then
  ok "Already installed  ($(brew --version | head -1))"
else
  info "Installing Homebrew..."
  /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

  if [[ "$ARCH" == "arm64" ]]; then
    eval "$(/opt/homebrew/bin/brew shellenv)"
    PROFILE="$HOME/.zprofile"
    if ! grep -q 'brew shellenv' "$PROFILE" 2>/dev/null; then
      echo 'eval "$(/opt/homebrew/bin/brew shellenv)"' >> "$PROFILE"
    fi
  fi
  ok "Installed"
fi

export PATH="$HOMEBREW_PREFIX/bin:$PATH"

# ══════════════════════════════════════════════════════════════════
#  4. MongoDB Community Edition  (local, no auth — same as dev)
# ══════════════════════════════════════════════════════════════════
step "4/8  MongoDB Community"

# Add the official MongoDB tap once
if ! brew tap | grep -q 'mongodb/brew'; then
  info "Adding mongodb/brew tap..."
  brew tap mongodb/brew
fi

# Install if not present
if brew list --formula | grep -q 'mongodb-community'; then
  ok "mongodb-community already installed"
else
  info "Installing mongodb-community..."
  brew install mongodb-community
  ok "Installed"
fi

# Start (or restart) as a background service
info "Starting MongoDB service..."
brew services start mongodb-community 2>/dev/null || brew services restart mongodb-community

# Wait until mongod is actually accepting connections
echo -n "  Waiting for MongoDB to be ready"
for i in $(seq 1 20); do
  if mongosh --quiet --eval "db.runCommand({ping:1})" &>/dev/null 2>&1 \
     || mongo   --quiet --eval "db.runCommand({ping:1})" &>/dev/null 2>&1; then
    echo ""
    ok "MongoDB is up  (mongodb://127.0.0.1:27017)"
    break
  fi
  echo -n "."; sleep 2
  if [[ $i -eq 20 ]]; then
    echo ""
    warn "MongoDB did not respond in time — seed may fail. Check: brew services list"
  fi
done

# ══════════════════════════════════════════════════════════════════
#  5. nvm + Node.js v20
# ══════════════════════════════════════════════════════════════════
step "5/8  nvm + Node.js v${NODE_VERSION} LTS"

export NVM_DIR="$HOME/.nvm"

if [[ -s "$NVM_DIR/nvm.sh" ]]; then
  source "$NVM_DIR/nvm.sh"
  ok "nvm already installed  ($(nvm --version))"
else
  info "Installing nvm..."
  curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
  source "$NVM_DIR/nvm.sh"

  for RC in "$HOME/.zshrc" "$HOME/.zprofile"; do
    if [[ -f "$RC" ]] && ! grep -q 'NVM_DIR' "$RC"; then
      cat >> "$RC" <<'NVMEOF'

# nvm
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
[ -s "$NVM_DIR/bash_completion" ] && \. "$NVM_DIR/bash_completion"
NVMEOF
      info "nvm config added to $RC"
    fi
  done
  ok "nvm installed"
fi

source "$NVM_DIR/nvm.sh"

if nvm ls "$NODE_VERSION" 2>/dev/null | grep -qE "v${NODE_VERSION}\."; then
  ok "Node.js v${NODE_VERSION} already installed"
else
  info "Installing Node.js v${NODE_VERSION}..."
  nvm install "$NODE_VERSION"
fi

nvm use "$NODE_VERSION" > /dev/null
nvm alias default "$NODE_VERSION" > /dev/null
ok "Node $(node --version) | npm $(npm --version)"

# ══════════════════════════════════════════════════════════════════
#  6. npm install
# ══════════════════════════════════════════════════════════════════
step "6/8  npm install"
cd "$PROJECT_DIR"
npm install
ok "All dependencies installed"

# Also make nodemon available globally for npm run dev
if ! command -v nodemon &>/dev/null; then
  info "Installing nodemon globally..."
  npm install -g nodemon
fi
ok "nodemon ready"

# ══════════════════════════════════════════════════════════════════
#  7. .env — create with working local values (mirrors your dev .env)
# ══════════════════════════════════════════════════════════════════
step "7/8  Environment (.env)"

if [[ -f ".env" ]]; then
  ok ".env already exists — skipping (delete it and re-run to regenerate)"
else
  info "Creating .env with local development values..."
  cat > .env <<'ENVEOF'
# ── Server ──────────────────────────────────────────────────────
PORT=3000

# ── MongoDB (local — no auth required) ──────────────────────────
MONGODB_URI=mongodb://127.0.0.1:27017/resolve

# ── Session & JWT ────────────────────────────────────────────────
SESSION_SECRET=resolve_dev_session_secret_change_in_prod
JWT_SECRET=resolve_dev_jwt_secret_change_in_prod
JWT_EXPIRES_IN=7d

# ── Cloudinary (file uploads — fill in when needed) ─────────────
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# ── Nodemailer (email alerts — fill in when needed) ─────────────
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password
EMAIL_FROM=Dev Forge <your_email@gmail.com>

# ── PostgreSQL + Prisma (audit layer — fill in at Step 17) ───────
DATABASE_URL=postgresql://user:password@host:5432/resolve_audit
ENVEOF
  ok ".env created"
fi

# ══════════════════════════════════════════════════════════════════
#  Prisma client generation (no DB connection needed for this)
# ══════════════════════════════════════════════════════════════════
info "Generating Prisma client..."
npx prisma generate
ok "Prisma client generated"

# ══════════════════════════════════════════════════════════════════
#  8. Seed the database
# ══════════════════════════════════════════════════════════════════
step "8/8  Seeding MongoDB"
info "Running seed.js — this wipes and re-seeds the database..."
node seed.js
ok "Database seeded"

# ══════════════════════════════════════════════════════════════════
#  Done
# ══════════════════════════════════════════════════════════════════
echo ""
echo -e "${BOLD}${GREEN}┌────────────────────────────────────────────────┐${RESET}"
echo -e "${BOLD}${GREEN}│        Setup complete! Everything is ready.    │${RESET}"
echo -e "${BOLD}${GREEN}└────────────────────────────────────────────────┘${RESET}"
echo ""
echo -e "  ${BOLD}Start the dev server:${RESET}"
echo ""
echo -e "    ${CYAN}npm run dev${RESET}"
echo ""
echo -e "  ${BOLD}Then open:${RESET}  ${CYAN}http://localhost:3000${RESET}"
echo ""
echo -e "  ${BOLD}Demo login credentials:${RESET}"
echo ""
echo -e "  ${YELLOW}  Role          Email                      Password${RESET}"
echo -e "  ${YELLOW}  ─────────────────────────────────────────────────────${RESET}"
echo -e "  ${YELLOW}  Student        navdeesh@student.edu       Student@1234${RESET}"
echo -e "  ${YELLOW}  Student        priya@student.edu          Student@1234${RESET}"
echo -e "  ${YELLOW}  Authority      warden@college.edu         Warden@1234${RESET}"
echo -e "  ${YELLOW}  Authority      it@college.edu             IT@12345${RESET}"
echo -e "  ${YELLOW}  Admin          admin@college.edu          Admin@1234${RESET}"
echo ""
echo -e "  ${BOLD}Note:${RESET} Open a new terminal tab so nvm is on your PATH."
echo ""
