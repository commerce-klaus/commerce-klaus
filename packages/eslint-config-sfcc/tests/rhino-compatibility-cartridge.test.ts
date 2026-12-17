import { readFileSync } from "node:fs"
import path from "node:path"
import { runInNewContext } from "node:vm"
import { describe, expect, it, vi } from "vite-plus/test"

const cartridge = path.resolve(
  import.meta.dirname,
  "../../../cartridges/test_rhino_compat/cartridge",
)
const controller = readFileSync(path.join(cartridge, "controllers/RhinoCompatibility.js"), "utf8")

type Result = {
  name: string
  category: string
  status: "passed" | "failed" | "unavailable" | "unverified"
  passed?: boolean
  reason?: string
  error?: string
  actual?: unknown
  expected?: unknown
}

function invoke(
  options: {
    production?: boolean
    method?: string
    failingTest?: string
    mismatchTest?: string
    withoutPromise?: boolean
    withoutPromiseMethod?: boolean
  } = {},
) {
  const system = {
    instanceType: options.production ? 2 : 0,
    PRODUCTION_SYSTEM: 2,
    compatibilityMode: 2207,
  }
  const loadTest = vi.fn((modulePath: string) => {
    const name = modulePath.split("/").pop()
    if (name === options.failingTest) throw new SyntaxError("Unsupported syntax")
    if (name === options.mismatchTest) return () => ({ actual: "wrong", expected: "right" })
    const source = readFileSync(
      path.join(
        cartridge,
        "scripts",
        modulePath.endsWith("/registry.js") ? "registry.js" : `tests/${name}.js`,
      ),
      "utf8",
    )
    const module = { exports: {} }
    let globals: { module: { exports: object }; Promise?: unknown } = { module }
    if (name === "asynchronous" && options.withoutPromise) globals = { module, Promise: undefined }
    if (name === "asynchronous" && options.withoutPromiseMethod)
      globals = { module, Promise: () => {} }
    runInNewContext(source, globals)
    return module.exports
  })
  const module = { exports: {} }
  const writer = { print: vi.fn((_body: string) => {}) }
  const response = {
    setContentType: vi.fn(),
    setStatus: vi.fn(),
    getWriter: vi.fn(() => writer),
  }
  runInNewContext(controller, {
    module,
    exports: module.exports,
    require: (modulePath: string) => {
      if (modulePath === "dw/system/System") return system
      return loadTest(modulePath)
    },
    request: { httpMethod: options.method ?? "GET" },
    response,
  })

  const controllerExports = module.exports as { Show: (() => void) & { public?: boolean } }
  controllerExports.Show()
  return { controllerExports, response, writer, loadTest }
}

describe("Rhino compatibility controller", () => {
  it.each([
    ["unicodeEscape", "\\u{1F600}"],
    ["numericSeparators", "1_000"],
    ["binaryOctal", "0b10"],
    ["binaryOctal", "0o10"],
    ["bigint", "9007199254740993n"],
  ])("preserves the literal syntax tested by %s", (file, syntax) => {
    const source = readFileSync(path.join(cartridge, "scripts/tests", `${file}.js`), "utf8")
    expect(source).toContain(syntax)
  })

  it("runs every example and reports the active compatibility mode", () => {
    const { controllerExports, response, writer, loadTest } = invoke()
    expect(controllerExports.Show.public).toBe(true)
    const body = JSON.parse(writer.print.mock.calls[0][0]) as {
      compatibilityMode: number
      summary: {
        total: number
        passed: number
        failed: number
        unavailable: number
        unverified: number
      }
      results: Result[]
    }
    expect(body.compatibilityMode).toBe(2207)
    expect(body.results.length).toBeGreaterThan(144)
    expect(body.results.find((result) => result.name === "Array destructuring")).toMatchObject({
      status: "passed",
      passed: true,
    })
    expect(body.results.every((result) => !result.error?.includes("ENOENT"))).toBe(true)
    for (const status of ["passed", "failed", "unavailable", "unverified"] as const) {
      expect(body.summary[status]).toBe(
        body.results.filter((result) => result.status === status).length,
      )
    }
    expect(body.summary.unverified).toBeGreaterThan(0)
    expect(loadTest).toHaveBeenCalledTimes(body.results.length + 1)
    expect(loadTest).toHaveBeenNthCalledWith(1, "~/cartridge/scripts/registry.js")
    expect(loadTest).toHaveBeenCalledWith("~/cartridge/scripts/tests/arraySpread")
    expect(response.setContentType).toHaveBeenCalledWith("application/json")
  })

  it("reports an individual syntax error and continues with later tests", () => {
    const { writer, loadTest } = invoke({ failingTest: "objectSpread" })
    const results = (JSON.parse(writer.print.mock.calls[0][0]) as { results: Result[] }).results
    expect(results[1]).toMatchObject({
      name: "Object spread",
      passed: false,
      error: "SyntaxError: Unsupported syntax",
    })
    expect(results[2].passed).toBe(true)
    expect(loadTest).toHaveBeenCalledTimes(results.length + 1)
    expect(JSON.parse(writer.print.mock.calls[0][0]).summary.failed).toBeGreaterThanOrEqual(1)
  })

  it("distinguishes unavailable promises from asynchronous behavior that was not verified", () => {
    const supported = JSON.parse(invoke().writer.print.mock.calls[0][0]).results as Result[]
    const unavailable = JSON.parse(invoke({ withoutPromise: true }).writer.print.mock.calls[0][0])
      .results as Result[]
    expect(supported.find((result) => result.name === "Promise chaining")).toMatchObject({
      category: "async",
      status: "unverified",
    })
    expect(unavailable.find((result) => result.name === "Promise chaining")).toMatchObject({
      category: "async",
      status: "unavailable",
      reason: "Promise is not available",
    })
    const missingMethod = JSON.parse(
      invoke({ withoutPromiseMethod: true }).writer.print.mock.calls[0][0],
    ).results as Result[]
    expect(missingMethod.find((result) => result.name === "Promise chaining")).toMatchObject({
      status: "unavailable",
      reason: "Promise.prototype.then is not available",
    })
  })

  it("reports incorrect results as failures", () => {
    const { writer } = invoke({ mismatchTest: "arraySpread" })
    expect(JSON.parse(writer.print.mock.calls[0][0]).results[0]).toMatchObject({
      name: "Array spread",
      passed: false,
      actual: "wrong",
      expected: "right",
    })
  })

  it("blocks production before loading any examples", () => {
    const { response, writer, loadTest } = invoke({ production: true })
    expect(response.setStatus).toHaveBeenCalledWith(404)
    expect(loadTest).not.toHaveBeenCalled()
    expect(JSON.parse(writer.print.mock.calls[0][0])).toEqual({
      error: "Not available on production instances",
    })
  })

  it("does not expose the diagnostic endpoint to non-GET requests", () => {
    const { response, writer, loadTest } = invoke({ method: "POST" })
    expect(response.setStatus).toHaveBeenCalledWith(404)
    expect(loadTest).not.toHaveBeenCalled()
    expect(JSON.parse(writer.print.mock.calls[0][0])).toEqual({ error: "Not found" })
  })
})
