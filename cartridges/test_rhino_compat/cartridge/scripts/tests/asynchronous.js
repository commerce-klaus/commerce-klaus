"use strict"

module.exports = function (member, prototype) {
  if (typeof Promise !== "function") {
    return { available: false, reason: "Promise is not available" }
  }

  const target = prototype ? Promise.prototype : Promise
  if (member && (!target || typeof target[member] !== "function")) {
    return {
      available: false,
      reason: "Promise." + (prototype ? "prototype." : "") + member + " is not available",
    }
  }

  return {
    available: true,
    reason: "Asynchronous behavior is not executed by the synchronous SFRA controller",
  }
}
