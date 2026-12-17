import type { Linter } from "eslint"

// Disable eslint-plugin-unicorn rules whose suggestions are unsupported by
// SFCC/Rhino or conflict with the SFCC compatibility rules.
const unicorn: Linter.RulesRecord = {
  "unicorn/iteration-fallback-style": "off", // Fallback fixes can introduce nullish coalescing.
  "unicorn/logical-assignment-operators": "off", // Logical assignment syntax is unsupported.
  "unicorn/no-asterisk-prefix-in-documentation-comments": "off", // SFCC uses standard JSDoc annotations.

  "unicorn/no-array-sort": "off", // Array#toSorted is unavailable.
  "unicorn/no-array-sort-for-min-max": "off", // Suggestions introduce spread syntax.
  "unicorn/no-array-reverse": "off", // Array#toReversed is unavailable.
  "unicorn/no-array-splice": "off", // Array#toSpliced is unavailable.
  "unicorn/no-computed-property-existence-check": "off", // Object.hasOwn is unavailable.
  "unicorn/no-useless-iterator-to-array": "off", // Iterator helpers are unavailable.

  "unicorn/no-for-loop": "off", // SFCC collections are not Rhino iterables.
  "unicorn/no-for-each": "off", // for-of replacements can break SFCC host objects.
  "unicorn/no-immediate-mutation": "off", // Fixes can introduce spread syntax.
  "unicorn/no-null": "off", // SFCC APIs and explicit empty checks distinguish null and undefined.
  "unicorn/no-this-outside-of-class": "off", // Object methods can use this without classes.
  "unicorn/no-typeof-undefined": "off", // Direct global access can throw when a global is absent.
  "unicorn/no-unnecessary-polyfills": "off", // Browser and Node targets do not describe SFCC.

  "unicorn/numeric-separators-style": "off", // Non-decimal forms remain unverified.

  "unicorn/prefer-aggregate-error": "off", // AggregateError is unavailable.
  "unicorn/prefer-array-flat": "off", // Array#flat is unavailable.
  "unicorn/prefer-array-flat-map": "off", // Array#flatMap is unavailable.
  "unicorn/prefer-array-find": "off", // Array#find and Array#findLast are unavailable.
  "unicorn/prefer-array-from-async": "off", // Array.fromAsync is unavailable.
  "unicorn/prefer-array-last-methods": "off", // Array#findLast methods are unavailable.
  "unicorn/prefer-at": "off", // Array#at is unavailable.
  "unicorn/prefer-class-fields": "off", // Class fields are unsupported syntax.
  "unicorn/prefer-default-parameters": "off", // Default parameters are unsupported syntax.
  "unicorn/prefer-dispose": "off", // Explicit resource management syntax is unsupported.
  "unicorn/prefer-error-is-error": "off", // Error.isError is unavailable.
  "unicorn/prefer-get-or-insert-computed": "off", // Map#getOrInsertComputed is unavailable.
  "unicorn/prefer-group-by": "off", // Object.groupBy and Map.groupBy are unavailable.
  "unicorn/prefer-iterator-helpers": "off", // Iterator helpers are unavailable.
  "unicorn/prefer-iterator-concat": "off", // Iterator.concat is unavailable.
  "unicorn/prefer-iterator-to-array": "off", // Iterator#toArray is unavailable.
  "unicorn/prefer-iterator-to-array-at-end": "off", // Iterator#toArray is unavailable.
  "unicorn/prefer-iterator-zip": "off", // Iterator.zip is unavailable.
  "unicorn/prefer-logical-operator-over-ternary": "off", // Can suggest unsupported nullish syntax.
  "unicorn/prefer-modern-math-apis": "off", // Suggested Math APIs are unavailable.
  "unicorn/prefer-map-from-entries": "off", // Fixes can introduce spread syntax.
  "unicorn/prefer-module": "off", // Cartridge modules use CommonJS.
  "unicorn/prefer-optional-catch-binding": "off", // Optional catch bindings are unsupported syntax.
  "unicorn/prefer-object-destructuring-defaults": "off", // Destructuring defaults are unsupported.
  "unicorn/prefer-private-class-fields": "off", // Private fields are unsupported syntax.
  "unicorn/prefer-promise-try": "off", // Promise.try is unavailable.
  "unicorn/prefer-promise-with-resolvers": "off", // Promise.withResolvers is unavailable.
  "unicorn/prefer-queue-microtask": "off", // queueMicrotask is unavailable.
  "unicorn/prefer-reflect-apply": "off", // Reflect is unavailable.
  "unicorn/prefer-regexp-escape": "off", // RegExp.escape is unavailable.
  "unicorn/prefer-set-methods": "off", // Modern Set methods are unavailable.
  "unicorn/prefer-single-replace": "off", // Fixes can introduce String#replaceAll.
  "unicorn/prefer-smaller-scope": "off", // Fixes can introduce unsafe loop-scoped const bindings.
  "unicorn/prefer-string-raw": "off", // String.raw can produce incompatible Rhino strings.
  "unicorn/prefer-string-match-all": "off", // String#matchAll is unavailable.
  "unicorn/prefer-structured-clone": "off", // structuredClone is unavailable.
  "unicorn/prefer-string-replace-all": "off", // String#replaceAll is unavailable.
  "unicorn/prefer-spread": "off", // Spread syntax is unsupported.
  "unicorn/prefer-temporal": "off", // Temporal is not part of the supported runtime baseline.
  "unicorn/prefer-uint8array-base64": "off", // Uint8Array base64 methods are unavailable.
  "unicorn/prefer-uint8array-hex": "off", // Uint8Array hex methods are unavailable.
  "unicorn/prefer-unicode-code-point-escapes": "off", // Code point escapes are unsupported syntax.

  // ⚠️ e.g. `dw.io.FileWriter` needs uppercase `UTF-8` encoding, but this rule enforces lowercase `utf-8`.
  "unicorn/text-encoding-identifier-case": "off", // SFCC expects uppercase encoding names.
}

export default unicorn
