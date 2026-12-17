"use strict"
module.exports = function () {
  const key = "value"
  const object = { [key]: 2 }
  return { actual: object.value, expected: 2 }
}
