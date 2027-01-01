import type { Plugin } from "vitepress"

import { createReadStream, existsSync, statSync } from "node:fs"
import path from "node:path"

const contentTypes: Record<string, string> = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".xml": "application/xml; charset=utf-8",
}

export const createArchivedDocsDevPlugin = (
  archiveDir: string,
  siteBase: string,
  archiveIds: readonly string[],
): Plugin => ({
  name: "commerce-klaus-archived-docs-dev",
  configureServer(server) {
    server.middlewares.use((request, response, next) => {
      if (!request.url) return next()

      let route: string
      try {
        route = decodeURIComponent(new URL(request.url, "http://localhost").pathname)
      } catch (error) {
        return next(error)
      }

      const basePath = siteBase.replace(/^\/+/, "")
      if (route.startsWith(`/${basePath}`)) route = route.slice(basePath.length + 1)
      route = route.replace(/^\/+/, "")
      if (!route.startsWith("versions/")) return next()

      const archivePath = route.slice("versions/".length)
      const archiveId = archivePath.split("/")[0]
      if (!archiveId || !archiveIds.includes(archiveId)) return next()

      const candidates =
        archivePath === archiveId
          ? [path.join(archivePath, "index.html")]
          : archivePath.endsWith("/")
            ? [path.join(archivePath, "index.html")]
            : path.extname(archivePath)
              ? [archivePath]
              : [`${archivePath}.html`, path.join(archivePath, "index.html")]

      for (const candidate of candidates) {
        const filePath = path.resolve(archiveDir, candidate)
        const relativePath = path.relative(archiveDir, filePath)
        if (
          relativePath.startsWith("..") ||
          path.isAbsolute(relativePath) ||
          !existsSync(filePath) ||
          !statSync(filePath).isFile()
        ) {
          continue
        }

        const stats = statSync(filePath)
        response.statusCode = 200
        response.setHeader(
          "Content-Type",
          contentTypes[path.extname(filePath)] ?? "application/octet-stream",
        )
        response.setHeader("Cache-Control", "no-cache")
        if (request.method === "HEAD") {
          response.setHeader("Content-Length", stats.size)
          response.end()
        } else {
          response.setHeader("Content-Length", stats.size)
          createReadStream(filePath).on("error", next).pipe(response)
        }
        return
      }

      response.statusCode = 404
      response.end("Archived documentation page not found")
    })
  },
})
