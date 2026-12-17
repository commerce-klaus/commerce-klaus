"use strict"
module.exports = function () {
  const object = {
    value() {
      return 2
    },
  }
  return { actual: object.value(), expected: 2 }
}
