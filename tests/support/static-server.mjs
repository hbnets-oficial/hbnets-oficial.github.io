import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";
import { assetDirectory } from "../../worker/index.mjs";

const port = Number(process.env.HB_TEST_PORT || 4173);
const root = resolve(process.cwd(), "dist/client", assetDirectory);
const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".gif": "image/gif",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".mp4": "video/mp4",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".xml": "application/xml; charset=utf-8"
};

function resolveRequestPath(requestUrl) {
  const pathname = decodeURIComponent(new URL(requestUrl, "http://127.0.0.1").pathname);
  const relativePath = pathname.endsWith("/") ? `${pathname}index.html` : pathname;
  const candidate = resolve(root, `.${relativePath}`);
  if (candidate !== root && !candidate.startsWith(`${root}${sep}`)) {
    return "";
  }
  return candidate;
}

async function sendFile(request, response, filePath, statusCode = 200) {
  const fileStat = await stat(filePath);
  const contentType = mimeTypes[extname(filePath).toLowerCase()] || "application/octet-stream";
  const range = request.headers.range;

  if (range && contentType === "video/mp4") {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (match) {
      const start = match[1] ? Number(match[1]) : 0;
      const end = match[2] ? Math.min(Number(match[2]), fileStat.size - 1) : fileStat.size - 1;
      if (start <= end && start < fileStat.size) {
        response.writeHead(206, {
          "Accept-Ranges": "bytes",
          "Content-Length": end - start + 1,
          "Content-Range": `bytes ${start}-${end}/${fileStat.size}`,
          "Content-Type": contentType
        });
        if (request.method === "HEAD") {
          response.end();
        } else {
          createReadStream(filePath, { start, end }).pipe(response);
        }
        return;
      }
    }
  }

  response.writeHead(statusCode, {
    "Content-Length": fileStat.size,
    "Content-Type": contentType
  });
  if (request.method === "HEAD") {
    response.end();
  } else {
    createReadStream(filePath).pipe(response);
  }
}

const server = createServer(async (request, response) => {
  const requestPath = resolveRequestPath(request.url || "/");
  if (!requestPath) {
    response.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Invalid path");
    return;
  }

  try {
    const requestStat = await stat(requestPath);
    const filePath = requestStat.isDirectory() ? resolve(requestPath, "index.html") : requestPath;
    await sendFile(request, response, filePath);
  } catch (error) {
    try {
      await sendFile(request, response, resolve(root, "404.html"), 404);
    } catch (notFoundError) {
      response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      response.end("Not found");
    }
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`HBnets test server listening on http://127.0.0.1:${port}`);
});

function closeServer() {
  server.close(() => process.exit(0));
}

process.on("SIGINT", closeServer);
process.on("SIGTERM", closeServer);
