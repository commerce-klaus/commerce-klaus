import fs from "node:fs"
import { serverFS } from "typescript/fs"
import { API, formatDiagnosticsWithColorAndContext } from "typescript/sync"

import { runNativeProjectTypecheck } from "../src/native-typecheck.ts"
import { transformSuperModuleSource } from "../src/shared.ts"
import { resolveTypecheckProjects } from "../src/typecheck.ts"

export function runProjectTypecheck(configPath, cartridgeRoots, currentDirectory) {
  const api = createApi(currentDirectory, cartridgeRoots)

  try {
    return runNativeProjectTypecheck(api, configPath, cartridgeRoots)
  } finally {
    api.close()
  }
}

export function runSolutionTypecheck(options) {
  const project = resolveTypecheckProjects(options)
  const api = createApi(project.currentDirectory, project.cartridgeRoots)

  try {
    return project.configPaths.flatMap((configPath) =>
      runNativeProjectTypecheck(api, configPath, project.cartridgeRoots),
    )
  } finally {
    api.close()
  }
}

export function formatDiagnostics(diagnostics, currentDirectory) {
  return formatDiagnosticsWithColorAndContext(diagnostics, {
    getCanonicalFileName: (fileName) => fileName,
    getCurrentDirectory: () => currentDirectory,
    getNewLine: () => "\n",
  })
}

function createApi(currentDirectory, cartridgeRoots) {
  return new API({
    cwd: currentDirectory,
    fs: {
      directoryExists: serverFS.useOS,
      fileExists: serverFS.useOS,
      getAccessibleEntries: serverFS.useOS,
      readFile: (fileName) => {
        if (!fileName.endsWith(".js")) {
          return serverFS.useOS
        }

        try {
          const source = fs.readFileSync(fileName, "utf8")
          return transformSuperModuleSource(source, fileName, cartridgeRoots)
        } catch (error) {
          if (isFileNotFoundError(error)) {
            return undefined
          }
          throw error
        }
      },
      realpath: serverFS.useOS,
      removeFile: serverFS.noop,
      stat: serverFS.useOS,
      writeFile: serverFS.noop,
    },
  })
}

function isFileNotFoundError(error) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error.code === "ENOENT" || error.code === "ENOTDIR")
  )
}
