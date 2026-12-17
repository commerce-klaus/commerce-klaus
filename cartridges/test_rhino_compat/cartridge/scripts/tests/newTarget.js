"use strict"
module.exports = function () {
  function Example() {
    this.isConstructor = new.target === Example
  }
  return { actual: new Example().isConstructor, expected: true }
}
