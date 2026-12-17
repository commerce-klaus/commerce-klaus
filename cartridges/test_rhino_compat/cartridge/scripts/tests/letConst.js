"use strict"
module.exports = function () {
  let value = 1
  {
    const value = 2
    if (value !== 2) return { actual: value, expected: 2 }
  }
  return { actual: value, expected: 1 }
}
