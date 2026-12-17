# Changelog

## 2.2.1

### Patch Changes

- d4e421e: Align compatibility checks with SFCC 22.7 runtime probes for numeric separators, Unicode escapes, unavailable globals, and mixed let/const redeclarations.
- df27fe5: Disable Unicorn recommendations and fixes that conflict with SFCC runtime behavior, including the corresponding rules supported by Oxlint.
- 7aac7f7: Report unsupported destructuring defaults and array rest in ESLint and Oxlint, offer a limited default-value fix and array-rest suggestion, and disable Unicorn fixes and suggestions that introduce incompatible syntax.

## 2.2.0

### Minor Changes

- 12e0edf: Support a default cartridge architecture with explicit overrides and unassigned exceptions.

### Patch Changes

- 806c0cf: Disable Oxlint's `typescript/no-require-imports` rule for SFCC cartridge files that use CommonJS.
- Updated dependencies [29a1fa5]
- Updated dependencies [12e0edf]
  - @commerce-klaus/sfcc-module-resolver@2.2.1
  - @commerce-klaus/config@1.2.0

## 2.1.0

### Minor Changes

- 1bed2e1: Run the complete recommended JavaScript rule set over the same server-side cartridge files in Oxlint and ESLint, including restrictions for nullish coalescing, optional chaining, unsupported syntax, and unavailable standard library APIs. Add equivalent Oxlint builders for compatibility modes, generated types, direct storefront policies, empty migration, architecture assignments, and SFCC tests. Extend the focused ESLint fallback to validate JSON job step definitions that Oxlint cannot parse.

## 2.0.1

### Patch Changes

- 19d01f2: Prevent prefer-generated-custom-api-types from crashing on variables declared
  without an initializer when tracing JSON.parse inputs or RESTResponseMgr calls.
  Unknown sources remain ignored in both ESLint and Oxlint.

## 2.0.0

### Major Changes

- f481469: Require Node.js `^22.22.2` or `>=24.15.0` and certify the Node 22 minimum in CI.

### Minor Changes

- fe6096c: Add an opt-in SFCC test preset for ESLint and Oxlint. The rules catch concurrent
  tests sharing runtime state, eager SFCC module imports alongside runtime setup,
  unmanaged access to SFCC test globals, runtime setup in hoisted Vitest mock
  factories, and non-absolute exact-file mock paths without applying cartridge
  language restrictions to tests.

  Guard against native cartridge require calls and tilde imports outside configured
  cartridges. Extend the opt-in file-extension rule to static value imports and
  runtime mock identifiers, also exposing it through the test plugin. Import fixes
  use shared resolution; context-dependent mock keys are reported without rewriting.

  Report Proxyquire imports, require calls, and re-exports as migration warnings in
  the test preset. Diagnostics point to loading sites, including aliases and chained
  configuration, without automatically changing call-through or cache behavior.

  Extend managed-global warnings to Vitest global stubs and static Reflect/Object
  operations. Add opt-in runtime cleanup checks with suite-aware afterEach
  recognition and an explicit externalCleanup option for central setup files.
  Vitest mock resets and active-runtime replacement do not count as cleanup.

  Recognize runtime bindings assigned in lifecycle hooks consistently across mock
  path, extension, hoisting, and eager-import checks. Report SFCC imports executed
  directly inside vi.hoisted(), and add opt-in no-stale-runtime-reference warnings
  for active runtime instances captured before beforeEach replaces them.

- a748faf: Add shared SFCC object metadata parsing, use unambiguous Custom Attribute and Site Preference types to refine `empty()` migration diagnostics, connect parsed Custom API request bodies to generated OAS operation types, and provide an action-oriented `empty()` migration formatter.

### Patch Changes

- 6a43b3c: Only offer `empty()` migration code actions when the replacement preserves argument evaluation, and keep stateful expressions as manual-review diagnostics.
- 9db2499: Clarify `empty()` migration diagnostics with inferred types, redundant-condition guidance, and safer review instructions for repeated expressions.
- 37b8327: Use explicit SFCC JSDoc receiver types to refine metadata-aware `empty()` diagnostics without TypeScript parser services.
- Updated dependencies [a748faf]
  - @commerce-klaus/sfcc-module-resolver@2.2.0

