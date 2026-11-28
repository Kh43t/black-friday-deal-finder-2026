// serve.ts — a tiny static server for local testing only (Node 22,
// standard library only). Serves app/ at http://localhost:8080 so the
// deal finder can be opened in a browser and screenshotted:
//   node serve.ts [--port <n>]
// It is a development convenience, not part of the handed-in site.

import { createReadStream, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const appDir = resolve(fileURLToPath(new URL("./app", import.meta.url)));

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
};

function pickPort() {
  const at = process.argv.indexOf("--port");
  const raw = at === -1 ? 8080 : Number(process.argv[at + 1]);
  return Number.isInteger(raw) && raw > 0 && raw < 65536 ? raw : 8080;
}

function resolveTarget(url) {
  let path = "/";
  try {
    path = decodeURIComponent(new URL(url ?? "/", "http://localhost").pathname);
  } catch {
    return null;
  }
  if (path.endsWith("/")) path += "index.html";
  const file = resolve(join(appDir, normalize(path)));
  if (file !== appDir && !file.startsWith(appDir + sep)) return null;
  return file;
}

const server = createServer((req, res) => {
  const file = resolveTarget(req.url);
  if (file === null) {
    res.writeHead(400).end("bad request");
    return;
  }
  let size;
  try {
    const info = statSync(file);
    if (!info.isFile()) throw new Error("not a file");
    size = info.size;
  } catch {
    res.writeHead(404).end("not found");
    return;
  }
  res.writeHead(200, {
    "content-type": MIME[extname(file).toLowerCase()] ?? "application/octet-stream",
    "content-length": size,
    "cache-control": "no-store",
  });
  createReadStream(file).pipe(res);
});

const port = pickPort();
server.listen(port, () => {
  console.log(`True Low serving app/ at http://localhost:${port}/`);
});
