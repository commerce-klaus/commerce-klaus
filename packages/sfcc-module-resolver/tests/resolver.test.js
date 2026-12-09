import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { expect, test } from "vite-plus/test"

import {
  SUPER_MODULE_TOKEN,
  createModuleResolver,
  explainCartridgeOrder,
  explainModuleResolution,
  getSiteTemplateCartridgePath,
  inferCartridgeOrder,
  resolveCartridgeRoots,
  transformSuperModuleSource,
} from "../src/resolution.ts"
import { resolveCartridgesBasePath } from "../src/resolution/cartridge-order.ts"

function withTempDir(run) {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "sfcc-module-resolver-test-"))

  try {
    return run(tempDir)
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true })
  }
}

test("inferCartridgeOrder uses configured cartridgePath before other sources", () => {
  withTempDir((tempDir) => {
    const cartridgesDir = path.join(tempDir, "cartridges")
    const appCore = path.join(cartridgesDir, "app_core")
    const appBase = path.join(cartridgesDir, "app_storefront_base")

    fs.mkdirSync(appCore, { recursive: true })
    fs.mkdirSync(appBase, { recursive: true })

    const result = inferCartridgeOrder({
      cartridgesDir,
      cartridgePath: ["app_storefront_base", "app_core", "missing"],
      envCartridgePath: "app_core",
    })

    expect(result).toEqual([appBase, appCore])
  })
})

test("explainCartridgeOrder reports the selected source and missing cartridges", () => {
  withTempDir((tempDir) => {
    const cartridgesDir = path.join(tempDir, "cartridges")
    const appBase = path.join(cartridgesDir, "app_storefront_base")
    fs.mkdirSync(appBase, { recursive: true })

    const result = explainCartridgeOrder({
      cartridgesDir,
      cartridgePath: ["app_storefront_base", "missing"],
      envCartridgePath: "ignored",
    })

    expect(result).toEqual({
      cartridgesDir,
      source: "configured",
      cartridgeRoots: [appBase],
      attempts: [
        {
          source: "configured",
          outcome: "selected",
          origin: "cartridgePath",
          requestedCartridges: ["app_storefront_base", "missing"],
          cartridgeRoots: [appBase],
          missingCartridges: ["missing"],
        },
      ],
    })
  })
})

test("explainCartridgeOrder records invalid solution configuration before fallback", () => {
  withTempDir((tempDir) => {
    const cartridgesDir = path.join(tempDir, "cartridges")
    const appBase = path.join(cartridgesDir, "app_storefront_base")
    const solutionConfigPath = path.join(cartridgesDir, "jsconfig.json")
    fs.mkdirSync(appBase, { recursive: true })
    fs.writeFileSync(solutionConfigPath, "{")

    const result = explainCartridgeOrder({ cartridgesDir })

    expect(result.source).toBe("filesystem")
    expect(result.cartridgeRoots).toEqual([appBase])
    expect(result.attempts).toMatchObject([
      {
        source: "solution-config",
        outcome: "invalid",
        origin: solutionConfigPath,
      },
      {
        source: "filesystem",
        outcome: "selected",
      },
    ])
  })
})

test("inferCartridgeOrder uses Salesforce SFCC_CARTRIDGES before the legacy environment variable", () => {
  withTempDir((tempDir) => {
    const cartridgesDir = path.join(tempDir, "cartridges")
    const appCore = path.join(cartridgesDir, "app_core")
    const appBase = path.join(cartridgesDir, "app_storefront_base")
    const previousCartridges = process.env.SFCC_CARTRIDGES
    const previousCartridgePath = process.env.SFCC_CARTRIDGE_PATH

    fs.mkdirSync(appCore, { recursive: true })
    fs.mkdirSync(appBase, { recursive: true })
    process.env.SFCC_CARTRIDGES = "app_storefront_base,app_core"
    process.env.SFCC_CARTRIDGE_PATH = "app_core:app_storefront_base"

    try {
      expect(inferCartridgeOrder({ cartridgesDir })).toEqual([appBase, appCore])
    } finally {
      if (previousCartridges === undefined) {
        delete process.env.SFCC_CARTRIDGES
      } else {
        process.env.SFCC_CARTRIDGES = previousCartridges
      }

      if (previousCartridgePath === undefined) {
        delete process.env.SFCC_CARTRIDGE_PATH
      } else {
        process.env.SFCC_CARTRIDGE_PATH = previousCartridgePath
      }
    }
  })
})

