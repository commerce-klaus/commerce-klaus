# sfcc/no-unavailable-globals

Reports `Intl` and `BigInt64Array`, which were unavailable in a compatibility
mode 22.7 [SFCC script runtime](/guide/sfcc-script-runtime) test. References to
local bindings with these names are allowed. Direct and statically named
`globalThis` accesses are checked; dynamically computed names are not.

The test does not establish whether `BigUint64Array` is available. The rule does
not restrict it.

## Default behavior

- 🔴 **Severity:** `error`
- ➖ **Auto-fix:** none; use an appropriate platform API or a project-provided implementation

## Oxlint support

This rule runs in both ESLint and Oxlint.
