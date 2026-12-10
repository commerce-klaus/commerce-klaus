# @commerce-klaus/sfcc-module-resolver

## 2.2.1

### Patch Changes

- 29a1fa5: Reuse Salesforce B2C CartridgeResolver semantics for cartridge, relative, modules, and super-module resolution.
- Updated dependencies [12e0edf]
  - @commerce-klaus/config@1.2.0

## 2.2.0

### Minor Changes

- a748faf: Add shared SFCC object metadata parsing, use unambiguous Custom Attribute and Site Preference types to refine `empty()` migration diagnostics, connect parsed Custom API request bodies to generated OAS operation types, and provide an action-oriented `empty()` migration formatter.

## 2.1.1

### Patch Changes

- edd1a61: Match SFCC script module mocks with or without a supported file extension. Export the shared runtime extensions through a dependency-light subpath.

## 2.1.0

### Minor Changes

- 40ffa6f: Add reusable focused OAS contract validation and optional request and response validation for metadata-loaded Custom APIs.
- 9de00ee: Add structured Custom API resolution traces and a `b2c klaus explain custom-api` command for selected, shadowed, and missing registrations.
- b3335c5: Add structured hook and job step resolution traces plus `b2c klaus explain hook` and `b2c klaus explain job-step` commands.
- 00a3dec: Resolve effective Custom API definitions by API and operation ID, and load their registered implementations directly in Vitest tests.
- b776380: Load effective hook implementations from project metadata in Vitest and generate an extension-point registry for typed hook invocation.
- 1d806d0: Explain which configuration source selected the effective cartridge order and report missing cartridges or invalid fallback inputs in module resolution traces.

### Patch Changes

- 29db05a: Support TypeScript 7.1 and newer for cartridge-aware CLI typechecking and generated project types while retaining the TypeScript 5.5–6 tsserver plugin.
- Updated dependencies [7e37249]
- Updated dependencies [87ec511]
  - @commerce-klaus/config@1.1.0

## 2.0.0

### Major Changes

- 2d4b50c: Split the public API into `resolution`, `hooks`, `job-steps`, `custom-apis`, and `project` entry points. The package root now exposes only the resolution API, low-level helpers used only within the package are no longer exported, and redundant `Sfcc` and resolved-state wording has been removed from public names.

## 1.9.1

### Patch Changes

- c40f03c: Prefer existing TypeScript language-service resolutions so the official Salesforce B2C Commerce extension can own Script API and cartridge module resolution while Commerce Klaus supplies generated project types, `module.superModule`, and CLI typechecking. Align cartridge-order discovery with Salesforce's `SFCC_CARTRIDGES` environment variable while retaining `SFCC_CARTRIDGE_PATH` compatibility.

## 1.9.0

### Minor Changes

- 442aeb1: Report invalid job step definitions individually with reusable JSON-path
  diagnostics while continuing to validate valid sibling definitions.

## 1.8.1

### Patch Changes

- 6ffcd68: Accept job step definitions with an empty `description` value.

## 1.8.0

### Minor Changes

- 4c7c232: Add deterministic SFCC project graphs for cartridge precedence, super modules,
  hooks, job steps, and Custom APIs, exposed through `b2c klaus graph` with text,
  JSON, focused module, and Graphviz DOT output.
- 3f2e99a: Compare project graphs for two effective cartridge paths and report added,
  removed, and changed nodes and relationships in text or JSON format.
- 2e8bc10: Add `b2c klaus graph --format mermaid` for embedding SFCC project relationship
  graphs in Markdown and documentation. Project graphs now include statically
  declared SFRA controller routes and their prepend, append, and replace
  relationships.
- 3c7ce68: Add `b2c klaus explain` and a shared resolution trace API that report the
  effective cartridge order, containing cartridge, every attempted file path,
  the selected match, and `module.superModule` fallback lookup.
- bca10ca: Add structured validation for hook registrations, job step definitions, and Custom API contracts, exposed through the new `b2c klaus validate` command.
- d4595b9: Add `@commerce-klaus/config` with shared `commerce-klaus.config.ts` or `.js`
  project configuration and package-level or B2C CLI overrides for cartridge and
  site resolution.
- cc29c66: Show the effective SFRA middleware execution order in project graphs, including
  inherited prepend, append, and replacement behavior. Custom API nodes now also
  link their HTTP method and path to the operation, resolved implementation
  script, and OpenAPI schema. Project graphs can be focused on matching node IDs,
  labels, or paths and traversed by dependency direction and depth.

### Patch Changes

- Updated dependencies [d4595b9]
  - @commerce-klaus/config@1.0.0

## 1.7.0

### Minor Changes

- 0260f66: Add an opt-in generated-types ESLint preset that requires effective job step, Salesforce system hook, and Custom API handler exports to use their generated function signatures. Custom API success values passed to `RESTResponseMgr.createSuccess()` also use the generated operation response type. The rules suggest exact missing or replacement annotations, and `valid-custom-api-export` suggests the required `.public = true` assignment. Expose the shared resolver query used to map effective job step metadata back to a script file.

