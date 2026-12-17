"use strict"
module.exports = function () {
  let value = 0
  try {
    throw new Error("test")
  } catch {
    value = 1
  }
  return { actual: value, expected: 1 }
}
