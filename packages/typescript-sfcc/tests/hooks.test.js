import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { API } from "typescript/sync"
import { expect, test } from "vite-plus/test"

import { validateHookRegistrations } from "../src/hooks.ts"

function withTempCartridge(run) {
  const workspaceRoot = fs.mkdtempSync(path.join(os.tmpdir(), "sfcc-hook-validation-test-"))
  const cartridgeRoot = path.join(workspaceRoot, "cartridges", "app_custom")

  try {
    fs.mkdirSync(path.join(cartridgeRoot, "cartridge", "scripts", "hooks"), { recursive: true })
    return run(cartridgeRoot)
  } finally {
    fs.rmSync(workspaceRoot, { recursive: true, force: true })
  }
}

function writeJson(filePath, value) {
  fs.writeFileSync(filePath, `${JSON.stringify(value, null, 2)}\n`)
}

function validate(cartridgeRoot) {
  const api = new API({ cwd: path.dirname(path.dirname(cartridgeRoot)) })
  try {
    return validateHookRegistrations([cartridgeRoot], api)
  } finally {
    api.close()
  }
}

test("validates static CommonJS exports for registered Salesforce hooks", () => {
  withTempCartridge((cartridgeRoot) => {
    const hooksPath = path.join(cartridgeRoot, "cartridge", "scripts", "hooks.json")
    const scriptPath = path.join(cartridgeRoot, "cartridge", "scripts", "hooks", "auth.js")

    writeJson(path.join(cartridgeRoot, "package.json"), { hooks: "./cartridge/scripts/hooks.json" })
    writeJson(hooksPath, {
      hooks: [{ name: "dw.ocapi.shop.auth.afterPOST", script: "./hooks/auth" }],
    })
    fs.writeFileSync(scriptPath, "exports.afterPOST = function () {}\n")

    expect(validate(cartridgeRoot)).toEqual([])
  })
})

test("anchors unresolved hook scripts to their registration in hooks.json", () => {
  withTempCartridge((cartridgeRoot) => {
    const hooksPath = path.join(cartridgeRoot, "cartridge", "scripts", "hooks.json")
    const scriptPath = path.join(cartridgeRoot, "cartridge", "scripts", "hooks", "auth.js")

    writeJson(path.join(cartridgeRoot, "package.json"), { hooks: "./cartridge/scripts/hooks.json" })
    writeJson(hooksPath, {
      hooks: [
        { name: "dw.ocapi.shop.auth.afterPOST", script: "./hooks/auth" },
        { name: "dw.ocapi.shop.basket.afterPOST", script: "./hooks/missing" },
      ],
    })
    fs.writeFileSync(scriptPath, "exports.afterPOST = function () {}\n")

    const diagnostics = validate(cartridgeRoot)

    expect(diagnostics).toHaveLength(1)
    expect(diagnostics[0].fileName).toBe(hooksPath)
    expect(diagnostics[0].start).toBeGreaterThan(0)
    expect(diagnostics[0].startPosition?.line).toBeGreaterThan(0)
  })
})

test("reports malformed hooks documents and missing static exports", () => {
  withTempCartridge((cartridgeRoot) => {
    const hooksPath = path.join(cartridgeRoot, "cartridge", "scripts", "hooks.json")
    const scriptPath = path.join(cartridgeRoot, "cartridge", "scripts", "hooks", "auth.js")

    writeJson(path.join(cartridgeRoot, "package.json"), { hooks: "./cartridge/scripts/hooks.json" })
    writeJson(hooksPath, {
      hooks: [{ name: "dw.ocapi.shop.auth.afterPOST", script: "./hooks/auth" }],
    })
    fs.writeFileSync(scriptPath, "exports.beforePOST = function () {}\n")

    const diagnostics = validate(cartridgeRoot)

    expect(diagnostics).toHaveLength(1)
    expect(diagnostics[0].fileName).toBe(scriptPath)
    expect(diagnostics[0].messageText).toContain("afterPOST")

    fs.writeFileSync(hooksPath, "{ malformed json\n")
    expect(validate(cartridgeRoot)[0].messageText).toBe("Could not parse hooks.json.")
  })
})
