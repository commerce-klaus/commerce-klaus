import { defineConfig } from "vite-plus"

export default defineConfig({
  pack: {
    entry: ["src/index.ts", "src/typecheck-compatible.ts", "src/sync-types.ts", "src/commands.ts"],
    format: ["esm", "cjs"],
    dts: {
      entry: ["src/**/*.ts"],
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