## 1.6.0

### Minor Changes

- e8c5d29: Generate project-specific custom job step declarations from effective `steptypes.json` metadata, including parameter, status code, and lifecycle function types, and apply them to metadata-driven Vitest job step loading.

## 1.5.0

### Minor Changes

- 2f1e1f5: Add cartridge-aware discovery for hook registrations and `steptypes.json` job definitions.

  The resolver now selects effective hooks and step types by cartridge priority, resolves their script modules, and exposes normalized job parameters, status codes, timeouts, descriptions, and execution capabilities for test-runner integrations.

- 8dce661: Add a shared `SfccModuleResolutionOptions` type for SFCC-aware tooling integrations.

  The Vite and Vitest adapters now derive their cartridge-resolution configuration from the shared resolver type. Their documentation also clarifies when to use module-graph resolution alone and when to use the complete Vitest runtime, transformation, and mocking integration.

## 1.4.0

### Minor Changes

- c9ad493: Add `getHookRegistrationsForScriptFile()` to resolve every Salesforce and project-specific hook registration associated with a script file.

## 1.3.0

### Minor Changes

- 2aa9712: Add shared Custom API discovery and OpenAPI (OAS 3.0) parsing helpers: `findApiJsonFiles`, `findCustomApiDefinitions`, `findOperationByOperationId`, `findSuccessOasResponse`, `getRequiredCustomApiExportsForScriptFile`, `loadOasDocument`, `resolveCustomApiScriptPath`, `resolveOasParameter`, `resolveOasRef`, `resolveOasRequestBody`, and `schemaContainsAdditionalProperties`. These back the Custom API type generation in `@commerce-klaus/typescript-sfcc` and the new `sfcc/valid-custom-api-export`, `sfcc/valid-custom-api-dir-name`, and `sfcc/no-custom-api-additional-properties` rules in `@commerce-klaus/eslint-config-sfcc`.

### Patch Changes

- 1ae5516: Point package homepage metadata to the canonical Commerce Klaus documentation pages and correct the TypeScript package repository directory.

## 1.2.0

### Minor Changes

- 720f46b: Add shared helpers for resolving cartridge hook registrations: `findCartridgeRootForFile`, `getCartridgeHooksJsonPath`, `getHookRegistrationsFromDocument`, `resolveHookScriptPath`, `getRequiredHookExportName`, and `getRequiredHookExportsForScriptFile`.

### Patch Changes

- 720f46b: Split `src/index.ts` into focused internal modules (`cartridge-order.ts`, `module-resolution.ts`, `super-module.ts`, `hooks.ts`) re-exported from `index.ts`. No public API changes.

## 1.1.0

### Minor Changes

- 2606f44: Centralize cartridge root resolution in `@commerce-klaus/sfcc-module-resolver` and reuse it in both plugin packages.

  ## What changed
  - Added shared helpers in resolver:
    - `resolveCartridgesBasePath(basePath, cwd, containingFile?)`
    - `resolveCartridgeRoots(options)`
  - Refactored `@commerce-klaus/vite-plugin-sfcc-modules` to use shared cartridge root resolution.
  - Refactored `@commerce-klaus/babel-plugin-sfcc-modules` to use shared cartridge root resolution.
  - Added resolver tests for base path fallback and shared root resolution.
  - Updated resolver documentation with the new shared APIs.

  ## Why

  Both plugins had near-identical logic for resolving base paths and cartridge roots. This removes duplication and ensures consistent behavior across Babel and Vite integrations.

## 1.0.0

### Major Changes

- 8c07a16: Introduce a new shared package, `@commerce-klaus/sfcc-module-resolver`, to centralize SFCC module resolution and cartridge-order detection.

  Migrate `babel-plugin-sfcc-modules`, `vite-plugin-sfcc-modules`, `typescript-sfcc`, and `eslint-config-sfcc` to use the shared resolver logic for consistent handling of SFCC patterns like `*/`, `~/`, and `module.superModule`.

  Include reusable site-template cartridge-path parsing (`site.xml` `custom-cartridges`) in the shared package and expand the shared package README with usage examples and API documentation.

### Patch Changes

- 856caee: Harmonize `siteTemplatePath` handling across the shared resolver and TypeScript SFCC tooling.

  `@commerce-klaus/sfcc-module-resolver` now exposes a shared `DEFAULT_SITE_TEMPLATE_PATH` constant plus a reusable `resolveSiteTemplatePath()` helper, and falls back to the default `sites/site_template` location when cartridge order is inferred from `site.xml` and only `site` is configured.

  `@commerce-klaus/typescript-sfcc` now uses the shared resolver path logic for custom attribute metadata discovery and supports configuring the site template directory consistently through `siteTemplatePath` and the `sfcc-ts-sync-types --site-template-path <path>` CLI flag.

## 0.1.0

- Initial release.
