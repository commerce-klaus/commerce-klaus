"use strict"
module.exports = function () {
  async function read() {
    return await 1
  }
  return { actual: typeof read, expected: "function" }
}
