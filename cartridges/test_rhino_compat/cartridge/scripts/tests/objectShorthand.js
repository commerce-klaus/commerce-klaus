"use strict"
module.exports = function () {
  const value = 2
  const object = { value }
  return { actual: object.value, expected: 2 }
}
