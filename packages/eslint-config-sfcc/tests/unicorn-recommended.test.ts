import tsParser from "@typescript-eslint/parser"
import { ESLint, type Linter } from "eslint"
import unicorn from "eslint-plugin-unicorn"
import { expect, test, describe } from "vite-plus/test"

import { createRecommendedConfig } from "../src/index.js"
import { lintText } from "./test-utils.js"

const unicornRecommended = unicorn.configs.recommended
const sfccRecommended = createRecommendedConfig({
  files: ["**/*.{js,ts,ds}"],
  ignores: [],
})

async function lint(code: string, filename = "fixture.js") {
  const config = [
    ...(Array.isArray(unicornRecommended) ? unicornRecommended : [unicornRecommended]),
    ...sfccRecommended,
  ]
  return lintText(config, code, filename)
}

describe("unicorn:recommended config", () => {
  test("allows standard JSDoc comments used for SFCC type annotations", async () => {
    const code = `/**
@param {string} name
@returns {string}
*/
function createGreeting(name) {
  return name
}`
    const messages = await lint(code)

    expect(
      messages.some(
        (message) => message.ruleId === "unicorn/no-asterisk-prefix-in-documentation-comments",
      ),
    ).toBe(false)
  })

  test.each([
    ["array reversal", "const reversed = [...values].reverse()", "unicorn/no-array-reverse"],
    ["array splicing", "const shortened = values.splice(0, 1)", "unicorn/no-array-splice"],
    [
      "last array match",
      "const result = values.filter(Boolean).pop()",
      "unicorn/prefer-array-find",
    ],
    [
      "string match iteration",
      "let match; while ((match = /x/g.exec(value))) consume(match)",
      "unicorn/prefer-string-match-all",
    ],
  ])("does not suggest unsupported %s APIs", async (_name, code, ruleId) => {
    const messages = await lint(code)

    expect(messages.some((message) => message.ruleId === ruleId)).toBe(false)
  })

  test("does not auto-fix Object.assign into unsupported object spread", async () => {
    const code = "const result = {}; Object.assign(result, source); module.exports = result"
    const unicornOnly = new ESLint({
      overrideConfigFile: true,
      overrideConfig: [unicornRecommended],
      fix: true,
    })
    const [unicornResult] = await unicornOnly.lintText(code, { filePath: "fixture.js" })
    expect(unicornResult?.output).toContain("...source")

    const eslint = new ESLint({
      overrideConfigFile: true,
      overrideConfig: [unicornRecommended, ...sfccRecommended],
      fix: true,
    })
    const [result] = await eslint.lintText(code, { filePath: "fixture.js" })
    expect(result?.output ?? code).not.toContain("...source")
  })

  test("does not suggest destructuring defaults", async () => {
    const code = "const { value } = { value: 1, ...options }; module.exports = value"
    const baseline = await lintText([unicornRecommended], code, "fixture.js")
    expect(
      baseline.some((message) => message.ruleId === "unicorn/prefer-object-destructuring-defaults"),
    ).toBe(true)
    const messages = await lint(code)
    expect(
      messages.some((message) => message.ruleId === "unicorn/prefer-object-destructuring-defaults"),
    ).toBe(false)
  })

  test.each([
    [
      "no-array-sort-for-min-max",
      "const value = numbers.sort((a, b) => a - b)[0]; module.exports = value",
    ],
    [
      "prefer-map-from-entries",
      'const object = Object.fromEntries([["name", 1]]); const keys = Object.keys(object); module.exports = keys',
    ],
  ])("disables the incompatible opt-in Unicorn rule %s", async (rule, code) => {
    const config = [unicornRecommended, { rules: { [`unicorn/${rule}`]: "error" as const } }]
    const baseline = await lintText(config, code, "fixture.js")
    expect(baseline.some((message) => message.ruleId === `unicorn/${rule}`)).toBe(true)
    const messages = await lintText([...config, ...sfccRecommended], code, "fixture.js")
    expect(messages.some((message) => message.ruleId === `unicorn/${rule}`)).toBe(false)
  })

  test.each<{
    rule: string
    code: string
    options?: object | string
  }>([
    {
      rule: "iteration-fallback-style",
      code: "if (items != null) { for (let item of items) { consume(item) } }",
      options: "fallback",
    },
    {
      rule: "no-null",
      code: "module.exports = value === null",
      options: { checkStrictEquality: true },
    },
    { rule: "no-this-outside-of-class", code: "module.exports = { run() { return this.value } }" },
    {
      rule: "no-typeof-undefined",
      code: 'if (typeof Promise !== "undefined") use(Promise)',
      options: { checkGlobalVariables: true },
    },
    {
      rule: "no-unnecessary-polyfills",
      code: 'require("promise-polyfill")',
      options: { targets: { node: "24" } },
    },
    {
      rule: "prefer-dispose",
      code: "function read() { const file = open(); try { return file.read() } finally { file.close() } }",
    },
    { rule: "prefer-error-is-error", code: "module.exports = error instanceof Error" },
    { rule: "prefer-get-or-insert-computed", code: "map.getOrInsert(key, expensive())" },
    { rule: "prefer-iterator-concat", code: "for (const x of [...a, ...b]) consume(x)" },
    {
      rule: "prefer-iterator-zip",
      code: "for (let i = 0; i < Math.min(a.length, b.length); i++) { consume(a[i], b[i]) }",
    },
    {
      rule: "prefer-regexp-escape",
      code: 'const escapeRegExp = string => string.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\\\$&")',
    },
    {
      rule: "prefer-single-replace",
      code: 'module.exports = text.replace(/a/g, "").replace(/b/g, "")',
    },
    {
      rule: "prefer-smaller-scope",
      code: "function run(items) { for (let i = 0; i < items.length; i++) { let value; if (items[i]) { value = compute(items[i]); consume(value) } } }",
    },
    {
      rule: "prefer-temporal",
      code: "module.exports = Date.now()",
      options: { checkDateNow: true },
    },
    { rule: "prefer-uint8array-base64", code: 'Buffer.from("aGVsbG8=", "base64")' },
    {
      rule: "prefer-uint8array-hex",
      code: 'Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("")',
    },
  ])("suppresses incompatible $rule diagnostics", async ({ rule, code, options }) => {
    const setting: Linter.RuleEntry = options ? ["error", options] : "error"
    const config = [unicornRecommended, { rules: { [`unicorn/${rule}`]: setting } }]
    const baseline = await lintText(config, code, "fixture.js")
    expect(baseline.some((message) => message.ruleId === `unicorn/${rule}`)).toBe(true)
    const messages = await lintText([...config, ...sfccRecommended], code, "fixture.js")
    expect(messages.some((message) => message.ruleId === `unicorn/${rule}`)).toBe(false)
  })

  test("preserves Unicorn's no-array-reduce recommendation", async () => {
    const code = "const result = values.reduce((acc, value) => acc > value ? acc : value, 0)"
    const messages = await lint(code)
    expect(messages.some((message) => message.ruleId === "unicorn/no-array-reduce")).toBe(true)
  })

  test("does not recommend unavailable AggregateError for typed error collections", async () => {
    const code = 'function report(errors: Error[]) { if (errors.length) throw new Error("errors") }'
    const config = [
      unicornRecommended,
      {
        files: ["**/*.ts"],
        languageOptions: { parser: tsParser },
        rules: { "unicorn/prefer-aggregate-error": "error" as const },
      },
    ]
    const baseline = await lintText(config, code, "fixture.ts")
    expect(baseline.some((message) => message.ruleId === "unicorn/prefer-aggregate-error")).toBe(
      true,
    )
    const messages = await lintText([...config, ...sfccRecommended], code, "fixture.ts")
    expect(messages.some((message) => message.ruleId === "unicorn/prefer-aggregate-error")).toBe(
      false,
    )
  })

  test.each([
    [
      "no-array-reduce",
      "const values = [1, 2]; const result = values.reduce((acc, value) => acc > value ? acc : value, 0); module.exports = result",
      "sfcc/rhino-const-compat",
    ],
    [
      "prefer-smaller-scope",
      "function run(items) { for (let i = 0; i < items.length; i++) { let value; if (items[i]) { value = compute(items[i]); consume(value) } } }",
      "sfcc/rhino-const-compat",
    ],
    [
      "prefer-block-statement-over-iife",
      "function run(items) { for (let i = 0; i < items.length; i++) { (function () { const value = items[i]; consume(value) })() } }",
      "sfcc/rhino-const-compat",
    ],
  ])("%s autofix conflicts with SFCC loop scoping", async (rule, code, sfccRule) => {
    const config = [{ plugins: { unicorn }, rules: { [`unicorn/${rule}`]: "error" as const } }]
    const eslint = new ESLint({ overrideConfigFile: true, overrideConfig: config, fix: true })
    const [result] = await eslint.lintText(code, { filePath: "fixture.js" })
    expect(result?.output).toBeDefined()
    const messages = await lintText(sfccRecommended, result?.output ?? code, "fixture.js")
    expect(messages.some((message) => message.ruleId === sfccRule)).toBe(true)
  })

  test.each([
    [
      "prefer-single-replace",
      'module.exports = text.replace(/a/g, "").replace(/b/g, "")',
      "replaceAll",
    ],
    ["prefer-error-is-error", "module.exports = error instanceof Error", "Error.isError"],
  ])("%s cannot autofix to an unavailable API", async (rule, code, unsupported) => {
    const config = [{ plugins: { unicorn }, rules: { [`unicorn/${rule}`]: "error" as const } }]
    const baseline = new ESLint({ overrideConfigFile: true, overrideConfig: config, fix: true })
    const guarded = new ESLint({
      overrideConfigFile: true,
      overrideConfig: [...config, ...sfccRecommended],
      fix: true,
    })
    const [baselineResult] = await baseline.lintText(code, { filePath: "fixture.js" })
    const [guardedResult] = await guarded.lintText(code, { filePath: "fixture.js" })
    expect(baselineResult?.output).toContain(unsupported)
    expect(guardedResult?.output ?? code).not.toContain(unsupported)
  })

  test("flags legacy underscore controller filename", async () => {
    const code = "module.exports = function handle() {}"
    const messages = await lint(code, "cartridges/app/cartridge/controllers/checkout_controller.js")
    expect(messages.some((m) => m.ruleId === "unicorn/filename-case")).toBe(true)
  })

  test("allows kebab-case controller filename", async () => {
    const code = "module.exports = function handle() {}"
    const messages = await lint(code, "cartridges/app/cartridge/controllers/checkout-controller.js")

    expect(messages.length).toBe(0)
  })

  test("flags legacy helper filename with underscores", async () => {
    const code = "module.exports = function mapProduct() {}"
    const messages = await lint(code, "cartridges/app/cartridge/scripts/product_detail_helper.js")
    expect(messages.some((m) => m.ruleId === "unicorn/filename-case")).toBe(true)
  })

  test("allows kebab-case helper filename", async () => {
    const code = "module.exports = function mapProduct() {}"
    const messages = await lint(code, "cartridges/app/cartridge/scripts/product-detail-helper.js")
    expect(messages.length).toBe(0)
  })
})
