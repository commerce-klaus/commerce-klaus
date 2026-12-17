"use strict"

module.exports = function () {
  const { first: renamed, second = "default" } = { first: "a" }
  return { actual: renamed + "," + second, expected: "a,default" }
}
