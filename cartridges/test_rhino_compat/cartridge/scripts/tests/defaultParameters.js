"use strict"
module.exports = function () {
  function read(value = 2) {
    return value
  }
  return { actual: read(), expected: 2 }
}
