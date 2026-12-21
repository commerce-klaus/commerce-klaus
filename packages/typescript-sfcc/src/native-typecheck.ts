import type { API, Diagnostic } from "typescript/sync"

import { createModuleResolver, createSfccPaths } from "./shared.ts"
import { withGeneratedTypeFiles } from "./typecheck.ts"

export function runNativeProjectTypecheck(
  api: API,
  configPath: string,
  cartridgeRoots: string[],
): Diagnostic[] {
  const parsedConfig = api.parseConfigFile(configPath)
  parsedConfig.options.paths = {
    ...parsedConfig.options.paths,
    ...createSfccPaths(configPath, cartridgeRoots),
  }
  const resolveSfccModule = createModuleResolver(cartridgeRoots)
  const fallbackModuleResolver = api.createModuleResolver(parsedConfig.options)

  try {
    const moduleResolver = api.createModuleResolver(parsedConfig.options, {
      resolveModuleName: (moduleName, containingDirectory, resolutionMode, options) => {
        const resolvedFileName = resolveSfccModule(moduleName, containingDirectory)
        return (
          (resolvedFileName ? { resolvedFileName } : undefined) ??
          fallbackModuleResolver.resolveModuleName(
            moduleName,
            containingDirectory,
            resolutionMode,
            {
              snapshot: options.snapshot,
            },
          ).resolvedModule
        )
      },
    })

    try {
      const program = api.createProgram(
        withGeneratedTypeFiles(parsedConfig.fileNames, configPath, cartridgeRoots),
        parsedConfig.options,
        {
          configFileParsingDiagnostics: parsedConfig.errors,
          moduleResolver,
          projectReferences: parsedConfig.projectReferences,
        },
      )

      try {
        return [
          ...parsedConfig.errors,
          ...program.getGlobalDiagnostics(),
          ...program.getProgramDiagnostics(),
          ...program.getSyntacticDiagnostics(),
          ...program.getSemanticDiagnostics(),
        ]
      } finally {
        program.dispose()
      }
    } finally {
      moduleResolver.dispose()
    }
  } finally {
    fallbackModuleResolver.dispose()
  }
}
