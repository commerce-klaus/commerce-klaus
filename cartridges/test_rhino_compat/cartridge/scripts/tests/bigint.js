"use strict"
module.exports = function () {
  return { actual: String(9007199254740993n + 1n), expected: "9007199254740994" }
}
