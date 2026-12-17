"use strict"
module.exports = function () {
  let value = 0
  value ||= 2
  return { actual: value, expected: 2 }
}
