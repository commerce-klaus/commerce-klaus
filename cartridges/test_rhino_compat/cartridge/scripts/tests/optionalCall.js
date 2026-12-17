"use strict"
module.exports = function () {
  const fn = null
  return { actual: String(fn?.()), expected: "undefined" }
}
