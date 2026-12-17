"use strict"
module.exports = function () {
  const { first: renamed } = { first: "a" }
  return { actual: renamed, expected: "a" }
}
