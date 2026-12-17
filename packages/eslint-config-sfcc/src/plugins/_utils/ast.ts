import type { Rule, Scope } from "eslint"

export function isGlobalReference(
  context: Rule.RuleContext,
  node: Scope.Reference["identifier"],
  scopeNode: Rule.Node,
): boolean {
  let scope: Scope.Scope | null = context.sourceCode.getScope(scopeNode)
  while (scope) {
    const reference = scope.references.find((item) => item.identifier === node)
    if (reference) return reference.resolved === null || reference.resolved.defs.length === 0
    scope = scope.upper
  }
  return false
}

export function getStaticMemberName(node: Rule.Node): string | undefined {
  if (node.type !== "MemberExpression") {
    return undefined
  }

  if (!node.computed && node.property.type === "Identifier") {
    return node.property.name
  }

  if (
    node.computed &&
    node.property.type === "Literal" &&
    typeof node.property.value === "string"
  ) {
    return node.property.value
  }

  return undefined
}
