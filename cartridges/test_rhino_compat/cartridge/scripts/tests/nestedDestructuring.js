"use strict"
module.exports = function () {
  const {
    inner: { value },
  } = { inner: { value: 2 } }
  return { actual: value, expected: 2 }
}
