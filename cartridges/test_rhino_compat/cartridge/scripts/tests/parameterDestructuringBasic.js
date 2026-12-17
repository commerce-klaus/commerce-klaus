"use strict"

module.exports = function () {
  function read({ first, second }) {
    return first + "," + second
  }
  return { actual: read({ first: "a", second: "b" }), expected: "a,b" }
}
