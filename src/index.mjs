import { readFile } from "node:fs/promises"
import { basename } from "node:path"

export const DEFAULT_BASE_URL = "https://removebackground.dev"

/**
 * Zero-dependency client for removebackground.dev (/v1/remove, /v1/batch, /v1.0/removebg).
 * Handles synchronous 200 image responses, 202 async job polling, and Idempotency-Key headers.
 */
export class RemoveBackgroundClient {
  constructor({ apiKey = process.env.REMOVEBG_API_KEY, baseUrl = DEFAULT_BASE_URL, fetchImpl = globalThis.fetch } = {}) {
    if (!apiKey) throw new Error("Missing API key. Pass { apiKey } or set REMOVEBG_API_KEY.")
    this.apiKey = apiKey
    this.baseUrl = baseUrl.replace(/\/$/, "")
    this.fetch = fetchImpl
  }

  _headers(extra = {}) {
    return { "x-api-key": this.apiKey, ...extra }
  }

  async _readImageOrPoll(res, { pollIntervalMs = 2000, maxPolls = 30 } = {}) {
    if (res.status === 200) return Buffer.from(await res.arrayBuffer())
    if (res.status === 202) {
      const accepted = await res.json()
      const target = accepted.result_url
      for (let i = 0; i < maxPolls && target; i++) {
        await new Promise((r) => setTimeout(r, pollIntervalMs))
        const poll = await this.fetch(target, { headers: this._headers() })
        if (poll.status === 200) return Buffer.from(await poll.arrayBuffer())
        if (poll.status !== 202 && poll.status !== 409) {
          const text = await poll.text()
          throw new Error(`Job poll failed (${poll.status}): ${text}`)
        }
      }
      throw new Error(`Timed out waiting for job ${accepted.id}`)
    }
    const text = await res.text()
    throw new Error(`removebackground.dev API error (${res.status}): ${text}`)
  }

  /** Remove the background from a public image URL. */
  async removeFromUrl(imageUrl, options = {}) {
    const { idempotencyKey, ...rest } = options
    const headers = this._headers({
      "Content-Type": "application/json",
      ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
    })
    const res = await this.fetch(`${this.baseUrl}/v1/remove`, {
      method: "POST",
      headers,
      body: JSON.stringify({ image_url: imageUrl, ...rest }),
    })
    return this._readImageOrPoll(res)
  }

  /** Remove the background from a local image file. */
  async removeFile(filePath, options = {}) {
    const { idempotencyKey, ...rest } = options
    const bytes = await readFile(filePath)
    const form = new FormData()
    form.append("image_file", new Blob([bytes]), basename(filePath))
    for (const [k, v] of Object.entries(rest)) {
      if (v !== undefined && v !== null) form.append(k, String(v))
    }
    const res = await this.fetch(`${this.baseUrl}/v1/remove`, {
      method: "POST",
      headers: this._headers(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
      body: form,
    })
    return this._readImageOrPoll(res)
  }

  /** Queue up to 100 public image URLs as one asynchronous batch job. */
  async createBatch(urls, options = {}) {
    const { idempotencyKey, ...rest } = options
    const res = await this.fetch(`${this.baseUrl}/v1/batch`, {
      method: "POST",
      headers: this._headers({
        "Content-Type": "application/json",
        ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
      }),
      body: JSON.stringify({ urls, ...rest }),
    })
    if (!res.ok) throw new Error(`Batch request failed (${res.status}): ${await res.text()}`)
    return res.json()
  }

  /** Check current credit balance and billing info. */
  async getBilling() {
    const res = await this.fetch(`${this.baseUrl}/v1/billing`, { headers: this._headers() })
    if (!res.ok) throw new Error(`Billing check failed (${res.status}): ${await res.text()}`)
    return res.json()
  }
}
