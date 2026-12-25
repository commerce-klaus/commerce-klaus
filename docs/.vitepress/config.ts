import path from "node:path"
import { env } from "node:process"
import { fileURLToPath } from "node:url"
import { defineConfig } from "vitepress"
import { defineBlogConfig } from "vitepress-plugin-blog/config"
import llmstxt from "vitepress-plugin-llms"

import { createArchivedDocsDevPlugin } from "./archived-docs-dev-plugin"
import { archivedDocPages, currentDocPages } from "./doc-version-routes"
import { archivedDocsVersions, currentDocsVersion } from "./doc-versions"
import { currentDocsVersionId, type VersionedTheme } from "./theme/doc-versioning"

const repository = "https://github.com/commerce-klaus/commerce-klaus"
const siteUrl = "https://commerce-klaus.github.io"
const siteBase = "/commerce-klaus/"
const selectedArchive = archivedDocsVersions.find(
  (version) => version.id === env.COMMERCE_KLAUS_DOCS_VERSION_ID,
)
if (env.COMMERCE_KLAUS_DOCS_VERSION_ID && !selectedArchive) {
  throw new Error(`Unknown documentation version: ${env.COMMERCE_KLAUS_DOCS_VERSION_ID}`)
}
const base = env.COMMERCE_KLAUS_DOCS_BASE ?? siteBase
const projectDir = env.COMMERCE_KLAUS_DOCS_PROJECT_DIR
  ? path.resolve(env.COMMERCE_KLAUS_DOCS_PROJECT_DIR)
  : fileURLToPath(new URL("../..", import.meta.url))
const docsSourceDir = env.COMMERCE_KLAUS_DOCS_SOURCE_DIR
  ? path.resolve(env.COMMERCE_KLAUS_DOCS_SOURCE_DIR)
  : fileURLToPath(new URL("..", import.meta.url))
const socialImage = `${siteUrl}${siteBase}brand/commerce-klaus-social.png`
const blog = defineBlogConfig({
  docsDir: docsSourceDir,
  postsDir: "blog",
  sidebar: {
    recentPostsCount: 5,
    allPostsLabel: "All posts",
    recentPostsLabel: "Recent posts",
  },
})
const llmsPlugins = llmstxt() as unknown as (typeof blog.plugin)[]
const noWrap = (text: string) =>
  text
    .replaceAll("Salesforce Commerce Cloud", "Salesforce\u00a0Commerce\u00a0Cloud")
    .replaceAll("Commerce Klaus", "Commerce\u00a0Klaus")

