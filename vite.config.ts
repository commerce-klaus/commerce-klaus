import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { defineConfig } from "vite-plus"

const rootDirectory = path.dirname(fileURLToPath(import.meta.url))
const sfccOxlintPluginDirectory = path.join(
  rootDirectory,
  "packages/eslint-config-sfcc/dist/oxlint",
)
const hasSfccOxlintPlugins = fs.existsSync(path.join(sfccOxlintPluginDirectory, "sfcc.mjs"))
const sfccOxlint = hasSfccOxlintPlugins
  ? (await import("./packages/eslint-config-sfcc/dist/configs/oxlint.mjs")).default
  : undefined

export default defineConfig({
  staged: {
    "*": "vp check --fix",
  },
  fmt: {
    semi: false,
    overrides: [
      {
        files: ["cartridges/test_rhino_compat/cartridge/**/*.js"],
        options: { trailingComma: "es5" },
      },
    ],
    sortImports: {
      groups: [
        "type-import",
        ["value-builtin", "value-external"],
        "type-internal",
        "value-internal",
        ["type-parent", "type-sibling", "type-index"],
        ["value-parent", "value-sibling", "value-index"],
        "unknown",
      ],
    },
  },
  lint: {
    jsPlugins: hasSfccOxlintPlugins
      ? [
          {
            name: "es-x",
            specifier: path.join(sfccOxlintPluginDirectory, "es-x.mjs"),
          },
          {
            name: "sfcc",
            specifier: path.join(sfccOxlintPluginDirectory, "sfcc.mjs"),
          },
          {
            name: "sitegenesis",
            specifier: path.join(sfccOxlintPluginDirectory, "sitegenesis.mjs"),
          },
        ]
      : [],
    options: { typeAware: true, typeCheck: true },
    overrides: [
      {
        files: ["cartridges/test_rhino_compat/cartridge/scripts/tests/**"],
        rules: { "no-var": "error" },
      },
      {
        files: ["cartridges/test_rhino_compat/cartridge/scripts/tests/asyncAwaitSyntax.js"],
        rules: { "unicorn/no-unnecessary-await": "off", "typescript/await-thenable": "off" },
      },
      {
        files: ["cartridges/test_rhino_compat/cartridge/scripts/tests/nullishCoalescing.js"],
        rules: { "no-constant-binary-expression": "off" },
      },
      {
        files: ["cartridges/test_rhino_compat/cartridge/scripts/tests/builtins.js"],
        rules: { "typescript/require-array-sort-compare": "off" },
      },
      ...(hasSfccOxlintPlugins
        ? [
            {
              files: ["examples/oxlint-eslint-sfcc/cartridges/**"],
              rules: sfccOxlint!.lint.overrides[0]!.rules,
            },
            {
              files: [
                "cartridges/test_rhino_compat/cartridge/controllers/**",
                "cartridges/test_rhino_compat/cartridge/scripts/registry.js",
              ],
              rules: sfccOxlint!.lint.overrides[0]!.rules,
            },
            {
              files: ["cartridges/test_rhino_compat/cartridge/scripts/tests/**"],
              rules: {
                "sfcc/prefer-const": "error" as const,
                "es-x/no-trailing-function-commas": "error" as const,
              },
            },
          ]
        : []),
    ],
  },
  run: {
    cache: true,
    tasks: {
      "docs:build": {
        command: "node --experimental-strip-types docs/.vitepress/build-versioned-docs.ts",
        dependsOn: ["docs:generate"],
      },
      "docs:generate": {
        command: "node --experimental-strip-types docs/.vitepress/generate-project-graph.ts",
        cache: {
          input: [
            "docs/.vitepress/generate-project-graph.ts",
            "examples/eslint-typescript-sfcc/cartridges/**",
            "packages/b2c-plugin/src/output.ts",
            "packages/sfcc-module-resolver/src/**",
          ],
          output: ["docs/_partials/project-graph.generated.md"],
        },
      },
    },
  },
})