## 1.15.1

### Patch Changes

- 73d3062: Keep `prefer-explicit-empty-check` autofixes safe for legacy runtime values by preserving null guards and leaving member access and negated checks as suggestions.

## 1.15.0

### Minor Changes

- de3f3d2: Make legacy migrations more targeted with exported-route-aware SiteGenesis require diagnostics, separate storefront and general template-rendering policies, and exact path allowances for proprietary module syntax.
- 1c42603: Split `empty()` migration into two recommended warnings: `sfcc/prefer-explicit-empty-check` offers behavior-preserving replacements for known value types, while `sfcc/no-ambiguous-empty` asks for better JSDoc information instead of guessing. Keep `sfcc/no-empty-global` as an opt-in strict ban.
- e3c960c: Add an Oxlint builder for the safe `empty()` migration workflow, including shared cartridge globs and client or static exclusions.
- 0fd04c6: Add an ESLint migration preset that inventories every SFCC `empty()` call, safely fixes known argument types in batches, and leaves ambiguous or side-effect-sensitive calls for explicit review.
- 7e37249: Define cartridge architecture roles once in the shared project configuration and reuse the same Storefront Next, PWA, SFRA, and SiteGenesis policies through ESLint or Oxlint architecture builders.

### Patch Changes

- Updated dependencies [40ffa6f]
- Updated dependencies [9de00ee]
- Updated dependencies [b3335c5]
- Updated dependencies [00a3dec]
- Updated dependencies [b776380]
- Updated dependencies [1d806d0]
- Updated dependencies [7e37249]
- Updated dependencies [29db05a]
- Updated dependencies [87ec511]
  - @commerce-klaus/sfcc-module-resolver@2.1.0
  - @commerce-klaus/config@1.1.0

## 1.14.0

### Minor Changes

- 9e18659: Allow standard asterisk-prefixed JSDoc comments for SFCC type annotations by disabling `unicorn/no-asterisk-prefix-in-documentation-comments`.

### Patch Changes

- Updated dependencies [2d4b50c]
  - @commerce-klaus/sfcc-module-resolver@2.0.0

## 1.13.0

### Minor Changes

- 442aeb1: Report invalid job step definitions individually with reusable JSON-path
  diagnostics while continuing to validate valid sibling definitions.

### Patch Changes

- Updated dependencies [442aeb1]
  - @commerce-klaus/sfcc-module-resolver@1.9.0

## 1.12.3

### Patch Changes

- 6ffcd68: Accept job step definitions with an empty `description` value.
- Updated dependencies [6ffcd68]
  - @commerce-klaus/sfcc-module-resolver@1.8.1

## 1.12.2

### Patch Changes

- 5775694: Validate the npm Trusted Publishing release workflow.

## 1.12.1

### Patch Changes

- 9a0ba6b: Disable `unicorn/no-for-each` to prevent unsafe `for...of` replacements for SFCC host objects, and document why SFCC compatibility overrides are required.

## 1.12.0

### Minor Changes

- 562409d: Add `compatibility-21.2` and `compatibility-22.7` presets for projects targeting older SFCC compatibility modes. Keep the recommended config aligned with the current Script API and prevent Unicorn from suggesting unsupported runtime APIs or syntax.

### Patch Changes

- 21b198d: Add the recommended `sfcc/no-string-raw` rule to prevent Rhino `ConsString` values from leaking into Java-backed SFCC APIs, with an auto-fix for static tagged templates. Disable `unicorn/prefer-string-raw` because its suggestions are unsafe for affected SFCC Rhino versions.

## 1.11.0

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
- Updated dependencies [cc29c66]
  - @commerce-klaus/sfcc-module-resolver@1.8.0
  - @commerce-klaus/config@1.0.0

## 1.10.0

### Minor Changes

- 69b176f: Add the opt-in `sfcc/require-file-extension` rule to enforce explicit SFCC runtime file extensions and safely fix module paths resolved through cartridge precedence.

## 1.9.0

### Minor Changes

- 8064efb: Add `sfcc/prefer-tilde-require-path` to enforce `~/` imports for modules in the current cartridge, and enable it in the PWA and Storefront Next presets.

### Patch Changes

