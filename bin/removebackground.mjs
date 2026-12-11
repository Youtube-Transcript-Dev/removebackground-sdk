#!/usr/bin/env node
import { writeFile } from "node:fs/promises"
import { RemoveBackgroundClient } from "../src/index.mjs"

const args = process.argv.slice(2)
if (args.length === 0 || args.includes("--help") || args.includes("-h")) {
  console.log(`Usage: removebackground <file-or-url> [options]

Options:
  --out <path>       Output file path (default: cutout.png)
  --format <fmt>     png | jpg | webp
  --bg <color>       white | black | #rrggbb
  --crop <val>       true | 1:1 | 4:5
  --padding <val>    e.g. 8% or 24px
  --size <preset>    preview | medium | hd | full

Set REMOVEBG_API_KEY in your environment. Docs: https://removebackground.dev/api`)
  process.exit(0)
}

const input = args[0]
const opts = {}
let out = "cutout.png"
for (let i = 1; i < args.length; i += 2) {
  const flag = args[i]
  const val = args[i + 1]
  if (flag === "--out") out = val
  else if (flag === "--format") opts.format = val
  else if (flag === "--bg") opts.bg_color = val
  else if (flag === "--crop") opts.crop = val === "true" ? true : val
  else if (flag === "--padding") opts.padding = val
  else if (flag === "--size") opts.size = val
}

const client = new RemoveBackgroundClient()
const isUrl = /^https?:\/\//i.test(input)
const bytes = isUrl ? await client.removeFromUrl(input, opts) : await client.removeFile(input, opts)
await writeFile(out, bytes)
console.log(`Saved ${out} (${bytes.length} bytes)`)
