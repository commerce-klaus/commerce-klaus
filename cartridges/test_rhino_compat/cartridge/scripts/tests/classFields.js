"use strict"
module.exports = function () {
  class Example {
    publicValue = 2
    #privateValue = 3
    sum() {
      return this.publicValue + this.#privateValue
    }
  }
  return { actual: new Example().sum(), expected: 5 }
}