export default defineConfig<VersionedTheme>({
  lang: "en-US",
  title: noWrap("Commerce Klaus"),
  titleTemplate: noWrap(":title | Commerce Klaus"),
  description: noWrap("Pragmatic developer tooling for Salesforce Commerce Cloud."),
  base,
  cleanUrls: true,
  srcExclude: selectedArchive ? ["blog/**"] : undefined,
  // Keep the published historical snapshot intact; its pre-existing links fail VitePress 2 checks.
  ignoreDeadLinks: selectedArchive ? true : undefined,
  transformPageData(pageData) {
    if (
      selectedArchive &&
      (pageData.relativePath.startsWith("../") || path.isAbsolute(pageData.relativePath))
    ) {
      throw new Error(`Invalid archived documentation path: ${pageData.relativePath}`)
    }
  },
  vite: {
    plugins: [
      blog.plugin,
      ...(env.COMMERCE_KLAUS_DOCS_ARCHIVE_DIR
        ? [
            createArchivedDocsDevPlugin(
              path.resolve(env.COMMERCE_KLAUS_DOCS_ARCHIVE_DIR),
              siteBase,
              archivedDocsVersions.map((version) => version.id),
            ),
          ]
        : []),
      ...(selectedArchive ? [] : llmsPlugins),
    ],
  },
  lastUpdated: true,
  sitemap: {
    hostname: `${siteUrl}${base}`,
    transformItems: (items) => items.filter((item) => !item.url.includes("npm-statistics")),
  },
  head: [
    ["link", { rel: "icon", type: "image/png", sizes: "64x64", href: `${base}favicon.png` }],
    ["meta", { name: "theme-color", content: "#146b4a" }],
    ["meta", { property: "og:type", content: "website" }],
    ["meta", { property: "og:site_name", content: noWrap("Commerce Klaus") }],
    ["meta", { property: "og:image", content: socialImage }],
    ["meta", { property: "og:image:width", content: "1200" }],
    ["meta", { property: "og:image:height", content: "630" }],
    [
      "meta",
      { property: "og:image:alt", content: noWrap("Commerce Klaus — Tame the SFCC Rhino.") },
    ],
    ["meta", { name: "twitter:card", content: "summary_large_image" }],
    ["meta", { name: "twitter:image", content: socialImage }],
    [
      "meta",
      { name: "twitter:image:alt", content: noWrap("Commerce Klaus — Tame the SFCC Rhino.") },
    ],
  ],
  markdown: {
    config(markdown) {
      const renderFence = markdown.renderer.rules.fence
      if (renderFence) {
        markdown.renderer.rules.fence = (tokens, index, options, environment, renderer) => {
          const title = tokens[index].info.match(/\[(.*)\]/)?.[1]
          let codeGroupDepth = 0

          for (let tokenIndex = 0; tokenIndex < index; tokenIndex += 1) {
            if (tokens[tokenIndex].type === "container_code-group_open") codeGroupDepth += 1
            if (tokens[tokenIndex].type === "container_code-group_close") codeGroupDepth -= 1
          }

          const code = renderFence(tokens, index, options, environment, renderer)
          if (!title || codeGroupDepth > 0) return code

          return `<div class="vp-code-block-with-title"><div class="vp-code-block-title">${markdown.utils.escapeHtml(title)}</div>${code}</div>`
        }
      }

      markdown.core.ruler.after("inline", "non-breaking-brand-names", (state) => {
        for (const token of state.tokens) {
          for (const child of token.children ?? []) {
            if (child.type === "text") child.content = noWrap(child.content)
          }
        }
      })
    },
  },
  themeConfig: {
    logo: "https://avatars.githubusercontent.com/u/294446121?s=96&v=4",
    siteTitle: noWrap("Commerce Klaus"),
    docVersioning: {
      currentId: selectedArchive?.id ?? currentDocsVersionId,
      versions: [
        {
          id: currentDocsVersionId,
          ...currentDocsVersion,
          base: siteBase,
          pages: currentDocPages(path.join(projectDir, "docs")),
        },
        ...archivedDocsVersions.map((version) => ({
          id: version.id,
          label: version.label,
          shortLabel: version.shortLabel,
          base: `${siteBase}versions/${version.id}/`,
          pages: archivedDocPages(projectDir, version.ref),
        })),
      ],
    },
    nav: [
      { text: "Guide", link: "/guide/getting-started" },
      { text: "Packages", link: "/packages/" },
      { text: "About", link: "/about/philosophy" },
      {
        text: "Blog",
        link: selectedArchive ? "/../../blog/" : "/blog/",
        target: selectedArchive ? "_self" : undefined,
      },
      { component: "VersionSwitcher" },
    ],
    sidebar: {
      "/guide/": [
        {
          text: "Guide",
          items: [
            { text: "Getting started", link: "/guide/getting-started" },
            { text: "Choosing a package", link: "/guide/choosing-a-package" },
          ],
        },
        {
          text: "Commerce Klaus",
          items: [
            { text: "Project configuration", link: "/guide/project-configuration" },
            { text: "Cartridge architectures", link: "/guide/cartridge-architectures" },
          ],
        },
        {
          text: "SFCC platform",
          items: [
            { text: "SFCC script runtime", link: "/guide/sfcc-script-runtime" },
            {
              text: "Cartridges and cartridge paths",
              link: "/guide/cartridges-and-cartridge-paths",
            },
            { text: "SFCC module resolution", link: "/guide/sfcc-module-resolution" },
          ],
        },
      ],
      "/packages/": [
        {
          text: "Packages",
          items: [
            { text: "Overview", link: "/packages/" },
            { text: "B2C CLI plugin", link: "/packages/b2c-plugin/" },
            { text: "ESLint config", link: "/packages/eslint-config-sfcc/" },
            { text: "TypeScript tooling", link: "/packages/typescript-sfcc/" },
            { text: "Vitest integration", link: "/packages/vitest-sfcc/" },
            { text: "Special-purpose runner", link: "/packages/sfcc-runner/" },
          ],
        },
        {
          text: "Integration adapters",
          collapsed: true,
          items: [
            { text: "Vite plugin", link: "/packages/vite-plugin-sfcc-modules/" },
            { text: "Babel plugin", link: "/packages/babel-plugin-sfcc-modules/" },
          ],
        },
        {
          text: "Shared foundations",
          collapsed: true,
          items: [
            { text: "Project configuration", link: "/packages/config/" },
            { text: "Test runtime", link: "/packages/sfcc-test-runtime/" },
            { text: "Module resolver", link: "/packages/sfcc-module-resolver/" },
          ],
        },
        {
          text: "ESLint rules",
          collapsed: true,
          items: [
            {
              text: "SFCC",
              collapsed: true,
              items: [
                {
                  text: "no-custom-api-additional-properties",
                  link: "/packages/eslint-config-sfcc/rules/sfcc/no-custom-api-additional-properties",
                },
                {
                  text: "no-custom-api-response-methods",
                  link: "/packages/eslint-config-sfcc/rules/sfcc/no-custom-api-response-methods",
                },
                {
                  text: "no-ds-files",
                  link: "/packages/eslint-config-sfcc/rules/sfcc/no-ds-files",
                },
                {
                  text: "no-e4x-syntax",
                  link: "/packages/eslint-config-sfcc/rules/sfcc/no-e4x-syntax",
                },
                {
                  text: "no-ambiguous-empty",
                  link: "/packages/eslint-config-sfcc/rules/sfcc/no-ambiguous-empty",
                },
                {
                  text: "no-empty-global",
                  link: "/packages/eslint-config-sfcc/rules/sfcc/no-empty-global",
                },
                {
                  text: "no-isml-rendering",
                  link: "/packages/eslint-config-sfcc/rules/sfcc/no-isml-rendering",
                },
                {
                  text: "no-platform-globals",
                  link: "/packages/eslint-config-sfcc/rules/sfcc/no-platform-globals",
                },
                {
                  text: "no-proprietary-module-syntax",
                  link: "/packages/eslint-config-sfcc/rules/sfcc/no-proprietary-module-syntax",
                },
                {
                  text: "no-rhino-extensions",
                  link: "/packages/eslint-config-sfcc/rules/sfcc/no-rhino-extensions",
                },
                {
                  text: "no-rhino-import-globals",
                  link: "/packages/eslint-config-sfcc/rules/sfcc/no-rhino-import-globals",
                },
                {
                  text: "no-string-equals",
                  link: "/packages/eslint-config-sfcc/rules/sfcc/no-string-equals",
                },
                {
                  text: "no-string-raw",
                  link: "/packages/eslint-config-sfcc/rules/sfcc/no-string-raw",
                },
                {
                  text: "no-storefront-isml-rendering",
                  link: "/packages/eslint-config-sfcc/rules/sfcc/no-storefront-isml-rendering",
                },
                {
                  text: "no-template-rendering",
                  link: "/packages/eslint-config-sfcc/rules/sfcc/no-template-rendering",
                },
                {
                  text: "no-type-annotations",
                  link: "/packages/eslint-config-sfcc/rules/sfcc/no-type-annotations",
                },
                {
                  text: "no-unsupported-destructuring",
                  link: "/packages/eslint-config-sfcc/rules/sfcc/no-unsupported-destructuring",
                },
                {
                  text: "no-unavailable-globals",
                  link: "/packages/eslint-config-sfcc/rules/sfcc/no-unavailable-globals",
                },
                {
                  text: "no-unicode-codepoint-escapes",
                  link: "/packages/eslint-config-sfcc/rules/sfcc/no-unicode-codepoint-escapes",
                },
                {
                  text: "prefer-native-collections",
                  link: "/packages/eslint-config-sfcc/rules/sfcc/prefer-native-collections",
                },
                {
                  text: "prefer-tilde-require-path",
                  link: "/packages/eslint-config-sfcc/rules/sfcc/prefer-tilde-require-path",
                },
                {
                  text: "prefer-const",
                  link: "/packages/eslint-config-sfcc/rules/sfcc/prefer-const",
                },
                {
                  text: "prefer-explicit-empty-check",
                  link: "/packages/eslint-config-sfcc/rules/sfcc/prefer-explicit-empty-check",
                },
                {
                  text: "prefer-generated-custom-api-types",
                  link: "/packages/eslint-config-sfcc/rules/sfcc/prefer-generated-custom-api-types",
                },
                {
                  text: "prefer-generated-hook-types",
                  link: "/packages/eslint-config-sfcc/rules/sfcc/prefer-generated-hook-types",
                },
                {
                  text: "prefer-generated-job-step-types",
                  link: "/packages/eslint-config-sfcc/rules/sfcc/prefer-generated-job-step-types",
                },
                {
                  text: "require-file-extension",
                  link: "/packages/eslint-config-sfcc/rules/sfcc/require-file-extension",
                },
                {
                  text: "rhino-const-compat",
                  link: "/packages/eslint-config-sfcc/rules/sfcc/rhino-const-compat",
                },
                {
                  text: "rhino-const-conflict",
                  link: "/packages/eslint-config-sfcc/rules/sfcc/rhino-const-conflict",
                },
                {
                  text: "valid-custom-api-dir-name",
                  link: "/packages/eslint-config-sfcc/rules/sfcc/valid-custom-api-dir-name",
                },
                {
                  text: "valid-custom-api-export",
                  link: "/packages/eslint-config-sfcc/rules/sfcc/valid-custom-api-export",
                },
                {
                  text: "valid-hook-export",
                  link: "/packages/eslint-config-sfcc/rules/sfcc/valid-hook-export",
                },
                {
                  text: "valid-job-step-export",
                  link: "/packages/eslint-config-sfcc/rules/sfcc/valid-job-step-export",
                },
                {
                  text: "valid-require-path",
                  link: "/packages/eslint-config-sfcc/rules/sfcc/valid-require-path",
                },
                {
                  text: "valid-step-type-definition",
                  link: "/packages/eslint-config-sfcc/rules/sfcc/valid-step-type-definition",
                },
              ],
            },
            {
              text: "SFCC tests",
              collapsed: true,
              items: [
                {
                  text: "no-cartridge-require",
                  link: "/packages/eslint-config-sfcc/rules/sfcc-test/no-cartridge-require",
                },
                {
                  text: "no-concurrent-runtime",
                  link: "/packages/eslint-config-sfcc/rules/sfcc-test/no-concurrent-runtime",
                },
                {
                  text: "no-hoisted-runtime-mock",
                  link: "/packages/eslint-config-sfcc/rules/sfcc-test/no-hoisted-runtime-mock",
                },
                {
                  text: "no-proxyquire",
                  link: "/packages/eslint-config-sfcc/rules/sfcc-test/no-proxyquire",
                },
                {
                  text: "no-static-cartridge-import",
                  link: "/packages/eslint-config-sfcc/rules/sfcc-test/no-static-cartridge-import",
                },
                {
                  text: "no-stale-runtime-reference",
                  link: "/packages/eslint-config-sfcc/rules/sfcc-test/no-stale-runtime-reference",
                },
                {
                  text: "no-tilde-import-outside-cartridge",
                  link: "/packages/eslint-config-sfcc/rules/sfcc-test/no-tilde-import-outside-cartridge",
                },
                {
                  text: "prefer-runtime-globals",
                  link: "/packages/eslint-config-sfcc/rules/sfcc-test/prefer-runtime-globals",
                },
                {
                  text: "require-file-extension",
                  link: "/packages/eslint-config-sfcc/rules/sfcc-test/require-file-extension",
                },
                {
                  text: "require-runtime-cleanup",
                  link: "/packages/eslint-config-sfcc/rules/sfcc-test/require-runtime-cleanup",
                },
                {
                  text: "valid-mock-resolved-path",
                  link: "/packages/eslint-config-sfcc/rules/sfcc-test/valid-mock-resolved-path",
                },
              ],
            },
            {
              text: "SiteGenesis",
              collapsed: true,
              items: [
                {
                  text: "no-global-require",
                  link: "/packages/eslint-config-sfcc/rules/sitegenesis/no-global-require",
                },
              ],
            },
          ],
        },
      ],
      "/about/": [
        {
          text: "About",
          items: [{ text: "Philosophy", link: "/about/philosophy" }],
        },
      ],
      "/blog/": blog.sidebar,
    },
    socialLinks: [{ icon: "github", link: repository }],
    search: { provider: "local" },
    editLink: selectedArchive
      ? undefined
      : {
          pattern: ({ filePath }) => {
            const editBase = "https://github.com/commerce-klaus/commerce-klaus/edit/main"
            const rulePrefix = "packages/eslint-config-sfcc/rules/"
            if (filePath.startsWith(rulePrefix)) {
              const rulePath = filePath.slice(rulePrefix.length)
              return `${editBase}/docs/packages/eslint-config-sfcc/rules/${rulePath}`
            }

            return `${editBase}/docs/${filePath}`
          },
          text: "Edit this page on GitHub",
        },
    lastUpdated: { text: "Last updated" },
    docFooter: { prev: "Previous", next: "Next" },
    footer: {
      message: "Released under the MIT License.",
      copyright: noWrap("Commerce Klaus"),
    },
  },
})
