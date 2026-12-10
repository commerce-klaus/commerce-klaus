# @commerce-klaus/vitest-sfcc

## 1.2.0

### Minor Changes

- 12e0edf: Support a default cartridge architecture with explicit overrides and unassigned exceptions.

### Patch Changes

- 813898d: Leave imports outside the configured cartridge path to Vite instead of treating them as SFCC modules.
- Updated dependencies [29a1fa5]
- Updated dependencies [12e0edf]
  - @commerce-klaus/sfcc-module-resolver@2.2.1
  - @commerce-klaus/config@1.2.0

## 1.1.2

### Patch Changes

- fe6096c: Resolve Vite root-relative marked cartridge URLs against the resolved project
  root when loading and transforming CommonJS modules. This prevents filesystem
  ENOENT errors for dynamic cartridge imports and preserves Super Module lookup,
  while retaining existing absolute filesystem paths.
- Updated dependencies [a748faf]
  - @commerce-klaus/sfcc-module-resolver@2.2.0

## 1.1.1

### Patch Changes

- 9e4e85a: Avoid evaluating discovered hook implementations when tests provide an explicit `dw/system/HookMgr` mock, and expose module-mock inspection through the test runtime.
- Updated dependencies [9e4e85a]
  - @commerce-klaus/sfcc-test-runtime@1.2.0

## 1.1.0

### Minor Changes

- 40ffa6f: Add reusable focused OAS contract validation and optional request and response validation for metadata-loaded Custom APIs.
- 48daf21: Add a Custom API test harness with request globals, customer context, a focused `dw/system/RESTResponseMgr`, and captured success or RFC 9457 error responses.
- 00a3dec: Resolve effective Custom API definitions by API and operation ID, and load their registered implementations directly in Vitest tests.
- b776380: Load effective hook implementations from project metadata in Vitest and generate an extension-point registry for typed hook invocation.
- cf0122e: Add typed SFCC global contracts, runtime inspection and selective removal APIs, and configurable project-level default globals.
- 87ec511: Derive focused Vitest cartridge paths from central architecture assignments while preserving effective SFCC precedence.

### Patch Changes

- f72fc61: Provide resolved job step metadata to each Vitest worker so type ID loading does not depend on test initialization order.
- Updated dependencies [40ffa6f]
- Updated dependencies [48daf21]
- Updated dependencies [9de00ee]
- Updated dependencies [b3335c5]
- Updated dependencies [00a3dec]
- Updated dependencies [b776380]
- Updated dependencies [1d806d0]
- Updated dependencies [cf0122e]
- Updated dependencies [7e37249]
- Updated dependencies [29db05a]
- Updated dependencies [87ec511]
  - @commerce-klaus/sfcc-module-resolver@2.1.0
  - @commerce-klaus/sfcc-test-runtime@1.1.0
  - @commerce-klaus/config@1.1.0

## 1.0.4

### Patch Changes

- 2347a1f: Keep Babel dependencies compatible with the import visitor and publish Vitest integration dependencies with compatible semver ranges.
- Updated dependencies [2d4b50c]
  - @commerce-klaus/sfcc-module-resolver@2.0.0

## 1.0.3

### Patch Changes

- Updated dependencies [c40f03c]
  - @commerce-klaus/sfcc-module-resolver@1.9.1

## 1.0.2

### Patch Changes

- Updated dependencies [442aeb1]
  - @commerce-klaus/sfcc-module-resolver@1.9.0

## 1.0.1

### Patch Changes

- 6ffcd68: Accept job step definitions with an empty `description` value.
- Updated dependencies [6ffcd68]
  - @commerce-klaus/sfcc-module-resolver@1.8.1

## 1.0.0

### Major Changes

- 2a25e79: Release the SFCC test runtime and cartridge-aware Vitest integration as stable
  `1.0.0` packages.

### Minor Changes

- d4595b9: Add `@commerce-klaus/config` with shared `commerce-klaus.config.ts` or `.js`
  project configuration and package-level or B2C CLI overrides for cartridge and
  site resolution.

### Patch Changes

- Updated dependencies [4c7c232]
- Updated dependencies [3f2e99a]
- Updated dependencies [2e8bc10]
- Updated dependencies [3c7ce68]
- Updated dependencies [bca10ca]
- Updated dependencies [d4595b9]
- Updated dependencies [2a25e79]
- Updated dependencies [cc29c66]
  - @commerce-klaus/sfcc-module-resolver@1.8.0
  - @commerce-klaus/sfcc-test-runtime@1.0.0

## 0.4.0

### Minor Changes

- 2ae2708: Allow automatic `hooks.json` discovery to be disabled or limited to selected cartridges with the new `hookDiscovery` plugin option. This keeps focused test projects from loading unrelated hook scripts and their platform dependencies while preserving direct runtime hook registration.

### Patch Changes

- Updated dependencies [0260f66]
  - @commerce-klaus/sfcc-module-resolver@1.7.0

## 0.3.0

### Minor Changes

- e8c5d29: Generate project-specific custom job step declarations from effective `steptypes.json` metadata, including parameter, status code, and lifecycle function types, and apply them to metadata-driven Vitest job step loading.

### Patch Changes

- Updated dependencies [e8c5d29]
  - @commerce-klaus/sfcc-module-resolver@1.6.0

## 0.2.0

### Minor Changes

- 2f1e1f5: Add cartridge-aware SFCC module execution and dependency mocking for Vitest.

  The plugin transforms supported cartridge CommonJS patterns, resolves cartridge aliases and super modules, discovers hooks and job steps, and connects cartridge modules to the SFCC test runtime. It includes controller and job-step helpers, lazy cartridge fallbacks, relative and resolved-file mocks, and a public `@commerce-klaus/vitest-sfcc/runtime` entry point. The package is pre-1.0 and provides a migration path from proxyquire-based tests.

### Patch Changes

- 8dce661: Add a shared `SfccModuleResolutionOptions` type for SFCC-aware tooling integrations.

  The Vite and Vitest adapters now derive their cartridge-resolution configuration from the shared resolver type. Their documentation also clarifies when to use module-graph resolution alone and when to use the complete Vitest runtime, transformation, and mocking integration.

- Updated dependencies [2f1e1f5]
- Updated dependencies [2f1e1f5]
- Updated dependencies [8dce661]
  - @commerce-klaus/sfcc-module-resolver@1.5.0
  - @commerce-klaus/sfcc-test-runtime@0.2.0
