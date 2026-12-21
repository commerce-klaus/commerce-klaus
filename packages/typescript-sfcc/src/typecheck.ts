import { resolveCommerceKlausConfig } from "@commerce-klaus/config"
import fs from "node:fs"
import path from "node:path"

import {
  getAdditionalTypeFiles,
  inferCartridgeOrder,
  readSolutionReferences,
  resolveCartridgesDirFromConfig,
  resolveWorkspaceRootFromConfig,
} from "./shared.ts"

export interface TypecheckOptions {
  solutionConfigPath?: string
  cartridgesDir?: string
  cwd?: string
  configFile?: string | false
}

export interface ResolvedTypecheckProjects {
  cartridgeRoots: string[]
  configPaths: string[]
  currentDirectory: string
  cwd: string
}

export function parseTypecheckArguments(
  args: string[],
  currentDirectory: string,
): { solutionConfigPath: string; cartridgesDir?: string } {
  let solutionConfigPath = findDefaultSolutionConfigPath(currentDirectory)
  let cartridgesDir: string | undefined

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index]
    if ((arg === "--project" || arg === "-p") && args[index + 1]) {
      solutionConfigPath = path.resolve(currentDirectory, args[index + 1])
      index += 1
      continue
    }

    if (arg === "--cartridges-dir" && args[index + 1]) {
      cartridgesDir = path.resolve(currentDirectory, args[index + 1])
      index += 1
    }
  }

  return { solutionConfigPath, cartridgesDir }
}

export function withGeneratedTypeFiles(
  rootNames: string[],
  configPath: string,
  cartridgeRoots: string[],
): string[] {
  const cartridgesDir = resolveCartridgesDirFromConfig(configPath, cartridgeRoots)
  const workspaceRoot = resolveWorkspaceRootFromConfig(configPath, cartridgeRoots)
  const generatedTypePaths = getAdditionalTypeFiles({
    workspaceRoot,
    cartridgesDir,
    cartridgeRoots,
  })

  return [...rootNames, ...generatedTypePaths.filter((filePath) => !rootNames.includes(filePath))]
}

export function resolveTypecheckProjects(options: TypecheckOptions): ResolvedTypecheckProjects {
  const cwd = path.resolve(options.cwd ?? process.cwd())
  const centralConfig = resolveCommerceKlausConfig({
    cwd,
    configFile: options.configFile,
  })
  const configuredSolutionPath = options.solutionConfigPath ?? centralConfig.solutionConfigPath
  const resolvedSolutionConfigPath = configuredSolutionPath
    ? path.resolve(cwd, configuredSolutionPath)
    : path.resolve(cwd, centralConfig.cartridgesDir ?? "cartridges", "jsconfig.json")
  const configuredCartridgesDir = options.cartridgesDir ?? centralConfig.cartridgesDir
  const resolvedCartridgesDir = configuredCartridgesDir
    ? path.resolve(cwd, configuredCartridgesDir)
    : options.solutionConfigPath
      ? path.dirname(resolvedSolutionConfigPath)
      : path.resolve(cwd, "cartridges")
  const referencedConfigPaths = readSolutionReferences(resolvedSolutionConfigPath)
  const configPaths =
    referencedConfigPaths.length > 0 ? referencedConfigPaths : [resolvedSolutionConfigPath]
  const cartridgeRoots = inferCartridgeOrder(resolvedCartridgesDir, resolvedSolutionConfigPath)
  const currentDirectory = path.dirname(resolvedCartridgesDir)

  return { cartridgeRoots, configPaths, currentDirectory, cwd }
}

function findDefaultSolutionConfigPath(currentDirectory: string): string {
  let cursor = path.resolve(currentDirectory)

  while (true) {
    const candidate = path.join(cursor, "cartridges", "jsconfig.json")
    if (fs.existsSync(candidate)) {
      return candidate
    }

    const parent = path.dirname(cursor)
    if (parent === cursor) {
      return path.resolve(currentDirectory, "cartridges", "jsconfig.json")
    }

    cursor = parent
  }
}
