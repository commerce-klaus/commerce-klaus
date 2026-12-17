"use strict"
module.exports = function () {
  let value = 1
  value &&= 2
  return { actual: value, expected: 2 }
}
