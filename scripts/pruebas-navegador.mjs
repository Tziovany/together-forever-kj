// Compila y corre las pruebas en navegador en modo demostración (sin Supabase), aunque exista .env.local.
// Así las pruebas nunca crean ni borran productos en la base real.
// Uso: node scripts/pruebas-navegador.mjs [opciones de playwright]
import { execSync } from "node:child_process";

// Next.js no reemplaza variables que ya existen (aunque estén vacías) con las de .env.local
const env = { ...process.env, NEXT_PUBLIC_SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "" };

execSync("pnpm exec next build", { stdio: ["ignore", "ignore", "inherit"], env });
execSync(`pnpm exec playwright test ${process.argv.slice(2).join(" ")}`, { stdio: "inherit", env });
