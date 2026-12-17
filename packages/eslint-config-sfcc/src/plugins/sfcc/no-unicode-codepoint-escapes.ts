import type { Rule } from "eslint"

const noUnicodeCodepointEscapes: Rule.RuleModule = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow Unicode code point escapes that do not evaluate correctly in SFCC.",
      url: "https://commerce-klaus.github.io/commerce-klaus/packages/eslint-config-sfcc/rules/sfcc/no-unicode-codepoint-escapes",
      recommended: true,
    },
    schema: [],
    messages: {
      unsupported:
        "Unicode code point escapes do not evaluate correctly in the SFCC script runtime.",
    },
  },
  create(context) {
    function check(node: Rule.Node) {
      const text = context.sourceCode.getText(node)
      const escape = /\\(?:\\|u\{[0-9a-fA-F]+\}|[^\n\r\u2028\u2029])/gu
      for (const match of text.matchAll(escape)) {
        if (match[0].startsWith("\\u{")) {
          const start = context.sourceCode.getRange(node)[0] + match.index
          context.report({
            node,
            loc: {
              start: context.sourceCode.getLocFromIndex(start),
              end: context.sourceCode.getLocFromIndex(start + match[0].length),
            },
            messageId: "unsupported",
          })
        }
      }
    }

    return {
      Identifier: check,
      Literal(node) {
        if (typeof node.value === "string") check(node)
      },
      TemplateElement: check,
    }
  },
}

export default noUnicodeCodepointEscapes
