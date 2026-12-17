"use strict"

module.exports = function () {
  const [first, second] = ["a", "b"]
  return { actual: first + "," + second, expected: "a,b" }
}
