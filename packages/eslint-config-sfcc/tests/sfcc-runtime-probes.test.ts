import { Linter } from "eslint"
import { describe, expect, test } from "vite-plus/test"

import { compatibility21_2, recommended } from "../src/index.js"

const filename = "cartridges/app/cartridge/scripts/example.js"
const lint = (code: string) => new Linter().verify(code, recommended, { filename })

describe("runtime probe regressions", () => {
  test.each([
    "new Intl.NumberFormat('de-DE')",
    "new Intl.DateTimeFormat('de-DE')",
    "new BigInt64Array(1)",
    "globalThis.Intl",
    'globalThis["BigInt64Array"]',
  ])("reports unavailable global in %s", (code) => {
    expect(lint(code).some((message) => message.ruleId === "sfcc/no-unavailable-globals")).toBe(
      true,
    )
  })

  test.each([
    "function format(Intl) { return new Intl.NumberFormat() }",
    "function create(BigInt64Array) { return new BigInt64Array(1) }",
    "function read(globalThis) { return globalThis.Intl }",
    "const object = { Intl: 1 }; object.Intl",
  ])("allows local bindings and unrelated properties: %s", (code) => {
    expect(lint(code).some((message) => message.ruleId === "sfcc/no-unavailable-globals")).toBe(
      false,
    )
  })

  test.each([
    String.raw`const value = "\u{1F600}"`,
    "const value = tag`\\u{1F600}`",
    String.raw`const \u{61} = 1`,
  ])("reports Unicode code point escapes: %s", (code) => {
    const messages = lint(code)
    expect(messages.some((message) => message.ruleId === "sfcc/no-unicode-codepoint-escapes")).toBe(
      true,
    )
  })

  test("does not report escaped backslashes or comments", () => {
    const code = String.raw`const value = "\\u{1F600}"; // \u{1F600}`
    expect(
      lint(code).some((message) => message.ruleId === "sfcc/no-unicode-codepoint-escapes"),
    ).toBe(false)
  })

  test("allows numeric separators by default but retains the conservative 21.2 restriction", () => {
    const code = "const value = 1_000 + 2"
    expect(lint(code).some((message) => message.ruleId === "es-x/no-numeric-separators")).toBe(
      false,
    )
    const messages = new Linter().verify(code, [...recommended, ...compatibility21_2], { filename })
    expect(messages.some((message) => message.ruleId === "es-x/no-numeric-separators")).toBe(true)
  })
})
