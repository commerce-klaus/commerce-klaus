"use strict"
module.exports = function () {
  let value = 2
  value **= 3
  return { actual: value, expected: 8 }
}
