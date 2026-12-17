import { ESLint } from "eslint"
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
