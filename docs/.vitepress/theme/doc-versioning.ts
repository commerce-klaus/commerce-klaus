import type { DefaultTheme } from "vitepress"

export const currentDocsVersionId = "current"

export interface DocsVersion {
  id: string
  label: string
  shortLabel: string
  base: string
  pages: string[]
}

export interface VersionedTheme extends DefaultTheme.Config {
  docVersioning: {
    currentId: string
    versions: DocsVersion[]
  }
}

function routeForPage(page: string): string {
  return page.replace(/\.md$/, "").replace(/(^|\/)index$/, "$1")
}

export function versionHref(version: DocsVersion, page: string, search = "", hash = ""): string {
  if (version.id !== currentDocsVersionId && (page === "blog.md" || page.startsWith("blog/"))) {
    return version.base
  }

  const route = routeForPage(page).replace(/\/$/, "")
  const match = version.pages.find(
    (candidate) => routeForPage(candidate).replace(/\/$/, "") === route,
  )

  return match ? `${version.base}${routeForPage(match)}${search}${hash}` : version.base
}

export function currentBlogHref(
  current: DocsVersion,
  page: string,
  search = "",
  hash = "",
): string {
  const href = versionHref(current, page, search, hash)
  return href === current.base ? `${current.base}blog/` : href
}

export function archivedBlogRedirect(
  href: string,
  archiveBase: string,
  current: DocsVersion,
): string | undefined {
  const url = new URL(href, "https://docs.invalid")
  const blogBase = `${archiveBase}blog`
  if (
    url.pathname !== blogBase &&
    url.pathname !== `${blogBase}.html` &&
    !url.pathname.startsWith(`${blogBase}/`)
  ) {
    return undefined
  }

  const route = url.pathname.slice(archiveBase.length)
  const page = route.endsWith("/") ? `${route}index.md` : `${route.replace(/\.html$/, "")}.md`
  return currentBlogHref(current, page, url.search, url.hash)
}
