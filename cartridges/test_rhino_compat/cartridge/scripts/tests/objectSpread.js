"use strict"

module.exports = function () {
  const source = { first: "a", second: "old" }
  const result = { ...source, second: "b" }
  return { actual: result.first + "," + result.second, expected: "a,b" }
}
