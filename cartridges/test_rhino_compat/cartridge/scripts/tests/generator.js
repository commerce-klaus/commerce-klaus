"use strict"
module.exports = function () {
  function* values() {
    yield 1
    yield 2
  }
  const iterator = values()
  return { actual: iterator.next().value + iterator.next().value, expected: 3 }
}
