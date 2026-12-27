# @54ch10/plugin-54ch10

[![elizaOS](https://img.shields.io/badge/elizaOS-plugin-7c3aed)](https://github.com/elizaOS/eliza)
[![MCP](https://img.shields.io/badge/MCP-npx%20github%3Asachio222%2F54ch10--mcp-0ea5e9)](https://github.com/sachio222/54ch10-mcp)
[![x402](https://img.shields.io/badge/x402-%240.01%20USDC-f59e0b)](https://linksafu.com/.well-known/x402)
[![Site](https://img.shields.io/badge/linksafu.com-live-22c55e)](https://linksafu.com)
[![Analytics-only](https://img.shields.io/badge/legal-analytics--only-64748b)](https://linksafu.com/LEGAL_DISCLAIMER.txt)

Thin elizaOS plugin for 54ch10 Brief API.

Calls live GET https://linksafu.com/v1/brief. Mirrors plugin-goplus spirit with one BRIEF action. Analytics-only.

- OpenAPI: https://linksafu.com/openapi.json
- AGENT.md: https://linksafu.com/AGENT.md
- x402: https://linksafu.com/.well-known/x402

## Install

1. In this folder: install deps from package.json, then run the build script (tsup -> dist/).
2. In your elizaOS app: depend on this folder via link/file, or github:sachio222/eliza-plugin-54ch10 after push.
3. CLI: elizaos plugins add github:sachio222/eliza-plugin-54ch10

## Character config

Import plugin54ch10 from @54ch10/plugin-54ch10 and add it to character.plugins.

## Environment / agentConfig

| Param | Default | Purpose |
|-------|---------|---------|
| BRIEF_API_BASE | https://linksafu.com | API base |
| BRIEF_API_KEY | empty | Optional Stripe 54k_ Bearer key |
| BRIEF_USE_FREE | true | When no key, send X-54ch10-Free: 1 (20/UTC-day/IP) |

### Payments

1. Free/demo (default) — no key; plugin sends X-54ch10-Free: 1.
2. Stripe — set BRIEF_API_KEY.
3. x402 — plugin does not auto-pay. Use @x402/fetch against https://linksafu.com/v1/brief ($0.01 USDC Base/Solana), or Stripe key here.

## Action: BRIEF

Triggers on 0x address, https URL, or type= q= / brief TOKEN patterns. Returns score, band, flags, summary + disclaimer.

## Push instructions (no Discord)

Local scaffold only under /workspace/54ch10/eliza-plugin-54ch10.
/workspace/54ch10 is not a git repo; no fork/remote with credentials for an auto PR.

Next (human/gh as sachio222):

```bash
cd /workspace/54ch10/eliza-plugin-54ch10
git init && git add . && git commit -m "feat: thin 54ch10 brief plugin for elizaOS"
# create empty sachio222/eliza-plugin-54ch10, then:
git remote add origin https://github.com/sachio222/eliza-plugin-54ch10.git
git push -u origin main
```

Do not open a noisy Discord #showcase post from automation. Human paste: gtm/outreach-ready.md.

## Disclaimer

Informational only. https://linksafu.com/LEGAL_DISCLAIMER.txt
