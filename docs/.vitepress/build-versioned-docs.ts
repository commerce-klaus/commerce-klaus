import { execFileSync } from "node:child_process"
import { cp, mkdir, mkdtemp, realpath, rm, symlink, writeFile } from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

import { archivedDocPages, currentDocPages } from "./doc-version-routes.ts"
import { archivedDocsVersions, currentDocsVersion } from "./doc-versions.ts"
import { currentBlogHref, currentDocsVersionId, versionHref } from "./theme/doc-versioning.ts"

const rootDir = fileURLToPath(new URL("../..", import.meta.url))
const siteBase = "/commerce-klaus/"
const distDir = path.join(rootDir, "docs/.vitepress/dist")
const vitepressCli = path.join(rootDir, "node_modules/vitepress/bin/vitepress.js")
const current = {
  id: currentDocsVersionId,
  ...currentDocsVersion,
  base: siteBase,
  pages: currentDocPages(path.join(rootDir, "docs")),
}

const build = (docsDir: string, outDir: string, environment: NodeJS.ProcessEnv) => {
  execFileSync(process.execPath, [vitepressCli, "build", docsDir, "--outDir", outDir], {
    cwd: rootDir,
    env: environment,
    stdio: "inherit",
  })
}

if (process.argv[2] !== "--archives-only") {
  build(path.join(rootDir, "docs"), distDir, {
    ...process.env,
    COMMERCE_KLAUS_DOCS_VERSION_ID: "",
    COMMERCE_KLAUS_DOCS_SOURCE_DIR: path.join(rootDir, "docs"),
    COMMERCE_KLAUS_DOCS_PROJECT_DIR: rootDir,
    COMMERCE_KLAUS_DOCS_BASE: siteBase,
  })
}

for (const version of archivedDocsVersions) {
  const temporaryDir = await realpath(await mkdtemp(path.join(os.tmpdir(), "commerce-klaus-docs-")))

  try {
    const archivePath = path.join(temporaryDir, "docs.tar")
    const versionDocsDir = path.join(temporaryDir, "docs")
    const versionDistDir = path.join(temporaryDir, "version-dist")
    const versionVitepressDir = path.join(versionDocsDir, ".vitepress")
    const versionBase = `${siteBase}versions/${version.id}/`
    const versionOutputDir = path.join(distDir, "versions", version.id)

    execFileSync("git", ["archive", "--format=tar", "--output", archivePath, version.ref], {
      cwd: rootDir,
      stdio: "inherit",
    })
    execFileSync("tar", ["-xf", archivePath, "-C", temporaryDir], {
      cwd: rootDir,
      stdio: "inherit",
    })
    await symlink(
      path.join(rootDir, "node_modules"),
      path.join(temporaryDir, "node_modules"),
      process.platform === "win32" ? "junction" : "dir",
    )
    for (const packageName of ["b2c-plugin", "sfcc-module-resolver"]) {
      await symlink(
        path.join(rootDir, "packages", packageName, "node_modules"),
        path.join(temporaryDir, "packages", packageName, "node_modules"),
        process.platform === "win32" ? "junction" : "dir",
      )
    }
    const graphGenerator = await import(
      pathToFileURL(path.join(versionDocsDir, ".vitepress/generate-project-graph.ts")).href
    )
    graphGenerator.generateProjectGraphDocumentation()
    await cp(
      path.join(rootDir, "docs/.vitepress/config.ts"),
      path.join(versionVitepressDir, "config.ts"),
    )
    await cp(
      path.join(rootDir, "docs/.vitepress/doc-versions.ts"),
      path.join(versionVitepressDir, "doc-versions.ts"),
    )
    await cp(
      path.join(rootDir, "docs/.vitepress/doc-version-routes.ts"),
      path.join(versionVitepressDir, "doc-version-routes.ts"),
    )
    await cp(
      path.join(rootDir, "docs/.vitepress/archived-docs-dev-plugin.ts"),
      path.join(versionVitepressDir, "archived-docs-dev-plugin.ts"),
    )
    await rm(path.join(versionVitepressDir, "theme"), { recursive: true, force: true })
    await cp(path.join(rootDir, "docs/.vitepress/theme"), path.join(versionVitepressDir, "theme"), {
      recursive: true,
    })

    build(versionDocsDir, versionDistDir, {
      ...process.env,
      COMMERCE_KLAUS_DOCS_VERSION_ID: version.id,
      COMMERCE_KLAUS_DOCS_SOURCE_DIR: versionDocsDir,
      COMMERCE_KLAUS_DOCS_PROJECT_DIR: rootDir,
      COMMERCE_KLAUS_DOCS_BASE: versionBase,
    })

    for (const page of archivedDocPages(rootDir, version.ref).filter((file) =>
      file.startsWith("blog/"),
    )) {
      const destination = currentBlogHref(current, page)
      const escapedDestination = destination.replaceAll("&", "&amp;").replaceAll('"', "&quot;")
      const scriptDestination = JSON.stringify(destination).replaceAll("<", "\\u003c")
      const suffix =
        versionHref(current, page) === current.base ? "" : " + location.search + location.hash"
      const redirectPath = path.join(versionDistDir, page.replace(/\.md$/, ".html"))
      await mkdir(path.dirname(redirectPath), { recursive: true })
      await writeFile(
        redirectPath,
        `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=${escapedDestination}"><title>Blog moved</title><script>location.replace(${scriptDestination}${suffix})</script></head><body><a href="${escapedDestination}">Continue to the current blog</a></body></html>`,
      )
    }

    await mkdir(path.dirname(versionOutputDir), { recursive: true })
    await rm(versionOutputDir, { recursive: true, force: true })
    await cp(versionDistDir, versionOutputDir, { recursive: true })
  } finally {
    await rm(temporaryDir, { recursive: true, force: true })
  }
}
