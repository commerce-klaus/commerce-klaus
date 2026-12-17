import type { Rule } from "eslint"

import { isInNestedBlock } from "../_utils/rhino-scope.js"
import { withSfccSettings } from "../_utils/sfcc-settings.js"

interface FuncScope {
  /** All const declarations per identifier name (function-level + nested). */
  allConsts: Map<string, Rule.Node[]>
  /** Only the const declarations that are inside nested blocks. */
  nestedConsts: Map<string, Rule.Node[]>
  functionLets: Set<string>
}

const rhinoConstConflict: Rule.RuleModule = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow const in nested blocks when the same identifier is declared as const elsewhere in the same function, as Rhino treats const as function-scoped and would throw a re-declaration error.",
      url: "https://commerce-klaus.github.io/commerce-klaus/packages/eslint-config-sfcc/rules/sfcc/rhino-const-conflict",
      recommended: true,
    },
    fixable: "code",
    schema: [],
    messages: {
      conflict:
        "'{{name}}' is declared as const in multiple block scopes of the same function. Use let to avoid a Rhino re-declaration error.",
      mixedConflict:
        "'{{name}}' is declared with let in the function and const in a nested block. Rename a binding to avoid a Rhino re-declaration error.",
    },
  },
  create: withSfccSettings((context) => {
    const stack: FuncScope[] = []

    function enterFunction(): void {
      stack.push({ allConsts: new Map(), nestedConsts: new Map(), functionLets: new Set() })
    }

    function exitFunction(): void {
      const scope = stack.pop()
      if (!scope) return

      for (const [name, nestedNodes] of scope.nestedConsts) {
        if (scope.functionLets.has(name)) {
          for (const node of nestedNodes) {
            context.report({ node, messageId: "mixedConflict", data: { name } })
          }
          continue
        }
        if ((scope.allConsts.get(name)?.length ?? 0) > 1) {
          for (const node of nestedNodes) {
            context.report({
              node,
              messageId: "conflict",
              data: { name },
              fix: (fixer) => {
                const token = context.sourceCode.getFirstToken(node)
                if (!token || token.value !== "const") return null
                return fixer.replaceText(token, "let")
              },
            })
          }
        }
      }
    }

    return {
      FunctionDeclaration: enterFunction,
      FunctionExpression: enterFunction,
      ArrowFunctionExpression: enterFunction,
      "FunctionDeclaration:exit": exitFunction,
      "FunctionExpression:exit": exitFunction,
      "ArrowFunctionExpression:exit": exitFunction,

      VariableDeclaration(rawNode) {
        if ((rawNode.kind !== "const" && rawNode.kind !== "let") || stack.length === 0) return

        const node = rawNode as Rule.Node
        const scope = stack[stack.length - 1]
        if (rawNode.kind === "let") {
          if (
            node.parent?.type === "BlockStatement" &&
            node.parent.parent &&
            (node.parent.parent.type === "FunctionDeclaration" ||
              node.parent.parent.type === "FunctionExpression" ||
              node.parent.parent.type === "ArrowFunctionExpression")
          ) {
            for (const variable of context.sourceCode.getDeclaredVariables(rawNode)) {
              scope.functionLets.add(variable.name)
            }
          }
          return
        }
        const nested = isInNestedBlock(node)
        const variables = context.sourceCode.getDeclaredVariables(rawNode)

        for (const variable of variables) {
          const { name } = variable

          if (!scope.allConsts.has(name)) scope.allConsts.set(name, [])
          scope.allConsts.get(name)!.push(node)

          if (nested) {
            if (!scope.nestedConsts.has(name)) scope.nestedConsts.set(name, [])
            scope.nestedConsts.get(name)!.push(node)
          }
        }
      },
    }
  }),
}

export default rhinoConstConflict
