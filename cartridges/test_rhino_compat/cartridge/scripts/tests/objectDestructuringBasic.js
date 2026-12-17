"use strict"

module.exports = function () {
  const { first, second } = { first: "a", second: "b" }
  return { actual: first + "," + second, expected: "a,b" }
}
