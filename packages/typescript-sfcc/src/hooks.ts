import type { Expression, Node, PropertyAssignment, PropertyName, SourceFile } from "typescript/ast"

import {
  type HookRegistration,
  getHookRegistrationsFromDocument,
  getRequiredHookExportName,
  resolveHookScriptPath,
} from "@commerce-klaus/sfcc-module-resolver/hooks"
import fs from "node:fs"
import path from "node:path"
import { SyntaxKind } from "typescript/ast"
import {
  isArrayLiteralExpression,
  isBinaryExpression,
  isExpressionStatement,
  isIdentifier,
  isObjectLiteralExpression,
  isPropertyAccessExpression,
  isPropertyAssignment,
  isShorthandPropertyAssignment,
  isStringLiteral,
} from "typescript/ast/is"
import { DiagnosticCategory, type API } from "typescript/sync"

const DIAGNOSTIC_CODE = 81001

export interface HookRegistrationDiagnostic {
  category: number
  code: number
  fileName: string
  length?: number
  messageText: string
  start?: number
  startPosition?: {
    line: number
    character: number
  }
}

export function validateHookRegistrations(
  cartridgeRoots: string[],
  api: API,
): HookRegistrationDiagnostic[] {
  return cartridgeRoots.flatMap((cartridgeRoot) => validateCartridgeHooks(cartridgeRoot, api))
}

function validateCartridgeHooks(cartridgeRoot: string, api: API): HookRegistrationDiagnostic[] {
  const packagePath = path.join(cartridgeRoot, "package.json")
  if (!fs.existsSync(packagePath)) {
    return []
  }

  let packageText: string
  try {
    packageText = fs.readFileSync(packagePath, "utf8")
  } catch (error) {
    if (isFileNotFoundError(error)) {
      return [createDiagnostic(packagePath, "Could not read cartridge package.json.")]
    }
    throw error
  }

  let packageJson: { hooks?: unknown }
  try {
    packageJson = JSON.parse(packageText) as { hooks?: unknown }
  } catch (error) {
    if (!(error instanceof SyntaxError)) {
      throw error
    }
    return [createDiagnostic(packagePath, "Could not parse cartridge package.json.")]
  }

  if (packageJson.hooks === undefined) {
    return []
  }

  if (typeof packageJson.hooks !== "string" || packageJson.hooks.length === 0) {
    return [createDiagnostic(packagePath, 'The "hooks" property must be a non-empty string path.')]
  }

  const hooksPath = path.resolve(cartridgeRoot, packageJson.hooks)
  const hooksFile = readSourceFile(api, hooksPath)
  if (!hooksFile) {
    return [createDiagnostic(packagePath, `Could not find hooks file at ${packageJson.hooks}.`)]
  }

  try {
    let hooksDocument: unknown
    try {
      hooksDocument = JSON.parse(hooksFile.sourceFile.text)
    } catch {
      return [createDiagnostic(hooksPath, "Could not parse hooks.json.")]
    }

    const hooks = getHookRegistrationsFromDocument(hooksDocument)
    if (!hooks) {
      return [createDiagnostic(hooksPath, 'hooks.json must contain a "hooks" array.')]
    }

    const registrationNodes = getHookRegistrationNodes(hooksFile.sourceFile)
    return hooks.flatMap((registration, index) =>
      validateHookRegistration(registration, hooksFile.sourceFile, registrationNodes[index], api),
    )
  } finally {
    hooksFile.dispose()
  }
}

function validateHookRegistration(
  registration: HookRegistration,
  hooksFile: SourceFile,
  registrationNode: Expression | undefined,
  api: API,
): HookRegistrationDiagnostic[] {
  const diagnostics: HookRegistrationDiagnostic[] = []
  const methodName = getRequiredHookExportName(registration.name)
  const scriptPath = resolveHookScriptPath(path.dirname(hooksFile.fileName), registration.script)

  if (!scriptPath) {
    diagnostics.push(
      createNodeDiagnostic(
        hooksFile,
        registrationNode,
        `Could not resolve script "${registration.script}" for hook "${registration.name}".`,
      ),
    )
    return diagnostics
  }

  const scriptFile = readSourceFile(api, scriptPath)
  if (!scriptFile) {
    return diagnostics
  }

  try {
    if (methodName && !hasStaticCommonJsExport(scriptFile.sourceFile, methodName)) {
      diagnostics.push(
        createDiagnostic(
          scriptPath,
          `Hook "${registration.name}" requires a static CommonJS export named "${methodName}".`,
        ),
      )
    }
  } finally {
    scriptFile.dispose()
  }

  return diagnostics
}

