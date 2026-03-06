import { NextResponse } from 'next/server';

const INSTALL_SCRIPT = `#!/bin/bash
set -e

echo "Starting ClaudeBox / CCProxy installation..."

# OS Detection
OS="$(uname -s)"
if [ "$OS" = "Darwin" ]; then
  echo "Detected macOS"
  if ! command -v brew &> /dev/null; then
    echo "Homebrew not found. Installing Homebrew..."
    NONINTERACTIVE=1 /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
    # Add Homebrew to PATH for the rest of the script (M1/M2 vs Intel paths)
    if [ -d "/opt/homebrew/bin" ]; then
      export PATH="/opt/homebrew/bin:$PATH"
    else
      export PATH="/usr/local/bin:$PATH"
    fi
  else
    echo "Homebrew is already installed."
  fi
elif [ "$OS" = "Linux" ]; then
  echo "Detected Linux."
else
  echo "Unsupported operating system: $OS"
  exit 1
fi

# Node.js and NPM detection (via NVM if needed)
if ! command -v node &> /dev/null || ! command -v npm &> /dev/null; then
  echo "Node.js/npm not found. Installing NVM..."
  curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
  
  # Load NVM locally in this script
  export NVM_DIR="$HOME/.nvm"
  [ -s "$NVM_DIR/nvm.sh" ] && \\. "$NVM_DIR/nvm.sh"
  
  echo "Installing Node.js LTS..."
  nvm install --lts
  nvm use --lts
else
  echo "Node.js and npm are already installed."
fi

# PNPM Installation
if ! command -v pnpm &> /dev/null; then
  echo "Installing pnpm globally..."
  npm install -g pnpm
  pnpm setup
else
  echo "pnpm is already installed."
fi

# Install claudebox
echo "Installing claudebox globally..."
pnpm install -g claudebox

echo "----------------------------------------"
echo "✅ Installation Complete!"
echo "Run 'ccproxy' to start."
echo "----------------------------------------"
`;

export async function GET() {
  return new NextResponse(INSTALL_SCRIPT, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain',
      'Cache-Control': 'no-store, max-age=0',
    },
  });
}
