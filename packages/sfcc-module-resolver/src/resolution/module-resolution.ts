import {
  CartridgeResolver,
  createNodeFileSystemHost,
  type CartridgeLocation,
} from "@salesforce/b2c-tooling-sdk/cartridges"
import fs from "node:fs"
import path from "node:path"

import { SUPPORTED_RUNTIME_EXTENSIONS } from "../runtime-extensions.ts"
import { findContainingCartridgeRoot } from "./cartridge-order.ts"

export { SUPPORTED_RUNTIME_EXTENSIONS } from "../runtime-extensions.ts"

export function stripExtension(filePath: string): string {
  return filePath.replace(/\.[^.]+$/u, "")
}

export function toPosixPath(filePath: string): string {
  return filePath.split(path.sep).join("/")
}

export function getCandidateFilePaths(basePath: string, moduleName: string): string[] {
  const candidates: string[] = []
  const extension = path.extname(basePath)

  if (extension) {
    candidates.push(basePath)
    if (extension === ".ds") {
      candidates.push(`${basePath.slice(0, -3)}.js`)
    }
  } else {
    candidates.push(basePath)
    for (const runtimeExt of SUPPORTED_RUNTIME_EXTENSIONS) {
      candidates.push(`${basePath}.${runtimeExt}`)
    }
    candidates.push(`${basePath}.d.ts`)
    for (const runtimeExt of SUPPORTED_RUNTIME_EXTENSIONS) {
      candidates.push(path.join(basePath, `index.${runtimeExt}`))
    }
    candidates.push(path.join(basePath, "index.d.ts"))

    if (moduleName.endsWith(".ds")) {
      candidates.push(`${basePath.slice(0, -3)}.js`)
    }
  }

  return candidates
}

export function resolveCandidateFile(basePath: string, moduleName: string): string | undefined {
  const candidates = getCandidateFilePaths(basePath, moduleName)

  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate
    }
  }

  return undefined
}

export type ModuleResolutionKind =
  | "cartridge-alias"
  | "cartridge-relative"
  | "modules"
  | "relative"
  | "server"
  | "super-module"
  | "unsupported"
  | "wildcard"

export interface ModuleResolutionAttempt {
  cartridge?: string
  candidates: string[]
  resolved?: string
}

export interface ModuleResolutionTrace {
  moduleName: string
  kind: ModuleResolutionKind
  containingCartridge?: string
  resolved?: string
  attempts: ModuleResolutionAttempt[]
}

function createSalesforceResolver(cartridgeRoots: string[]): CartridgeResolver {
  const cartridges: CartridgeLocation[] = cartridgeRoots.map((rootPath) => ({
    name: path.basename(rootPath),
    src: rootPath,
  }))
  return new CartridgeResolver(cartridges, createNodeFileSystemHost())
}

function normalizeResolvedPath(filePath: string): string {
  return path.normalize(filePath)
}

function mapUpstreamKind(
  kind:
    | "cartridge-path"
    | "current-cartridge"
    | "modules"
    | "named-cartridge"
    | "relative"
    | "super-module"
    | undefined,
): ModuleResolutionKind {
  switch (kind) {
    case "cartridge-path":
      return "wildcard"
    case "current-cartridge":
      return "cartridge-relative"
    case "named-cartridge":
      return "cartridge-alias"
    case "modules":
      return "modules"
    case "relative":
      return "relative"
    case "super-module":
      return "super-module"
    default:
      return "unsupported"
  }
}

function inferTraceKind(moduleName: string, cartridgeRoots: string[]): ModuleResolutionKind {
  if (moduleName === "module.superModule") {
    return "super-module"
  }
  if (moduleName.startsWith("./") || moduleName.startsWith("../")) {
    return "relative"
  }
  if (moduleName === "server" || moduleName.startsWith("server/")) {
    return "server"
  }
  if (moduleName.startsWith("~/")) {
    return "cartridge-relative"
  }
  if (moduleName.startsWith("*/") && moduleName.length > 2) {
    return "wildcard"
  }
  if (/^[A-Za-z0-9_-]+\/cartridge\//u.test(moduleName)) {
    return "cartridge-alias"
  }
  if (cartridgeRoots.some((rootPath) => path.basename(rootPath) === "modules")) {
    return "modules"
  }
  return "unsupported"
}

