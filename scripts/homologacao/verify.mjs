import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import assert from "node:assert/strict";
import test from "node:test";
const source = readFileSync(new URL("./superfrete.ts", import.meta.url), "utf8").replace(
  /^import .*;$/m,
  "",
);
test("Shipping staging isolation and quote contract", async () => {
  const env = { SUPABASE_URL: "https://uwxkqxogymsrmytoklaz.supabase.co" };
  let calls = 0;
  let handler;
  const provider = async (url, options) => {
    calls++;
    assert.equal(url, "https://sandbox.superfrete.com/api/v0/calculator");
    assert.equal(options.redirect, "error");
    assert.equal(JSON.parse(options.body).to.postal_code, "30130110");
    return Response.json([
      {
        id: 2,
        name: "SEDEX",
        company: { name: "Correios" },
        price: "14.32",
        delivery_time: 1,
        has_error: false,
      },
    ]);
  };
  new Function("Deno", "fetch", stripTypeScriptTypes(source))(
    { serve: (fn) => (handler = fn), env: { get: (k) => env[k] } },
    provider,
  );
  const key = "a".repeat(32);
  const invoke = (value = key) =>
    handler(
      new Request("https://example.org", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-octa-shipping-key": value },
        body: JSON.stringify({ eligible: true, destinationCep: "30130-110" }),
      }),
    );
  assert.equal((await invoke()).status, 503);
  env.STAGE_SHIPPING_PROXY_KEY = key;
  assert.equal((await invoke("bad")).status, 403);
  assert.equal((await invoke()).status, 503);
  assert.equal(calls, 0);
  env.STAGE_SUPERFRETE_API_TOKEN = "fixture";
  const data = await (await invoke()).json();
  assert.equal(data.paymentAvailable, false);
  assert.equal(data.rates[0].priceCents, 1432);
  env.SUPABASE_URL = "https://other.supabase.co";
  assert.equal((await invoke()).status, 503);
  assert.equal(calls, 1);
});
