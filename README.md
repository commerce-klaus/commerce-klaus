# Commerce Klaus

Pragmatic developer tooling for Salesforce Commerce Cloud (SFCC). Commerce Klaus brings cartridge-aware resolution, runtime compatibility checks, and type information into modern JavaScript workflows.

## Packages

| Package                                                                                                                | Purpose                                                        |
| ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| [`@commerce-klaus/config`](https://www.npmjs.com/package/@commerce-klaus/config)                                       | Shared project configuration for Commerce Klaus tools          |
| [`@commerce-klaus/b2c-plugin`](https://www.npmjs.com/package/@commerce-klaus/b2c-plugin)                               | Commerce Klaus commands for the Salesforce B2C CLI             |
| [`@commerce-klaus/eslint-config-sfcc`](https://www.npmjs.com/package/@commerce-klaus/eslint-config-sfcc)               | SFCC script runtime compatibility and correctness rules        |
| [`@commerce-klaus/typescript-sfcc`](https://www.npmjs.com/package/@commerce-klaus/typescript-sfcc)                     | Cartridge-aware TypeScript tooling and generated project types |
| [`@commerce-klaus/vite-plugin-sfcc-modules`](https://www.npmjs.com/package/@commerce-klaus/vite-plugin-sfcc-modules)   | SFCC module resolution for other Vite-based tooling            |
| [`@commerce-klaus/babel-plugin-sfcc-modules`](https://www.npmjs.com/package/@commerce-klaus/babel-plugin-sfcc-modules) | SFCC module resolution for Babel-based tooling                 |
| [`@commerce-klaus/sfcc-module-resolver`](https://www.npmjs.com/package/@commerce-klaus/sfcc-module-resolver)           | Shared cartridge and module resolution utilities               |
| [`@commerce-klaus/vitest-sfcc`](https://www.npmjs.com/package/@commerce-klaus/vitest-sfcc)                             | Cartridge-aware runtime and dependency mocking for Vitest      |
| [`@commerce-klaus/sfcc-test-runtime`](https://www.npmjs.com/package/@commerce-klaus/sfcc-test-runtime)                 | Framework-independent SFCC test runtime modules                |

## Examples

- [`eslint-typescript-sfcc`](examples/eslint-typescript-sfcc) combines the recommended ESLint config, cartridge-aware JavaScript type checking, and the SFCC-aware Vitest runtime.
- [`oxlint-eslint-sfcc`](examples/oxlint-eslint-sfcc) combines Oxlint, ESLint fallback rules, SFCC-aware type checking, and Vite module resolution.

## Runtime compatibility tool

The [`test_rhino_compat`](cartridges/test_rhino_compat) cartridge checks JavaScript support on a non-production SFCC instance.

## Documentation

Guides, package references, ESLint rule documentation, and the ideas behind the project are available at:

**[commerce-klaus.github.io/commerce-klaus](https://commerce-klaus.github.io/commerce-klaus/)**

## Development

This monorepo uses [Vite+](https://viteplus.dev/) and pnpm workspaces. Node.js
`^22.22.2` or `>=24.15.0` is required.

```bash
vp install
vp run ready
```

Start the documentation site locally with:

```bash
vp run docs:dev
```

User-facing changes require a Changeset:

```bash
vp run changeset
```

## Contributing

Contributions are welcome. Open an issue to discuss bugs or larger changes, and include tests and a Changeset with release-relevant pull requests.

## License

[MIT](LICENSE)