test("inferCartridgeOrder falls back to site template", () => {
  withTempDir((tempDir) => {
    const cartridgesDir = path.join(tempDir, "cartridges")
    const siteTemplatePath = path.join(tempDir, "site_template")
    const siteXmlPath = path.join(siteTemplatePath, "sites", "RefArch", "site.xml")

    fs.mkdirSync(path.join(cartridgesDir, "app_storefront_base"), { recursive: true })
    fs.mkdirSync(path.join(cartridgesDir, "app_core"), { recursive: true })
    fs.mkdirSync(path.dirname(siteXmlPath), { recursive: true })
    fs.writeFileSync(
      siteXmlPath,
      "<site><custom-cartridges>app_core:missing:app_storefront_base</custom-cartridges></site>",
    )

    const result = inferCartridgeOrder({
      cartridgesDir,
      siteTemplatePath,
      site: "RefArch",
    })

    expect(result.map((entry) => path.basename(entry))).toEqual(["app_core", "app_storefront_base"])
  })
})

test("inferCartridgeOrder uses default site template path when siteTemplatePath is omitted", () => {
  withTempDir((tempDir) => {
    const cartridgesDir = path.join(tempDir, "cartridges")
    const siteXmlPath = path.join(tempDir, "sites", "site_template", "sites", "RefArch", "site.xml")

    fs.mkdirSync(path.join(cartridgesDir, "app_storefront_base"), { recursive: true })
    fs.mkdirSync(path.join(cartridgesDir, "app_core"), { recursive: true })
    fs.mkdirSync(path.dirname(siteXmlPath), { recursive: true })
    fs.writeFileSync(
      siteXmlPath,
      "<site><custom-cartridges>app_core:app_storefront_base</custom-cartridges></site>",
    )

    const result = inferCartridgeOrder({
      cartridgesDir,
      site: "RefArch",
    })

    expect(result.map((entry) => path.basename(entry))).toEqual(["app_core", "app_storefront_base"])
  })
})

test("getSiteTemplateCartridgePath parses nested custom-cartridges", () => {
  withTempDir((tempDir) => {
    const siteTemplatePath = path.join(tempDir, "site_template")
    const siteXmlPath = path.join(siteTemplatePath, "sites", "RefArch", "site.xml")

    fs.mkdirSync(path.dirname(siteXmlPath), { recursive: true })
    fs.writeFileSync(
      siteXmlPath,
      "<site><settings><custom-cartridges>app_a:app_b</custom-cartridges></settings></site>",
    )

    const result = getSiteTemplateCartridgePath(siteTemplatePath, "RefArch", tempDir)
    expect(result).toEqual(["app_a", "app_b"])
  })
})

test("resolveCartridgesBasePath falls back to containing file when cwd path does not exist", () => {
  withTempDir((tempDir) => {
    const containingFile = path.join(
      tempDir,
      "workspace",
      "cartridges",
      "app_core",
      "cartridge",
      "controllers",
      "Home.js",
    )
    fs.mkdirSync(path.dirname(containingFile), { recursive: true })
    fs.writeFileSync(containingFile, "module.exports = {}\n")

    const resolved = resolveCartridgesBasePath(
      "cartridges",
      path.join(tempDir, "other-cwd"),
      containingFile,
    )
    expect(resolved).toBe(path.join(tempDir, "workspace", "cartridges"))
  })
})

test("resolveCartridgeRoots resolves explicit cartridge path entries", () => {
  withTempDir((tempDir) => {
    const cartridgesDir = path.join(tempDir, "cartridges")
    const appCore = path.join(cartridgesDir, "app_core")
    const appBase = path.join(cartridgesDir, "app_storefront_base")

    fs.mkdirSync(appCore, { recursive: true })
    fs.mkdirSync(appBase, { recursive: true })

    const result = resolveCartridgeRoots({
      basePath: cartridgesDir,
      cartridgePath: ["app_storefront_base", "app_core"],
    })

    expect(result).toEqual([appBase, appCore])
  })
})

