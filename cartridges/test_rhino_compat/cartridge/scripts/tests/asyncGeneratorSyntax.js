"use strict"
module.exports = function () {
  async function* values() {
    yield 1
  }
  return { actual: typeof values, expected: "function" }
}
