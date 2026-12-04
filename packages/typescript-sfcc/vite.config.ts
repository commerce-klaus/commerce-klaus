import { defineConfig } from "vite-plus"

export default defineConfig({
  pack: {
    entry: [
      "src/index.ts",
      "src/typecheck.ts",
      "src/typecheck-compatible.ts",
      "src/typecheck-cartridges.ts",
      "src/sync-types.ts",
      "src/commands.ts",
      "src/tsserver-plugin.cts",
    ],
    format: ["esm", "cjs"],
    dts: {
      entry: ["src/**/*.ts", "!src/tsserver-plugin.cts"],
    },
  },
  lint: {
    options: {
      typeAware: true,
      typeCheck: true,
    },
  },
  fmt: {},
})
