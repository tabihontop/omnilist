// Tiny static file server for local use (no dependencies). It serves the app
// only: the eBay /api/* backend lives in serve.ps1 (start.bat).
//   node scripts/serve.mjs [--port 8080]
// Serves the app folder read-only. Only known web file types are served, and
// nothing outside the folder (or in dot-folders / node_modules) is reachable.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const args = process.argv.slice(2);
const portArg = args.indexOf("--port");
const PORT = Number(portArg !== -1 ? args[portArg + 1] : process.env.PORT) || 8080;

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};
const BLOCKED = /(^|\/)(\.|node_modules\/|tests\/|scripts\/|worker\/)/;

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    let path = decodeURIComponent(url.pathname);
    if (path.endsWith("/")) path += "index.html";
    const rel = normalize(path).replace(/^[\\/]+/, "");
    const file = resolve(join(ROOT, rel));
    const type = TYPES[extname(file).toLowerCase()];
    if (!type || BLOCKED.test(rel.split(sep).join("/")) || !(file + sep).startsWith(ROOT + sep) && file !== ROOT) throw Object.assign(new Error("nf"), { code: 404 });
    if (!(await stat(file)).isFile()) throw Object.assign(new Error("nf"), { code: 404 });
    const body = await readFile(file);
    res.writeHead(200, { "Content-Type": type, "Cache-Control": "no-cache", "X-Content-Type-Options": "nosniff" });
    res.end(body);
  } catch (e) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
  }
});
server.listen(PORT, "127.0.0.1", () => console.log(`OmniList on http://localhost:${PORT}/`));