- f1cf985: Suggest `~/` before a named cartridge path for unambiguous local `*/` imports, and preserve the original string delimiter in replacements.

## 1.8.3

### Patch Changes

- 2dbca60: Require named cartridge imports instead of `*/` lookup in the PWA and Storefront Next presets, and suggest an explicit import when `sfcc/no-proprietary-module-syntax` finds exactly one matching cartridge.
- e2f4b2a: Report unresolved `module.superModule` references when cartridge existence checks are enabled.
- 7ca08b0: Report missing CommonJS exports required by effective script module and chunk script module job step definitions.

## 1.8.2

### Patch Changes

- 0b869c1: Allow Custom API success response annotations to combine the generated response
  type with explicit union and intersection constituents, and safely parse nested
  object types in JSDoc suggestions.

## 1.8.1

### Patch Changes

- 4550fec: Only suggest generated hook types that exist in the synchronized
  `typescript-sfcc` hook declarations, avoiding invalid aliases for OCAPI and
  unsupported system hooks.

## 1.8.0

### Minor Changes

- 0260f66: Add an opt-in generated-types ESLint preset that requires effective job step, Salesforce system hook, and Custom API handler exports to use their generated function signatures. Custom API success values passed to `RESTResponseMgr.createSuccess()` also use the generated operation response type. The rules suggest exact missing or replacement annotations, and `valid-custom-api-export` suggests the required `.public = true` assignment. Expose the shared resolver query used to map effective job step metadata back to a script file.

### Patch Changes

- Updated dependencies [0260f66]
  - @commerce-klaus/sfcc-module-resolver@1.7.0

## 1.7.2

### Patch Changes

- 2a4efdf: Disable Node.js and browser globals inherited from earlier flat config entries while preserving CommonJS and SFCC runtime globals.

## 1.7.1

### Patch Changes

- 927064b: Prevent polynomial regular expression denial of service when normalizing cartridge directory paths.
- Updated dependencies [2f1e1f5]
- Updated dependencies [8dce661]
  - @commerce-klaus/sfcc-module-resolver@1.5.0

## 1.7.0

### Minor Changes

- 09e9b98: Add the opt-in `sfcc/no-rhino-extensions`, `sfcc/no-platform-globals`, and `sfcc/prefer-native-collections` rules for projects that deliberately favor standard JavaScript and explicit platform boundaries.
- 9a2a006: Correct the storefront architecture policies: keep `sitegenesis/no-global-require` enabled across all presets, reject Pipeline API access except for SiteGenesis Pipelines, and allow controller files in the SiteGenesis Pipelines preset.
- 98e0eb5: Add the opt-in `sfcc/no-service-framework` rule to reject `dw/svc/*` dependencies in selected cartridges.
- 1f929b6: Add the opt-in `sfcc/no-controllers` rule and composable Storefront Next, PWA, SFRA, SiteGenesis Controllers, and SiteGenesis Pipelines policy presets. The `createStorefrontConfig()` helper can apply a policy to all or selected cartridges in mixed-architecture repositories.
- 2ad2256: Add the opt-in `sfcc/no-forms` rule to reject the `dw/web/Form*` module family and scope-resolved SFRA `server.forms` access.
- 8c40eb3: Add the opt-in `sfcc/no-isml-rendering` rule to disallow ISML modules, template modules, and SFRA response rendering in headless cartridges.
- 2ad2256: Expand the PWA and Storefront Next presets with `sfcc/no-forms` so headless cartridges cannot depend on SFCC or SFRA form APIs.
- fab51c8: Add the opt-in `sfcc/no-page-designer` rule to reject static `dw/experience/*` imports in cartridges that must remain independent of Page Designer.
- 8c40eb3: Add the opt-in `sfcc/no-pipeline-api` rule to prevent JavaScript from loading the legacy `dw/system/Pipeline` API.
- 882d215: Add the opt-in `sfcc/no-dw-api` rule for portable cartridges. It rejects static `dw/*` imports and supports allow-listing exact modules or namespaces ending in `/*`.
- 271fd33: Add the opt-in `sfcc/no-proprietary-module-syntax` rule to prohibit `*/` and `~/` require paths and `module.superModule` with a configurable allow list.
- c9ad493: Add the opt-in `sfcc/no-hooks` rule to reject registered Salesforce and project-specific hook implementation scripts in selected cartridges.
- 3a486fd: Add the opt-in `sfcc/no-custom-api` rule to reject JavaScript below `cartridge/rest-apis/` in cartridges that must not expose Custom APIs.
- 8c40eb3: Expand the storefront architecture presets with explicit Pipeline API, SFRA server, and ISML rendering policies. Headless presets reject all three features, SFRA rejects Pipeline API access, and SiteGenesis presets reject the SFRA server module.
- 8c40eb3: Add the opt-in `sfcc/no-sfra-server` rule to prevent the SFRA `server` module from being used by incompatible storefront architectures.

