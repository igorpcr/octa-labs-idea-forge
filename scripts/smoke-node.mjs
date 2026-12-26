import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";

for (const file of ["package.json", "bun.lock", "vite.config.ts", "vite.node.config.ts"]) {
  assert.doesNotMatch(readFileSync(file, "utf8"), /@lovable\.dev\//i, file);
}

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
  for (const path of [
    "/",
    "/auth",
    "/carrinho",
    "/contato",
    "/envio",
    "/faq",
    "/privacidade",
    "/produtos",
    "/reset-password",
    "/sobre",
    "/termos",
    "/ferramentas/amostra",
    "/ferramentas/concentracao",
    "/ferramentas/conversor",
    "/ferramentas/cronograma",
    "/ferramentas/diluicao",
    "/ferramentas/rendimento",
    "/finalizar/entrega",
    "/finalizar/pagamento",
    "/finalizar/revisao",
    "/produto/aod-9604-10mg",
    "/produto/aod-9604-5mg",
    "/produto/cagrilintida-mais-semaglutida-10mg",
    "/produto/cagrilintida-mais-semaglutida-20mg",
    "/produto/produto-de-exemplo-04",
    "/produto/retatrutida-30mg",
    "/produto/retatrutida-60mg",
    "/produto/tirzepatida-30mg",
    "/produto/tirzepatida-60mg",
    "/ferramentas",
    "/admin/dashboard",
    "/admin/blackpix",
    "/admin/checkout-homologacao"
  ]) {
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
    assert.doesNotMatch(html, /Sign in with Lovable|https?:\/\/[^/"'\s]*lovable\.(dev|app)|sb_secret_/);
    if (path === "/auth") assert.match(html, /Entrar ou criar conta/i);
    // Protected routes serve a public shell until client authentication completes.
    if (path.startsWith("/admin/")) {
      assert.doesNotMatch(html, /Executar teste autenticado de idempotência|Homologação demonstrativa/i, path);
    }
    console.log(path, response.status);
  }
} finally {
  server.kill();
  await closed;
}
