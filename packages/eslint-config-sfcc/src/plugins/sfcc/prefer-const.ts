import type { Rule, Scope } from "eslint"

import { isInNestedBlock, isRhinoCriticalScope } from "../_utils/rhino-scope.js"
import { withSfccSettings } from "../_utils/sfcc-settings.js"

function isNeverReassigned(variable: Scope.Variable): boolean {
  // A variable is "never reassigned" if all its write references are the
  // initializer (ref.init === true). This mirrors the core prefer-const logic.
  return variable.references.every((ref) => !ref.isWrite() || ref.init === true)
}

function hasNestedConst(scope: Scope.Scope, names: Set<string>): boolean {
  for (const child of scope.childScopes) {
    if (child.type === "function" || child.type === "function-expression-name") continue
    for (const variable of child.variables) {
      if (
        names.has(variable.name) &&
        variable.defs.some(
          (definition) => definition.type === "Variable" && definition.parent?.kind === "const",
        )
      ) {
        return true
      }
    }
    if (hasNestedConst(child, names)) return true
  }
  return false
}

const preferConst: Rule.RuleModule = {
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Require const for let declarations that are never reassigned, " +
        "except in Rhino-sensitive nested and loop scopes.",
      url: "https://commerce-klaus.github.io/commerce-klaus/packages/eslint-config-sfcc/rules/sfcc/prefer-const",
      recommended: true,
    },
    fixable: "code",
    schema: [],
    messages: {
      useConst: "Prefer const over {{kind}} when the variable is never reassigned.",
    },
  },
  create: withSfccSettings((context) => {
    function checkDeclaration(node: Rule.Node) {
      if (node.type !== "VariableDeclaration" || (node.kind !== "let" && node.kind !== "var")) {
        return
      }

      if (isRhinoCriticalScope(node) || (node.kind === "let" && isInNestedBlock(node))) {
        return
      }

      const variables = context.sourceCode.getDeclaredVariables(node)
      if (variables.length === 0 || !variables.every(isNeverReassigned)) return

      if (
        node.kind === "let" &&
        hasNestedConst(
          context.sourceCode.getScope(node),
          new Set(variables.map((variable) => variable.name)),
        )
      ) {
        return
      }

      const kind = node.kind

      context.report({
        node: node,
        messageId: "useConst",
        data: { kind },
        fix: (fixer) => {
          const keywordToken = context.sourceCode.getFirstToken(node)
          if (!keywordToken || keywordToken.value !== kind) {
            return null
          }

          return fixer.replaceText(keywordToken, "const")
        },
      })
    }

    return {
      "VariableDeclaration[kind='let']": checkDeclaration,
      "VariableDeclaration[kind='var']": checkDeclaration,
    }
  }),
}

export default preferConst
