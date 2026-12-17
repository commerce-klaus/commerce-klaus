"use strict"
module.exports = function () {
  class Example {
    value() {
      return 2
    }
  }
  return { actual: new Example().value(), expected: 2 }
}
