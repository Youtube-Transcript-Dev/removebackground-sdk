# removebackground-sdk

[![Website](https://img.shields.io/badge/website-removebackground.dev-0069f9)](https://removebackground.dev)
[![OpenAPI 3.1](https://img.shields.io/badge/OpenAPI-3.1-black)](https://removebackground.dev/openapi.json)
[![MCP Server](https://img.shields.io/badge/MCP-Streamable%20HTTP-0069f9)](https://removebackground.dev/mcp-server)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](./LICENSE)

Official zero-dependency **Node.js / TypeScript SDK, CLI, Python client, and MCP config** for **[removebackground.dev](https://removebackground.dev)** — the drop-in **remove.bg API replacement** starting at **$0.0025/image ($2.48 to $4.25 per 1,000 images)** with credits that never expire.

> **`remove.bg` closed on 1 December 2026.** Website traffic now redirects to Canva Pro ($144/year) and API traffic redirects to Leonardo.Ai (which requires rewriting your integration). With `removebackground.dev`, change one URL and keep your existing code:
>
> `https://api.remove.bg/v1.0/removebg` → `https://removebackground.dev/v1.0/removebg`

---

## Why developers & agencies switch

| Provider | Cost per 1,000 images | Credits expire? | `image_url` input? | `remove.bg` drop-in? | Hosted MCP? |
| --- | ---: | --- | :---: | :---: | :---: |
| **[removebackground.dev](https://removebackground.dev/pricing)** (Scale $99 / 40k) | **$2.48** | Never | Yes | Yes (`/v1.0/removebg`) | Yes (OAuth) |
| **[removebackground.dev](https://removebackground.dev/pricing)** (Pro $49 / 15k) | **$3.27** | Never | Yes | Yes (`/v1.0/removebg`) | Yes (OAuth) |
| **[removebackground.dev](https://removebackground.dev/pricing)** (Starter $17 / 4k) | **$4.25** | Never | Yes | Yes (`/v1.0/removebg`) | Yes (OAuth) |
| API4AI (general tier) | $5.00 | Pay per call | Yes | Wrapper | No |
| Ideogram (fal.ai) | $10.00 | Pay per call | Yes | No | No |
| Bria RMBG 3.0 (fal.ai) | $18.00 | Pay per call | Yes | No | Yes |
| Photoroom Basic API | $20.00 | Monthly quota | No (`/v1/segment`) | No | Yes |
| Clipdrop / Jasper API | $50.00 | Plan dependent | No | No | No |

- **50 free credits** with Google sign-in (**100 with a work email**) at [removebackground.dev](https://removebackground.dev)
- **$1 trial pack (50 credits)** available for HTTP/agent sign-ups (`POST /v1/agent/signup`)
- **Failed images are never billed** · **`Idempotency-Key`** support prevents double charges on retries
- **100-URL batch endpoint** (`POST /v1/batch`) and **100-image web Bulk uploader**

---

## Quick Start: Node.js / TypeScript (Zero Dependencies, Node 18+)

```js
import { RemoveBackgroundClient } from "./src/index.mjs"
import { writeFile } from "node:fs/promises"

const client = new RemoveBackgroundClient({ apiKey: process.env.REMOVEBG_API_KEY })

// 1) Remove background from a remote URL (no download/re-upload needed)
const png = await client.removeFromUrl("https://example.com/product.jpg", {
  format: "png",
  bg_color: "white",
  crop: "1:1",
  padding: "8%",
  idempotencyKey: "sku-4821-v1",
})
await writeFile("product-white.png", png)

// 2) Or remove from a local file
const cutout = await client.removeFile("./photo.jpg", { format: "png" })
await writeFile("photo-no-bg.png", cutout)

// 3) Batch up to 100 URLs in one job
const job = await client.createBatch([
  "https://example.com/sku-1.jpg",
  "https://example.com/sku-2.jpg",
], { bg_color: "white", crop: "1:1" })
console.log("Batch job:", job.id, job.status_url)
```

---

## Quick Start: CLI (Zero Dependencies)

```bash
export REMOVEBG_API_KEY="rbg_your_key_here"

# Cut out a local file
node bin/removebackground.mjs ./shoe.jpg --out ./shoe-no-bg.png

# Cut out a remote URL on a pure white 1:1 canvas (Amazon / Shopify ready)
node bin/removebackground.mjs https://example.com/shoe.jpg --bg white --crop 1:1 --padding 8% --format jpg --out ./shoe-white.jpg
```

---

## Quick Start: Python (Standard Library Only)

```python
from python.removebackground import RemoveBackgroundClient

client = RemoveBackgroundClient()  # reads REMOVEBG_API_KEY from env
png_bytes = client.remove_from_url(
    "https://example.com/product.jpg",
    bg_color="white",
    crop="1:1",
    padding="8%",
)
with open("product-white.png", "wb") as f:
    f.write(png_bytes)
```

---

## 1-Line `remove.bg` API Migration

Already have code or Zapier/Make/n8n HTTP steps calling `api.remove.bg`? Swap only the URL and key:

```bash
curl -f -X POST https://removebackground.dev/v1.0/removebg \
  -H "X-Api-Key: $REMOVEBG_API_KEY" \
  -F image_file=@photo.jpg \
  -o cutout.png
```

Interactive paste-and-convert migrator & compatibility matrix: **[removebackground.dev/migrate-from-remove-bg](https://removebackground.dev/migrate-from-remove-bg)**

---

## Hosted MCP Server (Claude, ChatGPT, Cursor, VS Code, n8n)

Zero local model downloads — connect directly to our hosted Streamable HTTP MCP server at `https://removebackground.dev/mcp`:

**Claude Code:**
```bash
claude mcp add --transport http removebackground https://removebackground.dev/mcp
```

**Cursor / Windsurf (`mcp.json`):**
```json
{
  "mcpServers": {
    "removebackground": {
      "url": "https://removebackground.dev/mcp",
      "headers": {
        "Authorization": "Bearer YOUR_API_KEY"
      }
    }
  }
}
```

Full setup for ChatGPT, Claude Desktop, VS Code, and n8n AI Agents: **[removebackground.dev/mcp-server](https://removebackground.dev/mcp-server)**

---

## Documentation & Links

- **API Reference:** [https://removebackground.dev/api](https://removebackground.dev/api)
- **OpenAPI 3.1 Schema:** [https://removebackground.dev/openapi.json](https://removebackground.dev/openapi.json)
- **LLMs / AI Agent Index:** [https://removebackground.dev/llms.txt](https://removebackground.dev/llms.txt)
- **Pricing & Cost Calculator:** [https://removebackground.dev/pricing](https://removebackground.dev/pricing)
- **Cheapest Background Removal APIs (2027):** [https://removebackground.dev/guides/cheapest-background-removal-apis](https://removebackground.dev/guides/cheapest-background-removal-apis)
- **Photoroom API Alternative:** [https://removebackground.dev/guides/photoroom-api-alternative](https://removebackground.dev/guides/photoroom-api-alternative)
- **remove.bg Moved to Canva (What Changed):** [https://removebackground.dev/guides/remove-bg-moved-to-canva](https://removebackground.dev/guides/remove-bg-moved-to-canva)
- **Best Background Removal MCP Servers:** [https://removebackground.dev/guides/best-background-removal-mcp-servers](https://removebackground.dev/guides/best-background-removal-mcp-servers)
- **Automate in n8n, Zapier & Make:** [https://removebackground.dev/guides/background-removal-for-n8n-zapier-make](https://removebackground.dev/guides/background-removal-for-n8n-zapier-make)
