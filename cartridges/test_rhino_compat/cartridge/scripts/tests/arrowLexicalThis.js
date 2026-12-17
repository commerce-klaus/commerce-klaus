"use strict"
module.exports = function () {
  const object = {
    value: 2,
    read: function () {
      return (() => this.value)()
    },
  }
  return { actual: object.read(), expected: 2 }
}
