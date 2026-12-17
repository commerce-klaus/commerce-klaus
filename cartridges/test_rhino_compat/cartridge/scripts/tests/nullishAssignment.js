"use strict"
module.exports = function () {
  let value = null
  value ??= 2
  return { actual: value, expected: 2 }
}
