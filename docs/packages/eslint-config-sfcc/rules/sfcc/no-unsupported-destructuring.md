# sfcc/no-unsupported-destructuring

Disallows destructuring defaults and array rest in server-side cartridge JavaScript.
These forms fail in the [SFCC script runtime](/guide/sfcc-script-runtime) in
compatibility mode 22.7, including inside function parameters and nested patterns.

Basic array and object destructuring remains available. Object rest and spread
expressions are reported separately by `eslint-plugin-es-x`.

## Default behavior

- 🔴 **Severity:** `error`
- 🛠️ **Auto-fix:** a single object binding with a primitive literal default in a
  standalone variable declaration
- 💡 **Suggestion:** replace simple array rest with `slice`, subject to the
  assumptions below

```js [Invalid]
const { value = "default" } = source
const [head, ...tail] = values
```

```js [Valid]
const value = (function ({ value: value }) {
  return value === void 0 ? "default" : value
})(source)
const head = values[0]
const tail = values.slice(1)
```

The automatic fix evaluates the source and reads its property once. It uses a
function with basic object parameter destructuring, which is supported in
compatibility mode 22.7. More complex defaults, nested patterns, declarations
with comments, and destructuring in parameters require manual migration.

::: warning Review array rest suggestions

The `slice` suggestion is equivalent only for dense ordinary arrays with standard
iteration and no relevant side effects. It is not a general replacement for
iterables, sparse arrays, custom iterators, or overridden `slice` methods.
Review the source before applying the suggestion. Oxlint's `--fix-suggestions`
can apply suggestions without an editor review.

:::

The `eslint-plugin-es-x` rules for object rest and spread still report those
constructs without fixes or suggestions.

## Oxlint support

This rule runs in both ESLint and Oxlint.
