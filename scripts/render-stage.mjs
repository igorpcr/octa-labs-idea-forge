import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";
import { execFileSync } from "node:child_process";

const config = parseEnv(readFileSync(new URL("../.env.homologation", import.meta.url), "utf8"));
const url = config.VITE_SUPABASE_URL;
const key = config.VITE_SUPABASE_PUBLISHABLE_KEY;
if (url !== "https://uwxkqxogymsrmytoklaz.supabase.co" || !key || key.startsWith("sb_secret_")) {
  throw Error("Configuração de homologação inválida");
}
for (const [name, value] of Object.entries({
  OCTA_STAGE_ADMIN_RPC: "enabled",
  SUPABASE_URL: url,
  SUPABASE_PUBLISHABLE_KEY: key,
  VITE_SUPABASE_URL: url,
  VITE_SUPABASE_PUBLISHABLE_KEY: key,
  SUPABASE_PROJECT_ID: new URL(url).hostname.split(".")[0],
  VITE_SUPABASE_PROJECT_ID: new URL(url).hostname.split(".")[0],
})) {
  if (process.env[name] && process.env[name] !== value) throw Error("Ambiente divergente: " + name);
  process.env[name] = value;
}
for (const name of Object.keys(process.env)) {
  if (
    /^(BLACKPIX_|OCTA_SUPABASE_|SUPABASE_SERVICE_ROLE_KEY|OCTA_RECONCILE_SECRET)/.test(name) &&
    process.env[name]
  ) {
    throw Error("Credencial proibida na homologação: " + name);
  }
}
switch (process.argv[2]) {
  case "build":
    execFileSync("npm", ["run", "build:node"], { stdio: "inherit" });
    break;
  case "start":
    await import("../.output/server/index.mjs");
    break;
  default:
    throw Error("Escolha build ou start");
}
