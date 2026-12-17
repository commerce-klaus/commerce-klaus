"use strict"

const System = require("dw/system/System")

function show() {
  if (System.instanceType === System.PRODUCTION_SYSTEM) {
    response.setStatus(404)
    response.setContentType("application/json")
    response.getWriter().print(JSON.stringify({ error: "Not available on production instances" }))
    return
  }
  if (request.httpMethod !== "GET") {
    response.setStatus(404)
    response.setContentType("application/json")
    response.getWriter().print(JSON.stringify({ error: "Not found" }))
    return
  }

  const tests = require("~/cartridge/scripts/registry.js")
  const results = tests.map(function (test) {
    try {
      const loaded = require("~/cartridge/scripts/tests/" + test.path)
      const result = test.asynchronous
        ? loaded(test.member, test.prototype)
        : test.method
          ? loaded[test.method]()
          : loaded()
      if (test.asynchronous) {
        return {
          name: test.name,
          category: test.category,
          edition: test.edition,
          status: result.available ? "unverified" : "unavailable",
          reason: result.reason,
        }
      }
      return {
        name: test.name,
        category: test.category,
        edition: test.edition,
        status: result.actual === result.expected ? "passed" : "failed",
        passed: result.actual === result.expected,
        actual: result.actual,
        expected: result.expected,
      }
    } catch (error) {
      return {
        name: test.name,
        category: test.category,
        edition: test.edition,
        status: "failed",
        passed: false,
        error: String(error),
      }
    }
  })

  const summary = { total: results.length, passed: 0, failed: 0, unavailable: 0, unverified: 0 }
  results.forEach(function (result) {
    summary[result.status] += 1
  })
  response.setContentType("application/json")
  const body = JSON.stringify({
    compatibilityMode: System.compatibilityMode,
    summary: summary,
    results: results,
  })
  response.getWriter().print(body)
}

show.public = true
exports.Show = show
