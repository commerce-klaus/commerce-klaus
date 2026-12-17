# SFCC script runtime compatibility probes

This diagnostic cartridge tests selected JavaScript features directly on the
[SFCC script runtime](../../docs/guide/sfcc-script-runtime.md). It uses a legacy
controller and does not require SFRA. Its results apply only to the tested
instance and compatibility mode; they do not establish full ECMAScript
conformance or replace application testing.

> **Security warning:** The diagnostic endpoint is publicly accessible and
> exposes runtime capabilities. Use it only on an access-controlled,
> non-production instance. The controller rejects production instances and
> non-GET requests with HTTP 404. Remove the cartridge from the site path and
> the instance after testing; do not include it in production deployments.

## Run the probes

1. Upload `test_rhino_compat` without transpiling its files.
2. Add it temporarily to the desired site's cartridge path.
3. Open
   `https://<host>/on/demandware.store/Sites-<site-id>-Site/<locale>/RhinoCompatibility-Show`.
4. Record the JSON result and the instance's platform release and compatibility
   mode. The response includes `compatibilityMode`, a summary, and individual
   results.
5. Remove the cartridge from the site's cartridge path and the instance.

Each result identifies the probe's name, category, introduction year, and status:

- `passed` or `failed`: execution produced matching or differing
  `actual`/`expected` values, or failed with an `error`.
- `unavailable`: a required Promise API is missing.
- `unverified`: a Promise API exists, but its asynchronous behavior was not
  executed.

A failure can have causes other than an unsupported feature; check the SFCC logs
when necessary. Some probes combine language features, so a failure does not
necessarily identify which feature is missing. The introduction year describes
the feature, not a fully tested ECMAScript edition.

The synchronous controller does not execute Promise callbacks or microtasks.
Async-function and async-generator syntax probes are separate. ES modules,
top-level await, and host functions are outside this matrix.

## Reference result

The [compatibility mode 22.7 snapshot](reference/compatibility-mode-2207.json)
records a run on one non-production instance before the cartridge was formatted
and its declarations were updated. The platform release was not recorded. A
subsequent run of the updated cartridge produced the same results, apart from
three source line numbers in error messages.

For future comparisons, use the same instance and compatibility mode, record
the platform release, and compare individual results as well as the summary.
Error line numbers can change when source files are edited. Differences may
also reflect platform updates rather than changes to the cartridge.

## Add a probe

Register probes in `cartridge/scripts/registry.js`. Each syntax probe lives in
its own module in `cartridge/scripts/tests/` and exports a function returning
`{ actual, expected }`. Built-in API probes are functions in `builtins.js`;
they are invoked and evaluated separately. Use JSON-serializable primitive
results. Separate syntax modules ensure one parser failure does not prevent
other probes from running, provided the platform exposes the error to the
controller.

The probe modules intentionally contain unsupported syntax and APIs. Workspace
formatting and linting apply to them, with targeted lint exceptions for
intentional probe expressions. Check that the expressions under test remain
intact when formatting or editing a probe. Formatting avoids trailing commas in
function arguments, which the SFCC script runtime does not support. The
controller and registry follow the usual SFCC rules. The harness uses `const`
and `let`, so the probes require a
compatibility mode that supports both declarations. The local controller tests
in `packages/eslint-config-sfcc/tests/` validate orchestration, not the SFCC
runtime. Use the
[completed TC39 proposals](https://github.com/tc39/proposals/blob/main/finished-proposals.md)
as a reference when classifying features.
