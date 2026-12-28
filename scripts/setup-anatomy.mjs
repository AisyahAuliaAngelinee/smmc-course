import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
// Versi dikunci karena terjemahan di client/lib/anatomy bergantung pada struktur halaman atlas.
const REPO = "https://github.com/wangzh12023/human-atlas-3d.git",
  COMMIT = "ac98eee25c9aa04eaebefe737aa7ed72be5c5275";
const root = resolve(import.meta.dirname, ".."),
  vendor = resolve(root, "vendor/human-atlas-3d");
const run = (command, ...args) =>
  execFileSync(command, args, { cwd: vendor, stdio: "inherit" });
// Cache build Vercel dapat memulihkan folder ini hanya dengan node_modules, jadi periksa isinya.
if (!existsSync(resolve(vendor, "package-lock.json"))) {
  mkdirSync(vendor, { recursive: true });
  run("git", "init", "-q");
  run("git", "fetch", "-q", "--depth", "1", REPO, COMMIT);
  run("git", "checkout", "-q", "FETCH_HEAD");
}
run("npm", "ci", "--include=dev");
run("npm", "run", "check:assets");
run("npm", "run", "build");
if (!existsSync(resolve(vendor, "dist/ATTRIBUTION.md")))
  throw Error("Missing upstream attribution; integration stopped");
cpSync(resolve(vendor, "dist"), resolve(root, "client/public/anatomy"), {
  recursive: true,
});
console.log(
  "Atlas ready. Set NEXT_PUBLIC_ANATOMY_URL=/anatomy/index.html and restart client.",
);
