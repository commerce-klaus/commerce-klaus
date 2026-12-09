import type { Linter } from "eslint"

import {
  CARTRIDGE_ARCHITECTURES,
  resolveCartridgeArchitectureAssignments,
  resolveCommerceKlausConfig,
  type CartridgeArchitecture,
  type CartridgeArchitectureConfiguration,
  type LoadCommerceKlausConfigOptions,
} from "@commerce-klaus/config"
import { inferCartridgeOrder } from "@commerce-klaus/sfcc-module-resolver/resolution"
import path from "node:path"

import sfcc from "../plugins/sfcc/index.js"
import sitegenesis from "../plugins/sitegenesis/index.js"
import { normalizeCartridgesDir } from "./normalize-cartridges-dir.js"

export type StorefrontPreset = CartridgeArchitecture

export interface StorefrontConfigOptions {
  /** Base directory that contains all cartridges (with or without trailing /). */
  cartridgesDir?: string
  /** Cartridge names to which the storefront policy applies. */
  cartridges?: readonly string[]
  /** Optional override for file globs. */
  files?: string[]
}

export interface CartridgeArchitectureConfigOptions
  extends LoadCommerceKlausConfigOptions, CartridgeArchitectureConfiguration {
  /** Base directory that overrides the central project configuration. */
  cartridgesDir?: string
}

const baseArchitectureRules: Linter.RulesRecord = {
  "sfcc/no-controllers": "off",
  "sfcc/no-forms": "off",
  "sfcc/no-isml-rendering": "off",
  "sfcc/no-pipeline-api": "error",
  "sfcc/no-proprietary-module-syntax": "off",
  "sfcc/no-sfra-server": "off",
  "sfcc/no-storefront-isml-rendering": "off",
  "sfcc/no-template-rendering": "off",
  "sfcc/prefer-tilde-require-path": "off",
  "sitegenesis/no-global-require": "error",
}

export const cartridgeArchitectureRules: Record<StorefrontPreset, Linter.RulesRecord> = {
  "storefront-next": {
    ...baseArchitectureRules,
    "sfcc/no-controllers": "error",
    "sfcc/no-forms": "error",
    "sfcc/no-storefront-isml-rendering": "error",
    "sfcc/no-proprietary-module-syntax": ["error", { allow: ["tilde", "superModule"] }],
    "sfcc/no-sfra-server": "error",
    "sfcc/prefer-tilde-require-path": "error",
  },
  pwa: {
    ...baseArchitectureRules,
    "sfcc/no-controllers": "error",
    "sfcc/no-forms": "error",
    "sfcc/no-storefront-isml-rendering": "error",
    "sfcc/no-proprietary-module-syntax": ["error", { allow: ["tilde", "superModule"] }],
    "sfcc/no-sfra-server": "error",
    "sfcc/prefer-tilde-require-path": "error",
  },
  sfra: {
    ...baseArchitectureRules,
  },
  "sitegenesis-controllers": {
    ...baseArchitectureRules,
    "sfcc/no-sfra-server": "error",
  },
  "sitegenesis-pipelines": {
    ...baseArchitectureRules,
    "sfcc/no-pipeline-api": "off",
    "sfcc/no-sfra-server": "error",
  },
}

/** Creates a storefront policy overlay for all or selected cartridges. */
export function createStorefrontConfig(
  preset: StorefrontPreset,
  options: StorefrontConfigOptions = {},
): Linter.Config[] {
  const { cartridgesDir = "cartridges", cartridges, files } = options
  const normalizedCartridgesDir = normalizeCartridgesDir(cartridgesDir)
  const cartridgeNames = cartridges?.filter((cartridge) => cartridge.trim().length > 0)
  const targetFiles =
    files ??
    (cartridgeNames && cartridgeNames.length > 0
      ? cartridgeNames.map((cartridge) => withBaseDir(`${cartridge}/**/*.{js,ds}`))
      : [withBaseDir("*/**/*.{js,ds}")])

  function withBaseDir(suffix: string): string {
    return normalizedCartridgesDir === "/" ? `/${suffix}` : `${normalizedCartridgesDir}/${suffix}`
  }

  return [
    {
      name: `@commerce-klaus/eslint-config-sfcc/${preset}`,
      files: targetFiles,
      plugins: { sfcc, sitegenesis },
      rules: cartridgeArchitectureRules[preset],
    },
  ]
}

function getGlobCartridgesDir(cartridgesDir: string, cwd: string): string {
  if (!path.isAbsolute(cartridgesDir)) {
    return cartridgesDir
  }

  return path.relative(cwd, cartridgesDir).replaceAll(path.sep, "/") || "."
}

/** Creates cartridge-scoped ESLint overlays from central or explicit architecture assignments. */
export function createCartridgeArchitectureConfig(
  options: CartridgeArchitectureConfigOptions = {},
): Linter.Config[] {
  const cwd = path.resolve(options.cwd ?? process.cwd())
  const centralConfig = resolveCommerceKlausConfig({
    cwd,
    configFile: options.configFile,
  })
  const architectureConfig: CartridgeArchitectureConfiguration = {
    defaultArchitecture: options.defaultArchitecture ?? centralConfig.defaultArchitecture,
    architectures: options.architectures ?? centralConfig.architectures,
    unassignedCartridges: options.unassignedCartridges ?? centralConfig.unassignedCartridges,
  }
  const resolvedCartridgesDir = options.cartridgesDir ?? centralConfig.cartridgesDir ?? "cartridges"
  const cartridgePath =
    centralConfig.cartridgePath ??
    (architectureConfig.defaultArchitecture
      ? inferCartridgeOrder({
          cartridgesDir: resolvedCartridgesDir,
          cwd,
          siteTemplatePath: centralConfig.siteTemplatePath,
          site: centralConfig.site,
          solutionConfigPath: centralConfig.solutionConfigPath,
          envCartridgePath: centralConfig.envCartridgePath,
        }).map((cartridgeRoot) => path.basename(cartridgeRoot))
      : [])
  const assignments = resolveCartridgeArchitectureAssignments(cartridgePath, architectureConfig)
  const cartridgesDir = getGlobCartridgesDir(resolvedCartridgesDir, cwd)

  return CARTRIDGE_ARCHITECTURES.flatMap((architecture) => {
    const cartridges = assignments.get(architecture)
    return cartridges ? createStorefrontConfig(architecture, { cartridgesDir, cartridges }) : []
  })
}

export const storefrontNext: Linter.Config[] = createStorefrontConfig("storefront-next")
export const pwa: Linter.Config[] = createStorefrontConfig("pwa")
export const sfra: Linter.Config[] = createStorefrontConfig("sfra")
export const sitegenesisControllers: Linter.Config[] =
  createStorefrontConfig("sitegenesis-controllers")
export const sitegenesisPipelines: Linter.Config[] = createStorefrontConfig("sitegenesis-pipelines")
