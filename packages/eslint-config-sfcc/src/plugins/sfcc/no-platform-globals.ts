import type { Rule } from "eslint"

import { isGlobalReference } from "../_utils/ast.js"

const PLATFORM_GLOBALS = new Set(["customer", "request", "response", "session"])

const noPlatformGlobals: Rule.RuleModule = {
  meta: {
    type: "suggestion",
    docs: {
      description: "Disallow stateful SFCC platform globals in favor of explicit dependencies.",
      url: "https://commerce-klaus.github.io/commerce-klaus/packages/eslint-config-sfcc/rules/sfcc/no-platform-globals",
      recommended: false,
    },
    schema: [
      {
        type: "object",
        properties: {
          allow: {
            type: "array",
            items: { enum: ["customer", "request", "response", "session"] },
            uniqueItems: true,
          },
        },
        additionalProperties: false,
      },
    ],
    messages: {
      platformGlobal:
        'The SFCC platform global "{{name}}" is not allowed. Pass this dependency explicitly instead.',
    },
  },
  create(context) {
    const options = context.options[0] as { allow?: string[] } | undefined
    const allowedGlobals = new Set(options?.allow ?? [])

    return {
      Identifier(node) {
        if (
          PLATFORM_GLOBALS.has(node.name) &&
          !allowedGlobals.has(node.name) &&
          isGlobalReference(context, node, node)
        ) {
          context.report({
            node,
            messageId: "platformGlobal",
            data: { name: node.name },
          })
        }
      },
    }
  },
}

export default noPlatformGlobals
