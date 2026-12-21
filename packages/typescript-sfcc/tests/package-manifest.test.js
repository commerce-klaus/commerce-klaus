import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { expect, test } from "vite-plus/test"

const packageDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const packageManifest = JSON.parse(
  fs.readFileSync(path.join(packageDirectory, "package.json"), "utf8"),
)

test("CLI bin targets exist before the package is built", () => {
  expect(packageManifest.files).toContain("bin")

  for (const binTarget of Object.values(packageManifest.bin)) {
    expect(binTarget).toMatch(/^\.\/bin\//u)
    expect(fs.existsSync(path.resolve(packageDirectory, binTarget))).toBe(true)
  }
})

test("oclif commands are available to CLI adapters", () => {
  expect(packageManifest.exports["./commands"]).toEqual({
    types: "./dist/commands.d.mts",
    import: "./dist/commands.mjs",
    require: "./dist/commands.cjs",
  })
  expect(packageManifest.dependencies["@oclif/core"]).toBe("catalog:")
})

test("supports only the TypeScript 7.1 native TypeScript API range", () => {
  expect(packageManifest.peerDependencies.typescript).toBe(">=7.1.0 <8")
  expect(packageManifest.dependencies["typescript-legacy"]).toBeUndefined()
  expect(packageManifest.devDependencies.typescript).toBe("npm:typescript@^7.1.2")
  expect(packageManifest.exports["./tsserver-plugin"]).toBeUndefined()
  expect(packageManifest.exports["./typecheck-compatible"]).toEqual({
    types: "./dist/typecheck-compatible.d.mts",
    import: "./dist/typecheck-compatible.mjs",
    require: "./dist/typecheck-compatible.cjs",
  })
})
