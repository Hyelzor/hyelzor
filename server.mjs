/**
 * Zero-dependency static server for local development and previews.
 *   npm run dev
 * Flags: --port <number> --hostname <host>
 */
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL(".", import.meta.url)));
const args = process.argv.slice(2);

const argValue = (name, fallback) => {
  const index = args.indexOf(name);
  return index !== -1 && args[index + 1] ? args[index + 1] : fallback;
};

const PORT = Number(argValue("--port", process.env.PORT || 3000));
const HOST = argValue("--hostname", process.env.HOST || "0.0.0.0");

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".webm": "video/webm",
  ".mp4": "video/mp4",
  ".txt": "text/plain; charset=utf-8",
  ".map": "application/json; charset=utf-8",
};

const COMPRESSIBLE = new Set([".html", ".css", ".js", ".mjs", ".json", ".svg", ".txt", ".xml"]);

const send = (request, response, status, body, headers = {}) => {
  const type = headers["Content-Type"] || "";
  const acceptsGzip = String(request.headers["accept-encoding"] || "").includes("gzip");
  const isCompressible = [...COMPRESSIBLE].some((extension) => type.includes(extension.slice(1)));

  if (acceptsGzip && isCompressible && body.length > 512) {
    const compressed = gzipSync(body, { level: 6 });
    response.writeHead(status, {
      "Cache-Control": "no-cache",
      Vary: "Accept-Encoding",
      "Content-Encoding": "gzip",
      ...headers,
      "Content-Length": compressed.length,
    });
    response.end(compressed);
    return;
  }

  response.writeHead(status, { "Cache-Control": "no-cache", ...headers });
  response.end(body);
};

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url || "/", "http://" + (request.headers.host || "localhost"));
    let pathname = decodeURIComponent(url.pathname);
    if (pathname.endsWith("/")) pathname += "index.html";

    const filePath = resolve(join(ROOT, normalize(pathname)));
    if (filePath !== ROOT && !filePath.startsWith(ROOT + sep)) {
      send(request, response, 403, "Forbidden");
      return;
    }

    const info = await stat(filePath).catch(() => null);
    if (!info || !info.isFile()) {
      send(request, response, 404, "Not found");
      return;
    }

    const type = TYPES[extname(filePath).toLowerCase()] || "application/octet-stream";
    const range = request.headers.range;

    if (range) {
      const [startRaw, endRaw] = range.replace("bytes=", "").split("-");
      const start = Number.parseInt(startRaw, 10) || 0;
      const end = endRaw ? Math.min(Number.parseInt(endRaw, 10), info.size - 1) : info.size - 1;
      const chunk = await readFile(filePath);
      response.writeHead(206, {
        "Content-Type": type,
        "Content-Range": "bytes " + start + "-" + end + "/" + info.size,
        "Accept-Ranges": "bytes",
        "Content-Length": end - start + 1,
        "Cache-Control": "no-cache",
      });
      response.end(chunk.subarray(start, end + 1));
      return;
    }

    const body = await readFile(filePath);
    send(request, response, 200, body, {
      "Content-Type": type,
      "Content-Length": body.length,
      "Accept-Ranges": "bytes",
    });
  } catch (error) {
    console.error(error);
    send(request, response, 500, "Server error");
  }
});

server.listen(PORT, HOST, () => {
  console.log("HYELZOR running at http://" + HOST + ":" + PORT);
});
