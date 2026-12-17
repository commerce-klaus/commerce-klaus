"use strict"
module.exports = function () {
  const value = 2
  const key = "computed"
  const object = { value, [key]: 3 }
  return { actual: object.value + object.computed, expected: 5 }
}
