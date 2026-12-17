"use strict"
module.exports = function () {
  class Base {
    value() {
      return 1
    }
  }
  class Derived extends Base {
    value() {
      return super.value() + 1
    }
  }
  return { actual: new Derived().value(), expected: 2 }
}
