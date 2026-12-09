import {
  filterCartridgePathByArchitecture,
  resolveCommerceKlausConfig,
  type CartridgeArchitectureConfiguration,
  type CartridgeArchitectureSelection,
} from "@commerce-klaus/config"
import { resolveCustomApiDefinitions } from "@commerce-klaus/sfcc-module-resolver/custom-apis"
import { resolveHookRegistrations } from "@commerce-klaus/sfcc-module-resolver/hooks"
import { resolveStepTypeDefinitions } from "@commerce-klaus/sfcc-module-resolver/job-steps"
import {
  createModuleResolver,
  resolveCandidateFile,
  resolveCartridgeRoots,
  type ModuleResolutionOptions,
} from "@commerce-klaus/sfcc-module-resolver/resolution"
import {
  createSfccTestRuntime,
  setSfccTestRuntime,
  type SfccTestRuntimeOptions,
} from "@commerce-klaus/sfcc-test-runtime"
import fs from "node:fs"
import path from "node:path"

import {
  CARTRIDGE_MODULE_SUFFIX,
  isCartridgeModule,
  markCartridgeImports,
  transformCartridgeCommonJs,
} from "./cartridge-transform.js"
import { CUSTOM_API_DEFINITIONS_DEFINE, setActiveCustomApis } from "./custom-api.js"
import { HOOK_REGISTRATIONS_DEFINE, setActiveHooks } from "./hook.js"
import { setActiveStepTypes, STEP_TYPE_DEFINITIONS_DEFINE } from "./job-step.js"
import { encodeVirtualModule, loadVirtualModule, VIRTUAL_PREFIX } from "./virtual-modules.js"

export interface SfccHookDiscoveryOptions {
  cartridges: string[]
}

export interface SfccVitestOptions
  extends ModuleResolutionOptions, CartridgeArchitectureConfiguration {
  /** Limit the effective cartridge path to selected architecture roles and shared cartridges. */
  cartridgeSelection?: CartridgeArchitectureSelection
  hookDiscovery?: false | SfccHookDiscoveryOptions
  runtime?: SfccTestRuntimeOptions
}

export interface SfccVitestPlugin {
  name: string
  enforce: "pre"
  config(): object
  configResolved(config: { root: string }): void
  resolveId(source: string, importer?: string): string | undefined
  transform(code: string, id: string): { code: string; map: null } | undefined
  load(id: string): string | undefined
}

function getHookCartridgeRoots(
  cartridgeRoots: string[],
  hookDiscovery: SfccVitestOptions["hookDiscovery"],
): string[] {
  if (hookDiscovery === false) {
    return []
  }

  if (!hookDiscovery) {
    return cartridgeRoots
  }

  const selectedCartridges = new Set(hookDiscovery.cartridges)
  return cartridgeRoots.filter((root) => selectedCartridges.has(path.basename(root)))
}

function getSelectedCartridgeRoots(options: SfccVitestOptions): string[] {
  const cartridgeRoots = resolveCartridgeRoots(options)
  if (!options.cartridgeSelection) {
    return cartridgeRoots
  }

  const config = resolveCommerceKlausConfig({
    cwd: options.cwd,
    configFile: options.configFile,
    overrides: {
      architectures: options.architectures,
      defaultArchitecture: options.defaultArchitecture,
      unassignedCartridges: options.unassignedCartridges,
    },
  })
  const selectedNames = new Set(
    filterCartridgePathByArchitecture(
      cartridgeRoots.map((root) => path.basename(root)),
      config,
      options.cartridgeSelection,
    ),
  )
  const selectedRoots = cartridgeRoots.filter((root) => selectedNames.has(path.basename(root)))
  if (selectedRoots.length === 0) {
    throw new Error(
      "The vitest-sfcc cartridge selection did not match any cartridge in the effective path.",
    )
  }

  return selectedRoots
}

