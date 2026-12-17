"use strict"
module.exports = function () {
  function read(first, ...rest) {
    return first + ":" + rest.join(",")
  }
  return { actual: read(1, 2, 3), expected: "1:2,3" }
}
