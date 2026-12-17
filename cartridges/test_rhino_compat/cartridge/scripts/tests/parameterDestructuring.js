"use strict"

module.exports = function () {
  function read({ first, second = "default" }) {
    return first + "," + second
  }
  return { actual: read({ first: "a" }), expected: "a,default" }
}
