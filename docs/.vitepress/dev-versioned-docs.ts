import { execFileSync, spawn } from "node:child_process"
import path from "node:path"
import { fileURLToPath } from "node:url"

const rootDir = fileURLToPath(new URL("../..", import.meta.url))
const siteBase = "/commerce-klaus/"
const archiveDir = path.join(rootDir, "docs/.vitepress/dist/versions")
const vitepressCli = path.join(rootDir, "node_modules/vitepress/bin/vitepress.js")

execFileSync(
  process.execPath,
  [
    "--experimental-strip-types",
    path.join(rootDir, "docs/.vitepress/build-versioned-docs.ts"),
    "--archives-only",
  ],
  { cwd: rootDir, stdio: "inherit" },
)

const server = spawn(process.execPath, [vitepressCli, "dev", path.join(rootDir, "docs")], {
  cwd: rootDir,
  env: {
    ...process.env,
    COMMERCE_KLAUS_DOCS_VERSION_ID: "",
    COMMERCE_KLAUS_DOCS_SOURCE_DIR: path.join(rootDir, "docs"),
    COMMERCE_KLAUS_DOCS_BASE: siteBase,
    COMMERCE_KLAUS_DOCS_ARCHIVE_DIR: archiveDir,
  },
  stdio: "inherit",
})
const forwardInterrupt = () => server.kill("SIGINT")
const forwardTermination = () => server.kill("SIGTERM")
process.on("SIGINT", forwardInterrupt)
process.on("SIGTERM", forwardTermination)

try {
  process.exitCode = await new Promise<number>((resolve, reject) => {
    server.once("error", reject)
    server.once("exit", (code, signal) => resolve(signal ? 1 : (code ?? 1)))
  })
} finally {
  process.off("SIGINT", forwardInterrupt)
  process.off("SIGTERM", forwardTermination)
}
