import type { Rule } from "eslint"

function getSingleDeclaration(node: Rule.Node) {
  const declarator = node.parent
  const declaration = declarator?.parent
  if (
    declarator?.type !== "VariableDeclarator" ||
    !declarator.init ||
    declaration?.type !== "VariableDeclaration" ||
    declaration.declarations.length !== 1 ||
    (declaration.parent?.type !== "Program" && declaration.parent?.type !== "BlockStatement")
  ) {
    return undefined
  }
  return { declaration, init: declarator.init }
}

const noUnsupportedDestructuring: Rule.RuleModule = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow destructuring defaults and array rest unsupported by the SFCC script runtime.",
      url: "https://commerce-klaus.github.io/commerce-klaus/packages/eslint-config-sfcc/rules/sfcc/no-unsupported-destructuring",
      recommended: true,
    },
    fixable: "code",
    hasSuggestions: true,
    schema: [],
    messages: {
      default: "Destructuring defaults are not supported by the SFCC script runtime.",
      arrayRest: "Array rest destructuring is not supported by the SFCC script runtime.",
      sliceArray:
        "Use slice only for a dense ordinary array with standard iteration and no side effects.",
    },
  },
  create(context) {
    const sourceCode = context.sourceCode
    return {
      AssignmentPattern(node) {
        const parent = node.parent
        if (
          parent?.type === "ArrayPattern" ||
          (parent?.type === "Property" && parent.parent?.type === "ObjectPattern")
        ) {
          const pattern = parent.type === "Property" ? parent.parent : undefined
          const declaration = pattern && getSingleDeclaration(pattern)
          const binding = node.left
          const literal = node.right.type === "Literal" ? node.right.value : undefined
          const canFix =
            parent.type === "Property" &&
            !parent.computed &&
            pattern?.type === "ObjectPattern" &&
            pattern.properties.length === 1 &&
            binding.type === "Identifier" &&
            (literal === null ||
              typeof literal === "string" ||
              typeof literal === "number" ||
              typeof literal === "boolean") &&
            declaration &&
            sourceCode.getCommentsInside(declaration.declaration).length === 0

          context.report({
            node,
            messageId: "default",
            ...(canFix && declaration && binding.type === "Identifier"
              ? {
                  fix(fixer) {
                    const name = binding.name
                    const key = sourceCode.getText(parent.key)
                    const value = sourceCode.getText(node.right)
                    const init = sourceCode.getText(declaration.init)
                    const semicolon = sourceCode.getText(declaration.declaration).endsWith(";")
                      ? ";"
                      : ""
                    return fixer.replaceText(
                      declaration.declaration,
                      `${declaration.declaration.kind} ${name} = (function ({ ${key}: ${name} }) { return ${name} === void 0 ? ${value} : ${name} })((${init}))${semicolon}`,
                    )
                  },
                }
              : {}),
          })
        }
      },
      RestElement(node) {
        if (node.parent?.type === "ArrayPattern") {
          const pattern = node.parent
          const declaration = getSingleDeclaration(pattern)
          const elements = pattern.elements
          const binding = node.argument
          const canSuggest =
            declaration &&
            declaration.init.type === "Identifier" &&
            binding.type === "Identifier" &&
            elements.at(-1) === node &&
            elements
              .slice(0, -1)
              .every((element) => element === null || element.type === "Identifier") &&
            sourceCode.getCommentsInside(declaration.declaration).length === 0

          context.report({
            node,
            messageId: "arrayRest",
            ...(canSuggest && declaration && binding.type === "Identifier"
              ? {
                  suggest: [
                    {
                      messageId: "sliceArray",
                      fix(fixer) {
                        const preceding = elements
                          .slice(0, -1)
                          .map((element) => (element ? sourceCode.getText(element) : ""))
                        const patternText =
                          preceding.length === 0 ? "[]" : `[${preceding.join(", ")},]`
                        const init = sourceCode.getText(declaration.init)
                        const name = binding.name
                        return [
                          fixer.replaceText(pattern, patternText),
                          fixer.insertTextAfter(
                            declaration.declaration,
                            `\n${declaration.declaration.kind} ${name} = ${init}.slice(${preceding.length});`,
                          ),
                        ]
                      },
                    },
                  ],
                }
              : {}),
          })
        }
      },
    }
  },
}

export default noUnsupportedDestructuring
