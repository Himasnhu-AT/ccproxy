# ccproxy (claudebox)

[![npm version](https://img.shields.io/npm/v/claudebox.svg?style=flat-square)](https://www.npmjs.com/package/claudebox)
[![npm downloads](https://img.shields.io/npm/dm/claudebox.svg?style=flat-square)](https://www.npmjs.com/package/claudebox)
[![Build Status](https://github.com/himasnhu-at/ccproxy/actions/workflows/build.yml/badge.svg)](https://github.com/himasnhu-at/ccproxy/actions/workflows/build.yml)

> Use Claude Code with **any** AI provider: OpenAI, Gemini, or Ollama.

> [!WARNING]
> **Active Development Notice**
> This project is currently under active development. Features may change rapidly and you may encounter bugs. Please report any issues you find!

## Quick start

```bash
# Install globally
npm install -g claudebox

# configure
ccproxy configure

# start server
ccproxy server

# run claude instance using proxy
ccproxy
```

## Development

```bash
git clone https://github.com/himasnhu-at/ccproxy
cd ccproxy
pnpm install
pnpm build
pnpm link --global
```

## License

BSD 3-Clause License
