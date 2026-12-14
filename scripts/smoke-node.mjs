import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";

const host = "127.0.0.1";
const port = "34819";
const origin = "http://" + host + ":" + port;
const server = spawn(process.execPath, [".output/server/index.mjs"], {
  env: { ...process.env, HOST: host, PORT: port, NITRO_HOST: host, NITRO_PORT: port },
  stdio: ["ignore", "pipe", "inherit"],
});
const closed = once(server, "exit");
try {
  await Promise.race([
    once(server.stdout, "data"),
    closed.then(() => { throw Error("Servidor encerrou antes da validação"); }),
    delay(15000, null, { ref: false }).then(() => { throw Error("Tempo esgotado"); }),
  ]);
  for (const path of ["/", "/sobre", "/envio", "/carrinho", "/auth", "/admin/blackpix"]) {
    let url = new URL(path, origin);
    let response = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(10000) });
    if (response.status === 307) {
      url = new URL(response.headers.get("location"), url);
      assert.equal(url.origin, origin);
      assert.equal(url.pathname, path);
      response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(10000) });
    }
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.match(html, /<html/i);
    assert.doesNotMatch(html, /Sign in with Lovable|sb_secret_/);
    if (path === "/auth") assert.match(html, /Entrar ou criar conta/i);
    console.log(path, response.status);
  }
} finally {
  server.kill();
  await closed;
}