export default function sfccVitest(options: SfccVitestOptions = {}): SfccVitestPlugin {
  let viteRoot = path.resolve(options.cwd ?? process.cwd())
  const cartridgeRoots = getSelectedCartridgeRoots(options)
  const resolveSfccModule = createModuleResolver(cartridgeRoots)
  const customApiDefinitions = resolveCustomApiDefinitions(cartridgeRoots)
  setActiveCustomApis(customApiDefinitions)
  const hookRegistrations = resolveHookRegistrations(
    getHookCartridgeRoots(cartridgeRoots, options.hookDiscovery),
  )
  setActiveHooks(hookRegistrations)
  const stepTypeDefinitions = resolveStepTypeDefinitions(cartridgeRoots)
  setActiveStepTypes(stepTypeDefinitions)
  setSfccTestRuntime(createSfccTestRuntime(options.runtime))

  function cartridgeFilePath(source: string): string {
    if (!source.startsWith("/") || fs.existsSync(source)) {
      return source
    }
    const candidate = path.resolve(viteRoot, `.${source}`)
    return isCartridgeModule(candidate, cartridgeRoots) && fs.existsSync(candidate)
      ? candidate
      : source
  }

  const sfccPlugin: SfccVitestPlugin = {
    name: "vitest-sfcc",
    enforce: "pre",

    config() {
      return {
        define: {
          [CUSTOM_API_DEFINITIONS_DEFINE]: JSON.stringify(customApiDefinitions),
          [HOOK_REGISTRATIONS_DEFINE]: JSON.stringify(hookRegistrations),
          [STEP_TYPE_DEFINITIONS_DEFINE]: JSON.stringify(stepTypeDefinitions),
        },
        test: {
          server: {
            deps: {
              inline: [/[/\\]cartridges[/\\]/],
            },
          },
        },
      }
    },

    configResolved(config) {
      viteRoot = config.root
    },

    resolveId(source, importer) {
      if (source.startsWith(VIRTUAL_PREFIX)) {
        return source
      }

      if (source.startsWith("dw/") || source === "server") {
        return encodeVirtualModule({ moduleId: source })
      }

      const resolvedSfccModule = resolveSfccModule(source, importer ?? process.cwd())
      if (resolvedSfccModule && isCartridgeModule(resolvedSfccModule, cartridgeRoots)) {
        return encodeVirtualModule({ moduleId: source, resolvedPath: resolvedSfccModule })
      }

      if (source.endsWith(CARTRIDGE_MODULE_SUFFIX)) {
        const cleanSource = cartridgeFilePath(source.slice(0, -CARTRIDGE_MODULE_SUFFIX.length))
        const resolvedPath = path.isAbsolute(cleanSource)
          ? cleanSource
          : importer
            ? path.resolve(path.dirname(importer), cleanSource)
            : cleanSource
        return `${resolvedPath}${CARTRIDGE_MODULE_SUFFIX}`
      }

      const unresolvedCandidatePath = path.isAbsolute(source)
        ? source
        : importer && source.startsWith(".")
          ? path.resolve(path.dirname(importer), source)
          : undefined
      const candidatePath = unresolvedCandidatePath
        ? resolveCandidateFile(unresolvedCandidatePath, source)
        : undefined
      if (candidatePath?.endsWith(".js") && isCartridgeModule(candidatePath, cartridgeRoots)) {
        return encodeVirtualModule({ moduleId: source, resolvedPath: candidatePath })
      }

      return undefined
    },

    transform(code, id) {
      if (id.endsWith(CARTRIDGE_MODULE_SUFFIX)) {
        return {
          code: transformCartridgeCommonJs(
            code,
            cartridgeFilePath(id.slice(0, -CARTRIDGE_MODULE_SUFFIX.length)),
            cartridgeRoots,
          ),
          map: null,
        }
      }

      const transformed = markCartridgeImports(code, id, cartridgeRoots)
      return transformed === code ? undefined : { code: transformed, map: null }
    },

    load(id) {
      if (id.endsWith(CARTRIDGE_MODULE_SUFFIX)) {
        return fs.readFileSync(
          cartridgeFilePath(id.slice(0, -CARTRIDGE_MODULE_SUFFIX.length)),
          "utf8",
        )
      }

      if (!id.startsWith(VIRTUAL_PREFIX)) {
        return undefined
      }
      return loadVirtualModule(id, hookRegistrations)
    },
  }

  return sfccPlugin
}
