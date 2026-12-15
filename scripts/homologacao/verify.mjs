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
test("admin sandbox requires database approval, only sends a fixed parcel, and never forwards the session", async () => {
  const env = {
    SUPABASE_URL: "https://uwxkqxogymsrmytoklaz.supabase.co",
    SUPABASE_ANON_KEY: "fixture",
  };
  let handler,
    allowed = false,
    calls = 0;
  const mock = async (url, opts) => {
    if (url === env.SUPABASE_URL + "/rest/v1/rpc/octa_stage_admin") {
      assert.equal(opts.headers.authorization, "Bearer session");
      assert.deepEqual(JSON.parse(opts.body), { p_mode: "summary" });
      return allowed ? Response.json({ inbox: 0 }) : new Response(null, { status: 403 });
    }
    assert.equal(url, "https://sandbox.superfrete.com/api/v0/calculator");
    assert.equal(opts.headers.Authorization, "Bearer sandbox");
    assert.equal(JSON.parse(opts.body).to.postal_code, "30130110");
    assert.ok(!JSON.stringify(opts).includes("session"));
    calls++;
    return Response.json([
      {
        id: 1,
        name: "PAC",
        company: { name: "Correios" },
        price: "22.28",
        delivery_time: 5,
        has_error: false,
      },
    ]);
  };
  new Function("Deno", "fetch", stripTypeScriptTypes(source))(
    { serve: (fn) => (handler = fn), env: { get: (k) => env[k] } },
    mock,
  );
  const invoke = (extra = {}) =>
    handler(
      new Request("https://example.org", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer session" },
        body: JSON.stringify({ mode: "admin_demo", ...extra }),
      }),
    );
  assert.equal((await invoke()).status, 403);
  allowed = true;
  assert.equal((await (await invoke()).json()).state, "missing_sandbox_token");
  assert.equal(calls, 0);
  env.STAGE_SUPERFRETE_API_TOKEN = " Bearer sandbox ";
  assert.notEqual((await invoke({ destinationCep: "00000000" })).status, 200);
  const data = await (await invoke()).json();
  assert.equal(data.paymentAvailable, false);
  assert.equal(data.rates[0].priceCents, 2228);
  assert.equal(calls, 1);
});
test("credential diagnostics return fixed categories only", () => {
  const hint = new Function("Deno", stripTypeScriptTypes(source) + "\nreturn credentialHint;")({ serve() {} });
  const encode = obj => Buffer.from(JSON.stringify(obj)).toString("base64url");
  const jwt = claims => [encode({alg:"HS256"}), encode(claims), "x".repeat(43)].join(".");
  assert.equal(hint("STAGE_SUPERFRETE_API_TOKEN"), "variable_name");
  assert.equal(hint("a".repeat(64)), "possible_digest");
  assert.equal(hint("eyJ..."), "copy_format");
  assert.equal(hint("eyJabc"), "malformed");
  assert.equal(hint(jwt({exp:1})), "expired_claim");
  assert.equal(hint(jwt({nbf:9999999999})), "future_claim");
  assert.equal(hint(jwt({}).slice(0,-2)), "signature_length");
  assert.equal(hint(jwt({})), "jwt_shape_ok");
});