test("resolveCartridgeRoots combines central config with adapter overrides", () => {
  withTempDir((tempDir) => {
    const cartridgesDir = path.join(tempDir, "commerce", "cartridges")
    fs.mkdirSync(path.join(cartridgesDir, "app_base"), { recursive: true })
    fs.mkdirSync(path.join(cartridgesDir, "app_test"), { recursive: true })
    fs.writeFileSync(
      path.join(tempDir, "commerce-klaus.config.js"),
      'export default { cartridgesDir: "commerce/cartridges", cartridgePath: ["app_base"] }\n',
    )

    const result = resolveCartridgeRoots({
      cwd: tempDir,
      cartridgePath: ["app_test", "app_base"],
    })

    expect(result.map((entry) => path.basename(entry))).toEqual(["app_test", "app_base"])
  })
})

test("createModuleResolver resolves ~/, */ and cartridge aliases", () => {
  withTempDir((tempDir) => {
    const appCore = path.join(tempDir, "app_core")
    const appBrand = path.join(tempDir, "app_brand")
    const sourceFile = path.join(appCore, "cartridge", "controllers", "Home.js")

    fs.mkdirSync(path.dirname(sourceFile), { recursive: true })
    fs.writeFileSync(sourceFile, "module.exports = {}\n")

    const localScript = path.join(appCore, "cartridge", "scripts", "helper.js")
    fs.mkdirSync(path.dirname(localScript), { recursive: true })
    fs.writeFileSync(localScript, "module.exports = {}\n")

    const brandModel = path.join(appBrand, "cartridge", "models", "brand.js")
    fs.mkdirSync(path.dirname(brandModel), { recursive: true })
    fs.writeFileSync(brandModel, "module.exports = {}\n")

    const coreModel = path.join(appCore, "cartridge", "models", "core.js")
    fs.mkdirSync(path.dirname(coreModel), { recursive: true })
    fs.writeFileSync(coreModel, "module.exports = {}\n")

    const resolveSfccModule = createModuleResolver([appCore, appBrand])

    expect(resolveSfccModule("~/cartridge/scripts/helper", sourceFile)).toBe(localScript)
    expect(resolveSfccModule("*/cartridge/models/core", sourceFile)).toBe(coreModel)
    expect(resolveSfccModule("app_brand/cartridge/models/brand", sourceFile)).toBe(brandModel)
  })
})

test("createModuleResolver delegates relative and modules package resolution", () => {
  withTempDir((tempDir) => {
    const appCore = path.join(tempDir, "app_core")
    const modules = path.join(tempDir, "modules")
    const sourceFile = path.join(appCore, "cartridge", "scripts", "helper.js")
    const relativeScript = path.join(appCore, "cartridge", "scripts", "format.js")
    const packageDirectory = path.join(modules, "sample-package")
    const packageMain = path.join(packageDirectory, "lib", "main.js")

    fs.mkdirSync(path.dirname(sourceFile), { recursive: true })
    fs.mkdirSync(path.dirname(relativeScript), { recursive: true })
    fs.mkdirSync(path.dirname(packageMain), { recursive: true })
    fs.writeFileSync(sourceFile, "module.exports = {}\n")
    fs.writeFileSync(relativeScript, "module.exports = {}\n")
    fs.writeFileSync(packageMain, "module.exports = {}\n")
    fs.writeFileSync(
      path.join(packageDirectory, "package.json"),
      JSON.stringify({ main: "./lib/main.js" }),
    )

    const resolveSfccModule = createModuleResolver([appCore, modules])

    expect(resolveSfccModule("./format", sourceFile)).toBe(relativeScript)
    expect(resolveSfccModule("sample-package", sourceFile)).toBe(packageMain)
  })
})

