import { execFileSync } from "node:child_process"
import { readdirSync } from "node:fs"
import path from "node:path"

export function currentDocPages(docsDir: string): string[] {
  const visit = (directory: string): string[] =>
    readdirSync(path.join(docsDir, directory), { withFileTypes: true }).flatMap((entry) => {
      if (entry.name.startsWith(".")) return []
      const relativePath = path.posix.join(directory, entry.name)
      if (entry.isDirectory()) return visit(relativePath)
      return entry.isFile() && entry.name.endsWith(".md") ? [relativePath] : []
    })

  return visit("").sort()
}

export function archivedDocPages(repositoryDir: string, ref: string): string[] {
  const files = execFileSync("git", ["ls-tree", "-r", "-z", "--name-only", ref, "--", "docs"], {
    cwd: repositoryDir,
    encoding: "utf8",
  }).split("\0")
  const pages = files
    .filter((file) => file.startsWith("docs/") && file.endsWith(".md"))
    .map((file) => file.slice("docs/".length))
    .filter((file) => file.split("/").every((part) => !part.startsWith(".")))

  if (files.includes("docs/.vitepress/generate-project-graph.ts")) {
    pages.push("_partials/project-graph.generated.md")
  }

  return [...new Set(pages)].sort()
}
