"use strict"

module.exports = function () {
  const [first, ...rest] = [1, 2, 3]
  return { actual: first + ":" + rest.join(","), expected: "1:2,3" }
}
