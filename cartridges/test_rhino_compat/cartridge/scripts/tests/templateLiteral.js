"use strict"
module.exports = function () {
  const value = "world"
  return { actual: `hello ${value}`, expected: "hello world" }
}
