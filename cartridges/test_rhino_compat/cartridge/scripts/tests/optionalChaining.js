"use strict"
module.exports = function () {
  const value = null
  return { actual: String(value?.property), expected: "undefined" }
}
