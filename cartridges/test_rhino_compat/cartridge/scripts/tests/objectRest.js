"use strict"

module.exports = function () {
  const { first, ...rest } = { first: "a", second: "b", third: "c" }
  return { actual: first + ":" + rest.second + "," + rest.third, expected: "a:b,c" }
}
