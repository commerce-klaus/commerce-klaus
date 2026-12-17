# sfcc/no-unicode-codepoint-escapes

Reports Unicode code point escapes such as `\u{1F600}` in identifiers, strings,
and template literals. An escape in a string produced the wrong value in a
compatibility mode 22.7 [SFCC script runtime](/guide/sfcc-script-runtime) test.
This restriction also guards identifiers and templates against the same
escape form; those contexts were not separately verified.

## Default behavior

- 🔴 **Severity:** `error`
- ➖ **Auto-fix:** none; replacing escapes in tagged templates can change their raw values

For ordinary strings, use UTF-16 escapes such as `"\uD83D\uDE00"` where
appropriate. Escaped backslashes such as `"\\u{1F600}"` are not reported.

## Oxlint support

This rule runs in both ESLint and Oxlint.
