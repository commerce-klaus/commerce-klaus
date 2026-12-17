"use strict"

module.exports = function () {
  const [first, second = "default"] = ["a"]
  return { actual: first + "," + second, expected: "a,default" }
}
