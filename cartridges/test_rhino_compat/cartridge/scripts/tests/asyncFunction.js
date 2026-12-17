"use strict"
module.exports = function () {
  async function read() {
    return 1
  }
  return { actual: typeof read().then, expected: "function" }
}
