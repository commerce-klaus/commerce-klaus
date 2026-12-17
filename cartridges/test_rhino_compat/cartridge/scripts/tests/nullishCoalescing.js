"use strict"
module.exports = function () {
  return { actual: (0 ?? 1) + ":" + (null ?? 2), expected: "0:2" }
}
