import type { Rule } from "eslint"

import { getStaticMemberName, isGlobalReference } from "../_utils/ast.js"

const unavailableGlobals = new Set(["BigInt64Array", "Intl"])

const noUnavailableGlobals: Rule.RuleModule = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow globals unavailable in the SFCC script runtime.",
      url: "https://commerce-klaus.github.io/commerce-klaus/packages/eslint-config-sfcc/rules/sfcc/no-unavailable-globals",
      recommended: true,
    },
    schema: [],
    messages: {
      unavailable: '"{{name}}" is unavailable in the SFCC script runtime.',
    },
  },
  create(context) {
    return {
      Identifier(node) {
        if (!unavailableGlobals.has(node.name)) return
        if (isGlobalReference(context, node, node)) {
          context.report({ node, messageId: "unavailable", data: { name: node.name } })
        }
      },
      MemberExpression(node) {
        if (node.object.type !== "Identifier" || node.object.name !== "globalThis") return
        if (!isGlobalReference(context, node.object, node)) return
        const name = getStaticMemberName(node)
        if (name && unavailableGlobals.has(name)) {
          context.report({ node, messageId: "unavailable", data: { name } })
        }
      },
    }
  },
}

export default noUnavailableGlobals
