"use strict"
module.exports = function () {
  let total = 0
  for (let value of [1, 2, 3]) {
    total += value
  }
  return { actual: total, expected: 6 }
}
