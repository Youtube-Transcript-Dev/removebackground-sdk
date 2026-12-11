import test from "node:test"
import assert from "node:assert/strict"
import { RemoveBackgroundClient } from "../src/index.mjs"

test("removeFromUrl sends x-api-key, Idempotency-Key, and returns PNG bytes", async () => {
  let captured = null
  const fakeFetch = async (url, init) => {
    captured = { url, init }
    return new Response(new Uint8Array([137, 80, 78, 71]), { status: 200 })
  }
  const client = new RemoveBackgroundClient({ apiKey: "rbg_test", fetchImpl: fakeFetch })
  const buf = await client.removeFromUrl("https://example.com/shoe.jpg", { bg_color: "white", idempotencyKey: "k1" })
  assert.equal(captured.url, "https://removebackground.dev/v1/remove")
  assert.equal(captured.init.headers["x-api-key"], "rbg_test")
  assert.equal(captured.init.headers["Idempotency-Key"], "k1")
  assert.deepEqual([...buf], [137, 80, 78, 71])
})
