"use strict"

module.exports = function () {
  const source = [2, 3]
  const result = [1, ...source, 4]
  return { actual: result.join(","), expected: "1,2,3,4" }
}
