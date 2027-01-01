import { expect, test } from "vite-plus/test"

import {
  archivedBlogRedirect,
  currentDocsVersionId,
  versionHref,
  type DocsVersion,
} from "./doc-versioning"

const version: DocsVersion = {
  id: "legacy",
  label: "Legacy",
  shortLabel: "Legacy",
  base: "/commerce-klaus/versions/legacy/",
  pages: [
    "index.md",
    "blog/index.md",
    "blog/example.md",
    "guide/getting-started.md",
    "packages/typescript-sfcc/index.md",
  ],
}

test("keeps the matching page, query, and anchor across index and flat routes", () => {
  expect(versionHref(version, "packages/typescript-sfcc.md", "?tab=cli", "#setup")).toBe(
    "/commerce-klaus/versions/legacy/packages/typescript-sfcc/?tab=cli#setup",
  )
  expect(versionHref(version, "guide/getting-started/index.md")).toBe(
    "/commerce-klaus/versions/legacy/guide/getting-started",
  )
})

test("falls back to the version home without a stale query or anchor", () => {
  expect(versionHref(version, "guide/new-page.md", "?tab=cli", "#setup")).toBe(
    "/commerce-klaus/versions/legacy/",
  )
  expect(versionHref(version, "index.md")).toBe("/commerce-klaus/versions/legacy/")
})

test("opens the archive home from the blog but keeps blog pages when returning to current", () => {
  expect(versionHref(version, "blog/index.md", "?tag=testing", "#posts")).toBe(version.base)
  expect(versionHref(version, "blog/example.md")).toBe(version.base)
  expect(
    versionHref(
      { ...version, id: currentDocsVersionId, base: "/commerce-klaus/" },
      "blog/example.md",
      "",
      "#details",
    ),
  ).toBe("/commerce-klaus/blog/example#details")
})

test("redirects archived blog routes to matching current posts or the current blog", () => {
  const current = { ...version, id: currentDocsVersionId, base: "/commerce-klaus/" }
  expect(archivedBlogRedirect(`${version.base}blog/`, version.base, current)).toBe(
    "/commerce-klaus/blog/",
  )
  expect(
    archivedBlogRedirect(`${version.base}blog/example.html?tab=one#details`, version.base, current),
  ).toBe("/commerce-klaus/blog/example?tab=one#details")
  expect(
    archivedBlogRedirect(`${version.base}blog/removed?tab=one#details`, version.base, current),
  ).toBe("/commerce-klaus/blog/")
  expect(archivedBlogRedirect(`${version.base}blogging`, version.base, current)).toBeUndefined()
  expect(archivedBlogRedirect(`${version.base}guide/`, version.base, current)).toBeUndefined()
})