function hasStaticCommonJsExport(scriptFile: SourceFile, methodName: string): boolean {
  return scriptFile.statements.some((statement) => {
    if (!isExpressionStatement(statement) || !isBinaryExpression(statement.expression)) {
      return false
    }

    const { left, operatorToken, right } = statement.expression
    if (operatorToken.kind !== SyntaxKind.EqualsToken) {
      return false
    }

    if (isCommonJsExportProperty(left, methodName)) {
      return true
    }

    return isModuleExports(left) && isObjectLiteralExport(right, methodName)
  })
}

function isCommonJsExportProperty(left: Expression, methodName: string): boolean {
  if (!isPropertyAccessExpression(left) || left.name.text !== methodName) {
    return false
  }

  return (
    (isIdentifier(left.expression) && left.expression.text === "exports") ||
    isModuleExports(left.expression)
  )
}

function isModuleExports(expression: Expression): boolean {
  return (
    isPropertyAccessExpression(expression) &&
    isIdentifier(expression.expression) &&
    expression.expression.text === "module" &&
    expression.name.text === "exports"
  )
}

function isObjectLiteralExport(expression: Expression, methodName: string): boolean {
  return (
    isObjectLiteralExpression(expression) &&
    expression.properties.some(
      (property) =>
        (isPropertyAssignment(property) || isShorthandPropertyAssignment(property)) &&
        getPropertyNameText(property.name) === methodName,
    )
  )
}

function getPropertyNameText(name: PropertyName): string | undefined {
  return isIdentifier(name) || isStringLiteral(name) ? name.text : undefined
}

function readSourceFile(api: API, filePath: string) {
  try {
    return api.createSourceFile(filePath, fs.readFileSync(filePath, "utf8"))
  } catch (error) {
    if (isFileNotFoundError(error)) {
      return undefined
    }
    throw error
  }
}

function getHookRegistrationNodes(sourceFile: SourceFile): Expression[] {
  const firstStatement = sourceFile.statements[0]
  if (!firstStatement || !isExpressionStatement(firstStatement)) {
    return []
  }

  const root = firstStatement.expression
  if (!isObjectLiteralExpression(root)) {
    return []
  }

  const hooksProperty = root.properties.find(
    (property): property is PropertyAssignment =>
      isPropertyAssignment(property) && getPropertyNameText(property.name) === "hooks",
  )

  if (!hooksProperty || !isArrayLiteralExpression(hooksProperty.initializer)) {
    return []
  }

  return [...hooksProperty.initializer.elements]
}

function createDiagnostic(fileName: string, messageText: string): HookRegistrationDiagnostic {
  return {
    category: DiagnosticCategory.Error,
    code: DIAGNOSTIC_CODE,
    fileName,
    messageText,
    start: 0,
    length: 0,
  }
}

function createNodeDiagnostic(
  sourceFile: SourceFile,
  node: Node | undefined,
  messageText: string,
): HookRegistrationDiagnostic {
  if (!node) {
    return createDiagnostic(sourceFile.fileName, messageText)
  }

  const start = node.getStart(sourceFile)
  const position = sourceFile.getLineAndCharacterOfPosition(start)

  return {
    category: DiagnosticCategory.Error,
    code: DIAGNOSTIC_CODE,
    fileName: sourceFile.fileName,
    messageText,
    start,
    length: node.getWidth(sourceFile),
    startPosition: {
      line: position.line,
      character: position.character,
    },
  }
}

function isFileNotFoundError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error.code === "ENOENT" || error.code === "ENOTDIR")
  )
}