export function explainModuleResolution(
  moduleName: string,
  containingFile: string,
  cartridgeRoots: string[],
): ModuleResolutionTrace {
  const byAlias = new Map(cartridgeRoots.map((rootPath) => [path.basename(rootPath), rootPath]))
  const modulesRoot = byAlias.get("modules")
  const containingCartridgeRoot = findContainingCartridgeRoot(containingFile, cartridgeRoots)
  const salesforceResolver = createSalesforceResolver(cartridgeRoots)
  const upstreamResult =
    moduleName === "module.superModule"
      ? salesforceResolver.resolveSuperModule(containingFile)
      : salesforceResolver.resolveRequire(moduleName, containingFile)
  const kind = upstreamResult
    ? mapUpstreamKind(upstreamResult.kind)
    : inferTraceKind(moduleName, cartridgeRoots)
  const targets: Array<{ basePath: string; cartridge?: string }> = []
  if (moduleName === "module.superModule") {
    if (containingCartridgeRoot) {
      const ownIndex = cartridgeRoots.indexOf(containingCartridgeRoot)
      const relativeModulePath = stripExtension(
        path.relative(containingCartridgeRoot, containingFile),
      )
      for (const cartridgeRoot of cartridgeRoots.slice(ownIndex + 1)) {
        targets.push({
          basePath: path.join(cartridgeRoot, relativeModulePath),
          cartridge: cartridgeRoot,
        })
      }
    }
  } else if (moduleName.startsWith("./") || moduleName.startsWith("../")) {
    targets.push({
      basePath: path.resolve(path.dirname(containingFile), moduleName),
      ...(containingCartridgeRoot ? { cartridge: containingCartridgeRoot } : {}),
    })
  } else if (moduleName === "server" || moduleName.startsWith("server/")) {
    if (modulesRoot) {
      targets.push({
        basePath: path.join(modulesRoot, moduleName === "server" ? "server" : moduleName),
        cartridge: modulesRoot,
      })
    }
  } else if (moduleName.startsWith("~/")) {
    if (containingCartridgeRoot) {
      targets.push({
        basePath: path.join(containingCartridgeRoot, moduleName.slice(2)),
        cartridge: containingCartridgeRoot,
      })
    }
  } else if (moduleName.startsWith("*/") && moduleName.length > 2) {
    for (const cartridgeRoot of cartridgeRoots) {
      targets.push({
        basePath: path.join(cartridgeRoot, moduleName.slice(2)),
        cartridge: cartridgeRoot,
      })
    }
  } else {
    const aliasMatch = /^([A-Za-z0-9_-]+)\/(cartridge\/.*)$/u.exec(moduleName)
    if (aliasMatch) {
      const cartridgeRoot = byAlias.get(aliasMatch[1])
      if (cartridgeRoot) {
        targets.push({
          basePath: path.join(cartridgeRoot, aliasMatch[2]),
          cartridge: cartridgeRoot,
        })
      }
    } else if (modulesRoot) {
      targets.push({
        basePath: path.join(modulesRoot, moduleName),
        cartridge: modulesRoot,
      })
    }
  }

  const upstreamResolved = upstreamResult?.path
  const resolved = upstreamResolved ? normalizeResolvedPath(upstreamResolved) : undefined

  const attempts: ModuleResolutionAttempt[] = []
  for (const target of targets) {
    const candidates = getCandidateFilePaths(target.basePath, moduleName)
    let match = candidates.find(
      (candidate) => fs.existsSync(candidate) && fs.statSync(candidate).isFile(),
    )
    if (!match && kind === "modules" && resolved && target.cartridge === modulesRoot) {
      match = resolved
      candidates.push(resolved)
    }
    attempts.push({
      ...(target.cartridge ? { cartridge: target.cartridge } : {}),
      candidates,
      ...(match ? { resolved: match } : {}),
    })
  }

  return {
    moduleName,
    kind,
    ...(containingCartridgeRoot ? { containingCartridge: containingCartridgeRoot } : {}),
    ...(resolved ? { resolved } : {}),
    attempts,
  }
}

export function createModuleResolver(cartridgeRoots: string[]) {
  const salesforceResolver = createSalesforceResolver(cartridgeRoots)
  return function resolveSfccModule(
    moduleName: string,
    containingFile: string,
  ): string | undefined {
    const result =
      moduleName === "module.superModule"
        ? salesforceResolver.resolveSuperModule(containingFile)
        : salesforceResolver.resolveRequire(moduleName, containingFile)
    return result ? normalizeResolvedPath(result.path) : undefined
  }
}