### Patch Changes

- Updated dependencies [c9ad493]
  - @commerce-klaus/sfcc-module-resolver@1.4.0

## 1.6.1

### Patch Changes

- 0d5ae31: Accept Custom API handlers marked public on their local binding before assignment to the endpoint export.

## 1.6.0

### Minor Changes

- 2aa9712: Add `sfcc/no-custom-api-additional-properties`, `sfcc/no-custom-api-response-methods`, and `sfcc/valid-custom-api-dir-name` rules. They enforce supported request body schemas, JSON responses through `RESTResponseMgr`, and valid Custom API directory names.
- 2aa9712: Add `sfcc/valid-custom-api-export` rule. It requires a static CommonJS export marked `public = true` for each [Custom API](https://developer.salesforce.com/docs/commerce/commerce-api/guide/custom-apis.html) endpoint mapped to a script file in the rest-apis `api.json`, surfacing missing or non-public endpoint exports directly through ESLint.

### Patch Changes

- 1ae5516: Point all ESLint rule documentation URLs to their canonical pages on the Commerce Klaus documentation site.
- 1ae5516: Point package homepage metadata to the canonical Commerce Klaus documentation pages and correct the TypeScript package repository directory.
- Updated dependencies [2aa9712]
- Updated dependencies [1ae5516]
  - @commerce-klaus/sfcc-module-resolver@1.3.0

## 1.5.1

### Patch Changes

- a0bb827: Disable Unicorn rules that are incompatible with SFCC/Rhino and conflict with the project compatibility configuration.

## 1.5.0

### Minor Changes

- 4d9dda0: Add an Oxlint preset and plugin subpath exports. The preset runs compatible SFCC and SiteGenesis rules in Oxlint, while `eslintAfterOxlint` provides a focused ESLint follow-up for rules Oxlint cannot run.
- 720f46b: Add `sfcc/valid-hook-export` rule. It requires a static CommonJS export for each Salesforce `dw.*` hook method registered for a file in the cartridge's `hooks.json`, surfacing the same check `sfcc-ts-typecheck` performs directly through ESLint (editors and lint-only CI steps).

### Patch Changes

- 9a382ef: Make the ESLint fallback parser optional. The Oxlint preset and the package root no longer require `@typescript-eslint/parser`; install it only when using the `configs/eslint-after-oxlint` fallback.
- Updated dependencies [720f46b]
- Updated dependencies [720f46b]
  - @commerce-klaus/sfcc-module-resolver@1.2.0

## 1.4.2

### Patch Changes

- 5aba63c: Align type-aware test fixtures for `sfcc/no-string-equals`, `sfcc/no-empty-global`, and `sfcc/valid-require-path` with SFCC's JSDoc-typed JavaScript convention instead of plain `.ts` files, and stop testing ES module syntax rejection through a `.mjs` file since SFCC code is always plain `.js`. Also convert a `typescript-sfcc` test fixture simulating a cartridge script from `.ts` to `.js` with `// @ts-check` + JSDoc-style `require(...)`. No rule or runtime behavior changes.

## 1.4.1

### Patch Changes

- b691eb0: Disable `unicorn/no-for-loop` to avoid false positives with e.g. `dw.util.Collection`

## 1.4.0

### Minor Changes

- 1259ef3: Bring back unicorn/no-array-sort ignore

## 1.3.3

### Patch Changes

- 7bb3115: Allow documented ES2015+ APIs and supported syntax in SFCC compatibility rules.

## 1.3.2

### Patch Changes

- 8099634: Migrate from `eslint-plugin-es` to `eslint-plugin-es-x` in the SFCC recommended config.
  - replace `eslint-plugin-es` + `@eslint/compat` with `eslint-plugin-es-x`
  - apply `restrict-to-es2015` as the baseline and keep SFCC-specific overrides in a separate layer
  - switch rule IDs from `es/*` to `es-x/*`
  - update tests and documentation to match the new baseline wiring and explicitly allowed ES2015+ features

## 1.3.1

### Patch Changes

- e315a2d: Allow usage of JavaScript Generators

  ```js
  const Logger = require("dw/system/Logger")

  function* greet() {
    yield "Hello"
    yield "World"
  }

  const generator = greet()
  for (const value of generator) {
    Logger.info(value)
  }
  ```

## 1.3.0

### Minor Changes

- d865600: Make `sfcc/no-empty-global` type-aware suggestion narrowing more conservative for mixed union types.

  When multiple value categories are present in the inferred type (for example string/object/nullable combinations), keep broad fallback suggestions instead of forcing a single replacement.

  Add fixture-based coverage for the mixed union case.

- 9c115e6: Add fixture coverage for `sfcc/no-string-equals` to validate string type-alias receivers in type-aware mode.

  This protects against regressions where `type Alias = string` values using `.equals(...)` might be missed.

- 1bd59dd: Improve `sfcc/valid-require-path` with conservative type-aware validation for indirect `require(...)` calls.

  When TypeScript parser type information is available, identifier arguments with an exact string-literal type are validated like direct string literals.

  Without type information (or for non-literal/ambiguous identifier types), keep existing behavior unchanged and continue to ignore dynamic `require(...)` arguments.

  Add dedicated fixture-based tests and documentation for the new behavior.

### Patch Changes

- de0b49b: Improve `sfcc/no-empty-global` with type-aware suggestion narrowing when TypeScript parser type information is available.

  Add stable fixture-based tests (with a dedicated `tsconfig.json`) to verify typed `empty(...)` suggestions for object-like and string values.

  Keep existing fallback behavior unchanged when type information is not available.

- 3c3592d: Refactor shared TypeScript parser-services access into a reusable internal utility for SFCC rules.

  Migrate `sfcc/no-empty-global`, `sfcc/no-string-equals`, and `sfcc/valid-require-path` to use the shared type-aware utility while preserving existing fallback behavior when type information is unavailable.

  Extend `sfcc/valid-require-path` fixture coverage for indirect `const` template-literal `require(...)` arguments.

- 22729cb: Harden `sfcc/no-string-equals` with stable fixture-based type-aware tests.

  When TypeScript parser type information is available, keep reporting `string` receivers (including String augmentation cases) and skip clearly non-string receivers with custom `equals(...)` methods.

  Without type information, keep the existing fallback behavior unchanged and continue reporting `.equals(...)` calls.

- 0d91916: Enhance SFCC rule precision by validating dynamic `import(...)` paths in `sfcc/valid-require-path` with conservative type-aware fallback behavior.

  Improve `sfcc/no-string-equals` safety by reporting optional-chaining calls without offering unsafe strict-equality suggestions.

## 1.2.12

### Patch Changes

- bd5b7db: Add a new `sfcc/no-string-equals` rule to disallow Java-style `.equals(...)` calls and suggest strict equality (`===`) instead.

  When TypeScript parser type information is available, only report calls for string-like receivers and skip clearly non-string receivers.

  Without TypeScript parser type information, keep the existing strict fallback behavior and report `.equals(...)` calls.

## 1.2.11

### Patch Changes

- 5539459: Improve `sfcc/no-empty-global` suggestions for nullable object references.
  - add an extra `!value` suggestion for identifiers and member expressions when a null or nullable object reference check may be appropriate
  - clarify in the rule documentation when a nullable reference check is a reasonable replacement for `empty(...)`
  - keep the existing explicit suggestions for strings, arrays, plain objects, and SFCC collections

- 344a27d: Fix `sfcc/no-empty-global` to report only true environment-global `empty()` calls.
  - ignore shadowed/local `empty` identifiers (for example function declarations and parameters)
  - keep reporting SFCC global `empty()` usage with the existing suggestions
  - add regression tests for local shadowing cases

## 1.2.10

### Patch Changes

- ffe0c75: Test patch release for the simplified Changesets-based publish workflow.

## 1.2.9

### Patch Changes

- 320e98a: Test patch release for the simplified Changesets-based publish workflow.

## 1.2.8

### Patch Changes

- 8c8dcf1: Test patch release for the simplified Changesets-based publish workflow.

## 1.2.7

### Patch Changes

- fccde03: Test patch release for the simplified Changesets-based publish workflow.

## 1.2.6

### Patch Changes

- 70ee1ae: Trigger a patch release for `@commerce-klaus/eslint-config-sfcc` to validate tag alignment on main and release creation.

## 1.2.5

### Patch Changes

- 86c5515: Trigger another patch release for `@commerce-klaus/eslint-config-sfcc` to validate tag and GitHub release creation.

## 1.2.4

### Patch Changes

- f49bbad: Trigger a patch release for `@commerce-klaus/eslint-config-sfcc` to verify the final release workflow behavior.

## 1.2.3

### Patch Changes

- 7effb0a: Trigger a patch release for `@commerce-klaus/eslint-config-sfcc` to verify tag and GitHub release note generation from changelog.

## 1.2.2

### Patch Changes

- 90a6e3e: Trigger a patch release for `@commerce-klaus/eslint-config-sfcc` to validate the release workflow (publish, tagging, and GitHub release creation).

## 1.2.1

### Patch Changes

- 0b50bd3: Fix `sfcc/no-empty-global` suggestions so they replace the full `empty(...)` call and include suggestions for identifier/member-expression arguments.

## 1.2.0

### Minor Changes

- 002b818: Add an SFCC-specific lint rule that disallows the `empty()` global and document it in the package README.

### Patch Changes

- 8c07a16: Introduce a new shared package, `@commerce-klaus/sfcc-module-resolver`, to centralize SFCC module resolution and cartridge-order detection.

  Migrate `babel-plugin-sfcc-modules`, `vite-plugin-sfcc-modules`, `typescript-sfcc`, and `eslint-config-sfcc` to use the shared resolver logic for consistent handling of SFCC patterns like `*/`, `~/`, and `module.superModule`.

  Include reusable site-template cartridge-path parsing (`site.xml` `custom-cartridges`) in the shared package and expand the shared package README with usage examples and API documentation.

- 8ac5337: Migrate to TypeScript 7

  TypeScript 7 ships without a programmatic API (coming in 7.1). All packages that
  depend on the TypeScript compiler API now use `@typescript/typescript6` as their
  `typescript` devDependency while keeping the native TS7 binary available via
  `@typescript/native-preview` for faster builds. The peer dependency
  `typescript: ">=5.5.0"` remains unchanged.

  A patch for `eslint-plugin-sonarjs@4.1.0` is included to guard the top-level
  `ts.SyntaxKind.FunctionType` access with optional chaining so the plugin loads
  without crashing when the TypeScript API is unavailable.

- Updated dependencies [8c07a16]
- Updated dependencies [856caee]
  - @commerce-klaus/sfcc-module-resolver@1.0.0

## 1.1.0

### Minor Changes

- 3fde52a: Added new rule ignores for eslint-plugin-unicorn
  - `unicorn/logical-assignment-operators`
  - `unicorn/no-computed-property-existence-check`
  - `unicorn/prefer-iterator-to-array-at-end`
  - `unicorn/prefer-logical-operator-over-ternary`
  - `unicorn/prefer-unicode-code-point-escapes`

### Patch Changes

- 78684ee: Add per-rule Markdown documentation pages and link them from the rule metadata so ESLint diagnostics point to the detailed rule docs.

## 1.0.0

### Major Changes

- f99d236: Initial Commerce Klaus release baseline for `@commerce-klaus/eslint-config-sfcc`.
  - Prepare the first scoped release under the Commerce Klaus organization.
  - Continues [@jenssimon/eslint-config-sfcc](https://github.com/jenssimon/eslint-config-sfcc).

All notable changes to this package are documented in this file.

## Unreleased

- Initial release from this monorepo is not published yet.
- Package lineage: previously published as `@jenssimon/eslint-config-sfcc`.
- Migration guidance from v4 remains in the README section "Migrating from v4".
