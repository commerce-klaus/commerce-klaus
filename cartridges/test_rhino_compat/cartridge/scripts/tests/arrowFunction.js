"use strict"
module.exports = function () {
  const double = (x) => x * 2
  return { actual: double(2), expected: 4 }
}
