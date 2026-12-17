"use strict"
module.exports = function () {
  function tag(parts, value) {
    return parts[0] + value + parts[1]
  }
  return { actual: tag`a${2}b`, expected: "a2b" }
}
