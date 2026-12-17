"use strict"

module.exports = function () {
  const values = [2, 3]
  function sum(a, b) {
    return a + b
  }
  return { actual: sum(...values), expected: 5 }
}
