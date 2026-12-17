"use strict"
module.exports = function () {
  async function read(values) {
    for await (let value of values) {
      return value
    }
  }
  return { actual: typeof read, expected: "function" }
}
