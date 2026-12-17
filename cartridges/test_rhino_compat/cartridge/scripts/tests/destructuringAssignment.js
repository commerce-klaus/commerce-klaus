"use strict"
module.exports = function () {
  let first, second
  ;[first, second] = [1, 2]
  return { actual: first + second, expected: 3 }
}