test("explainModuleResolution traces modules package resolution", () => {
  withTempDir((tempDir) => {
    const modules = path.join(tempDir, "modules")
    const sourceFile = path.join(tempDir, "app_core", "cartridge", "scripts", "helper.js")
    const packageDirectory = path.join(modules, "sample-package")
    const packageMain = path.join(packageDirectory, "lib", "main.js")

    fs.mkdirSync(path.dirname(sourceFile), { recursive: true })
    fs.mkdirSync(path.dirname(packageMain), { recursive: true })
    fs.writeFileSync(sourceFile, "module.exports = {}\n")
    fs.writeFileSync(packageMain, "module.exports = {}\n")
    fs.writeFileSync(
      path.join(packageDirectory, "package.json"),
      JSON.stringify({ main: "./lib/main.js" }),
    )

    expect(explainModuleResolution("sample-package", sourceFile, [modules])).toMatchObject({
      kind: "modules",
      resolved: packageMain,
      attempts: [{ cartridge: modules, resolved: packageMain }],
    })
  })
})

test("explainModuleResolution traces wildcard candidates until the first match", () => {
  withTempDir((tempDir) => {
    const appCustom = path.join(tempDir, "app_custom")
    const appBase = path.join(tempDir, "app_base")
    const baseModule = path.join(appBase, "cartridge", "models", "product.js")
    fs.mkdirSync(path.dirname(baseModule), { recursive: true })
    fs.writeFileSync(baseModule, "module.exports = {}\n")

    const trace = explainModuleResolution(
      "*/cartridge/models/product",
      path.join(appCustom, "cartridge", "controllers", "Home.js"),
      [appCustom, appBase],
    )

    expect(trace).toMatchObject({
      kind: "wildcard",
      containingCartridge: appCustom,
      resolved: baseModule,
    })
    expect(trace.attempts).toHaveLength(2)
    expect(trace.attempts[0]).toMatchObject({ cartridge: appCustom })
    expect(trace.attempts[0].candidates).toContain(
      path.join(appCustom, "cartridge", "models", "product.js"),
    )
    expect(trace.attempts[1]).toMatchObject({ cartridge: appBase, resolved: baseModule })
  })
})

test("explainModuleResolution starts super-module lookup after the importing cartridge", () => {
  withTempDir((tempDir) => {
    const appCustom = path.join(tempDir, "app_custom")
    const appCore = path.join(tempDir, "app_core")
    const appBase = path.join(tempDir, "app_base")
    const relativeModule = path.join("cartridge", "controllers", "Page.js")
    const customModule = path.join(appCustom, relativeModule)
    const baseModule = path.join(appBase, relativeModule)
    fs.mkdirSync(path.dirname(customModule), { recursive: true })
    fs.mkdirSync(path.dirname(baseModule), { recursive: true })
    fs.writeFileSync(customModule, "module.exports = module.superModule\n")
    fs.writeFileSync(baseModule, "module.exports = {}\n")

    const trace = explainModuleResolution("module.superModule", customModule, [
      appCustom,
      appCore,
      appBase,
    ])

    expect(trace).toMatchObject({
      kind: "super-module",
      containingCartridge: appCustom,
      resolved: baseModule,
    })
    expect(trace.attempts.map((attempt) => attempt.cartridge)).toEqual([appCore, appBase])
  })
})

test("transformSuperModuleSource injects require and rewrites module.superModule", () => {
  withTempDir((tempDir) => {
    const appCustom = path.join(tempDir, "app_custom")
    const appBase = path.join(tempDir, "app_base")
    const customController = path.join(appCustom, "cartridge", "controllers", "Page.js")
    const baseController = path.join(appBase, "cartridge", "controllers", "Page.js")

    fs.mkdirSync(path.dirname(customController), { recursive: true })
    fs.mkdirSync(path.dirname(baseController), { recursive: true })
    fs.writeFileSync(baseController, "module.exports = {}\n")

    const source = '"use strict"\nconst parent = module.superModule\nmodule.exports = parent\n'
    const transformed = transformSuperModuleSource(source, customController, [appCustom, appBase])

    expect(transformed).toContain(
      `const ${SUPER_MODULE_TOKEN} = require("app_base/cartridge/controllers/Page");`,
    )
    expect(transformed).toContain(`const parent = ${SUPER_MODULE_TOKEN}`)
    expect(transformed.startsWith('"use strict"\n')).toBe(true)
  })
})

test("transformSuperModuleSource leaves JavaScript outside cartridges unchanged", () => {
  const source = "module.exports = module.superModule\n"

  expect(
    transformSuperModuleSource(source, "/workspace/node_modules/example/index.js", [
      "/workspace/cartridges/app_custom",
    ]),
  ).toBe(source)
})
