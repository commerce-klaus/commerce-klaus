import { Linter } from "eslint"
import { runInNewContext } from "node:vm"
import { describe, expect, test } from "vite-plus/test"

import sfcc from "../src/plugins/sfcc/index.js"
import { applySuggestion } from "./test-utils.js"

const config = [
  {
    plugins: { sfcc },
    rules: { "sfcc/no-unsupported-destructuring": "error" as const },
  },
]

function lint(code: string) {
  return new Linter().verify(code, config)
}

function fix(code: string) {
  return new Linter().verifyAndFix(code, config)
}

describe("destructuring defaults", () => {
  test.each([
    "const { value = 'default' } = source",
    "let { value: renamed = 0 } = source",
    "var { 'value': renamed = null } = source",
  ])("fixes a single object binding without repeating property access: %s", (declaration) => {
    const body = `${declaration}; return [${declaration.includes("renamed") ? "renamed" : "value"}, count]`
    for (const value of ["undefined", "null", "0", "'present'"]) {
      const code = `function run() {
        let count = 0
        const source = { get value() { count++; return ${value} } }
        ${body}
      }
      JSON.stringify(run())`
      const result = fix(code)
      expect(result.fixed).toBe(true)
      expect(runInNewContext(result.output)).toBe(runInNewContext(code))
      expect(lint(result.output)).toEqual([])
    }
  })

  test.each([
    `let outcome
     try { const { value = 1 } = { get value() { return value } }; outcome = value }
     catch (error) { outcome = error.name }
     outcome`,
    `let calls = 0
     function source() { calls++; return null }
     let outcome
     try { const { value = 1 } = source(); outcome = value }
     catch (error) { outcome = error.name }
     JSON.stringify([outcome, calls])`,
  ])("preserves errors and source evaluation", (code) => {
    const result = fix(code)
    expect(result.fixed).toBe(true)
    expect(runInNewContext(result.output)).toBe(runInNewContext(code))
  })

  test.each([
    "const { first, second = 1 } = source",
    "const { value = fallback() } = source",
    "const { [key]: value = 1 } = source",
    "const { value = 1 /* keep */ } = source",
    "const { value = 1 } = source, other = 2",
    "const { value = /pattern/ } = source",
    "function read({ value = 1 }) {}",
    "const [value = 1] = source",
    "for (let { value = 1 } of sources) {}",
  ])("reports but does not rewrite complex defaults: %s", (code) => {
    expect(
      lint(code).some((message) => message.ruleId === "sfcc/no-unsupported-destructuring"),
    ).toBe(true)
    expect(fix(code).fixed).toBe(false)
  })
})

describe("array rest", () => {
  test.each([
    ["const [first, ...rest] = values", "JSON.stringify([first, rest])"],
    ["let [, second, ...rest] = values", "JSON.stringify([second, rest])"],
    ["const [...rest] = values", "JSON.stringify(rest)"],
  ])("suggests slice for an ordinary dense array: %s", (declaration, resultExpression) => {
    const code = `const values = [1, 2, 3]; ${declaration}; ${resultExpression}`
    const message = lint(code).find((item) => item.ruleId === "sfcc/no-unsupported-destructuring")
    expect(message?.suggestions).toHaveLength(1)
    const output = applySuggestion(code, message!.suggestions![0]!)
    expect(runInNewContext(output)).toBe(runInNewContext(code))
    expect(lint(output)).toEqual([])
    expect(fix(code).fixed).toBe(false)
  })

  test.each([
    "const [first, ...rest] = getValues()",
    "const [[first], ...rest] = values",
    "const [first, /* keep */ ...rest] = values",
    "function read([first, ...rest]) {}",
    "for (const [first, ...rest] of values) {}",
  ])("does not suggest a rewrite for complex rest patterns: %s", (code) => {
    const message = lint(code).find((item) => item.ruleId === "sfcc/no-unsupported-destructuring")
    expect(message).toBeDefined()
    expect(message?.suggestions).toBeUndefined()
  })
})
