import { createReadStream, existsSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const showRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../原创舞蹈诗《盘瓠的传说》21年10",
);
const PREFIX = "/shows/panhu";

const MIME = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
};

/**
 * 演示专场的海报、剧照和成片留在导入的文件夹里，不复制进 public。
 * 成片约 770MB，按 Range 分段读。
 */
export function panhuMediaPlugin() {
  return {
    name: "panhu-media",
    configureServer(server) {
      server.middlewares.use(handle);
    },
    configurePreviewServer(server) {
      server.middlewares.use(handle);
    },
  };
}

function handle(req, res, next) {
  const raw = (req.url ?? "").split("?")[0];
  let pathname = raw;
  try {
    pathname = decodeURIComponent(raw);
  } catch {
    next();
    return;
  }
  if (!pathname.startsWith(`${PREFIX}/`)) {
    next();
    return;
  }

  const rel = pathname.slice(PREFIX.length + 1);
  if (!rel || rel.includes("\0")) {
    next();
    return;
  }

  const file = path.resolve(showRoot, rel);
  const rootPrefix = showRoot.endsWith(path.sep) ? showRoot : showRoot + path.sep;
  if (file !== showRoot && !file.startsWith(rootPrefix)) {
    res.statusCode = 403;
    res.end();
    return;
  }
  if (!existsSync(file)) {
    next();
    return;
  }
  const stat = statSync(file);
  if (!stat.isFile()) {
    next();
    return;
  }

  const type = MIME[path.extname(file).toLowerCase()] ?? "application/octet-stream";
  res.setHeader("Accept-Ranges", "bytes");
  res.setHeader("Content-Type", type);
  res.setHeader("Cache-Control", "public, max-age=3600");

  const range = req.headers.range;
  if (range && type.startsWith("video/")) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (!match) {
      res.statusCode = 416;
      res.end();
      return;
    }
    const start = match[1] ? Number(match[1]) : 0;
    const end = match[2] ? Number(match[2]) : stat.size - 1;
    if (!Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= stat.size) {
      res.statusCode = 416;
      res.setHeader("Content-Range", `bytes */${stat.size}`);
      res.end();
      return;
    }
    res.statusCode = 206;
    res.setHeader("Content-Range", `bytes ${start}-${end}/${stat.size}`);
    res.setHeader("Content-Length", String(end - start + 1));
    createReadStream(file, { start, end }).pipe(res);
    return;
  }

  res.statusCode = 200;
  res.setHeader("Content-Length", String(stat.size));
  createReadStream(file).pipe(res);
}
