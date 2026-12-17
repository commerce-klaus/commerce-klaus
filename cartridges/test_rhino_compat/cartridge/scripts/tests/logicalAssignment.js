"use strict"
module.exports = function () {
  let value = 0
  value ||= 2
  value &&= 3
  value ??= 4
  return { actual: value, expected: 3 }
}
