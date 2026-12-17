"use strict"

function check(actual, expected) {
  return { actual: actual, expected: expected }
}

module.exports = {
  objectAssign: function () {
    return check(Object.assign({ a: 1 }, { b: 2 }).b, 2)
  },
  objectKeys: function () {
    return check(Object.keys({ a: 1 }).join(","), "a")
  },
  objectCreate: function () {
    return check(Object.create({ a: 1 }).a, 1)
  },
  objectFreeze: function () {
    return check(Object.isFrozen(Object.freeze({ a: 1 })), true)
  },
  objectDefineProperty: function () {
    const object = {}
    Object.defineProperty(object, "a", { value: 1, enumerable: true })
    return check(object.a + ":" + Object.keys(object).join(","), "1:a")
  },
  objectIs: function () {
    return check(Object.is(NaN, NaN) && !Object.is(0, -0), true)
  },
  objectEntries: function () {
    return check(Object.entries({ a: 1 })[0].join(":"), "a:1")
  },
  objectValues: function () {
    return check(Object.values({ a: 1 })[0], 1)
  },
  objectDescriptors: function () {
    return check(Object.getOwnPropertyDescriptors({ a: 1 }).a.value, 1)
  },
  objectFromEntries: function () {
    return check(Object.fromEntries([["a", 1]]).a, 1)
  },
  objectHasOwn: function () {
    return check(Object.hasOwn({ a: 1 }, "a") && !Object.hasOwn({}, "toString"), true)
  },
  arrayFrom: function () {
    return check(Array.from("abc").join(","), "a,b,c")
  },
  arrayOf: function () {
    return check(Array.of(2, 3).join(","), "2,3")
  },
  arrayIsArray: function () {
    return check(Array.isArray([]) && !Array.isArray({}), true)
  },
  arrayMap: function () {
    return check(
      [1, 2]
        .map(function (x) {
          return x * 2
        })
        .join(","),
      "2,4"
    )
  },
  arrayFilter: function () {
    return check(
      [1, 2, 3]
        .filter(function (x) {
          return x > 1
        })
        .join(","),
      "2,3"
    )
  },
  arrayReduce: function () {
    return check(
      [1, 2, 3].reduce(function (sum, x) {
        return sum + x
      }, 0),
      6
    )
  },
  arrayEvery: function () {
    return check(
      [1, 2].every(function (x) {
        return x > 0
      }),
      true
    )
  },
  arraySome: function () {
    return check(
      [1, 2].some(function (x) {
        return x === 2
      }),
      true
    )
  },
  arrayFill: function () {
    return check([1, 2, 3].fill(0, 1).join(","), "1,0,0")
  },
  arrayCopyWithin: function () {
    return check([1, 2, 3].copyWithin(1, 0, 2).join(","), "1,1,2")
  },
  arrayFind: function () {
    return check(
      [1, 2, 3].find(function (x) {
        return x > 1
      }),
      2
    )
  },
  arrayFindIndex: function () {
    return check(
      [1, 2, 3].findIndex(function (x) {
        return x > 1
      }),
      1
    )
  },
  arrayIncludes: function () {
    return check([NaN].includes(NaN), true)
  },
  arrayFlat: function () {
    return check([1, [2, [3]]].flat(2).join(","), "1,2,3")
  },
  arrayFlatMap: function () {
    return check(
      [1, 2]
        .flatMap(function (x) {
          return [x, x]
        })
        .join(","),
      "1,1,2,2"
    )
  },
  arrayAt: function () {
    return check([1, 2].at(-1), 2)
  },
  arrayFindLast: function () {
    return check(
      [1, 2, 3].findLast(function (x) {
        return x < 3
      }),
      2
    )
  },
  arrayFindLastIndex: function () {
    return check(
      [1, 2, 3].findLastIndex(function (x) {
        return x < 3
      }),
      1
    )
  },
  arrayToSorted: function () {
    const source = [2, 1]
    return check(source.toSorted().join(",") + ":" + source.join(","), "1,2:2,1")
  },
  arrayToReversed: function () {
    const source = [1, 2]
    return check(source.toReversed().join(",") + ":" + source.join(","), "2,1:1,2")
  },
  arrayToSpliced: function () {
    const source = [1, 2, 3]
    return check(source.toSpliced(1, 1, 4).join(",") + ":" + source.join(","), "1,4,3:1,2,3")
  },
  arrayWith: function () {
    const source = [1, 2]
    return check(source["with"](0, 3).join(",") + ":" + source.join(","), "3,2:1,2")
  },
  arrayFromAsync: function () {
    return check(typeof Array.fromAsync, "function")
  },
  stringIncludes: function () {
    return check("abc".includes("bc"), true)
  },
  stringStartsWith: function () {
    return check("abc".startsWith("ab"), true)
  },
  stringEndsWith: function () {
    return check("abc".endsWith("bc"), true)
  },
  stringRepeat: function () {
    return check("ab".repeat(2), "abab")
  },
  stringCodePointAt: function () {
    return check("\ud83d\ude00".codePointAt(0), 128512)
  },
  stringFromCodePoint: function () {
    return check(String.fromCodePoint(128512), "\ud83d\ude00")
  },
  stringRaw: function () {
    return check(String.raw({ raw: ["a\\n", "b"] }, 2), "a\\n2b")
  },
  stringPadStart: function () {
    return check("a".padStart(3, "0"), "00a")
  },
  stringPadEnd: function () {
    return check("a".padEnd(3, "0"), "a00")
  },
  stringTrimStart: function () {
    return check(" a ".trimStart(), "a ")
  },
  stringTrimEnd: function () {
    return check(" a ".trimEnd(), " a")
  },
  stringReplaceAll: function () {
    return check("a-a".replaceAll("a", "b"), "b-b")
  },
  stringMatchAll: function () {
    const matches = "a1a2".matchAll(new RegExp("a(\\d)", "g"))
    return check(matches.next().value[1] + matches.next().value[1], "12")
  },
  stringAt: function () {
    return check("abc".at(-1), "c")
  },
  stringIsWellFormed: function () {
    return check("\ud800".isWellFormed(), false)
  },
  stringToWellFormed: function () {
    return check("\ud800".toWellFormed(), "\ufffd")
  },
  numberIsFinite: function () {
    return check(Number.isFinite(1) && !Number.isFinite("1"), true)
  },
  numberIsNaN: function () {
    return check(Number.isNaN(NaN) && !Number.isNaN("x"), true)
  },
  numberIsInteger: function () {
    return check(Number.isInteger(1) && !Number.isInteger(1.5), true)
  },
  numberIsSafeInteger: function () {
    return check(Number.isSafeInteger(1) && !Number.isSafeInteger(9007199254740992), true)
  },
  mathTrunc: function () {
    return check(Math.trunc(-1.5), -1)
  },
  mathSign: function () {
    return check(Math.sign(-5), -1)
  },
  mathHypot: function () {
    return check(Math.hypot(3, 4), 5)
  },
  mathClz32: function () {
    return check(Math.clz32(1), 31)
  },
  mathImul: function () {
    return check(Math.imul(0xffffffff, 5), -5)
  },
  mathFround: function () {
    return check(Math.fround(1.5), 1.5)
  },
  mathCbrt: function () {
    return check(Math.cbrt(8), 2)
  },
  mathSumPrecise: function () {
    return check(Math.sumPrecise([1e16, 1, -1e16]), 1)
  },
  map: function () {
    const map = new Map()
    map.set("a", 1)
    return check(map.get("a") + ":" + map.size, "1:1")
  },
  set: function () {
    const set = new Set()
    set.add("a")
    set.add("a")
    return check(set.has("a") + ":" + set.size, "true:1")
  },
  weakMap: function () {
    const map = new WeakMap()
    const key = {}
    map.set(key, 1)
    return check(map.get(key), 1)
  },
  weakSet: function () {
    const set = new WeakSet()
    const key = {}
    set.add(key)
    return check(set.has(key), true)
  },
  symbol: function () {
    return check(typeof Symbol("a"), "symbol")
  },
  symbolRegistry: function () {
    return check(Symbol.keyFor(Symbol.for("test")), "test")
  },
  mapInsertionOrder: function () {
    const map = new Map()
    map.set("b", 1)
    map.set("a", 2)
    return check(map.keys().next().value, "b")
  },
  mapGetOrInsert: function () {
    const map = new Map()
    return check(map.getOrInsert("a", 1) + ":" + map.getOrInsert("a", 2), "1:1")
  },
  mapGetOrInsertComputed: function () {
    const map = new Map()
    return check(
      map.getOrInsertComputed("a", function (key) {
        return key + "1"
      }),
      "a1"
    )
  },
  weakMapGetOrInsert: function () {
    const map = new WeakMap()
    const key = {}
    return check(map.getOrInsert(key, 1) + ":" + map.getOrInsert(key, 2), "1:1")
  },
  promise: function () {
    return check(typeof Promise.resolve(1).then, "function")
  },
  promiseConstructor: function () {
    let calls = 0
    const promise = new Promise(function (resolve) {
      calls += 1
      resolve(1)
    })
    return check(calls + ":" + typeof promise.then, "1:function")
  },
  promiseResolveIdentity: function () {
    const promise = Promise.resolve(1)
    return check(Promise.resolve(promise) === promise, true)
  },
  proxy: function () {
    const proxy = new Proxy(
      { a: 1 },
      {
        get: function (target, key) {
          return target[key] + 1
        },
      }
    )
    return check(proxy.a, 2)
  },
  reflectGet: function () {
    return check(Reflect.get({ a: 1 }, "a"), 1)
  },
  json: function () {
    return check(JSON.parse(JSON.stringify({ a: 1 })).a, 1)
  },
  jsonParseSource: function () {
    let source
    JSON.parse("123", function (key, value, context) {
      if (key === "") source = context && context.source
      return value
    })
    return check(String(source), "123")
  },
  jsonRawJSON: function () {
    const raw = JSON.rawJSON("123")
    return check(JSON.isRawJSON(raw) + ":" + JSON.stringify({ value: raw }), 'true:{"value":123}')
  },
  bigInt: function () {
    return check(String(BigInt("9007199254740993")), "9007199254740993")
  },
  arrayBuffer: function () {
    const view = new DataView(new ArrayBuffer(2))
    view.setUint16(0, 258)
    return check(view.getUint8(0) + ":" + view.getUint8(1), "1:2")
  },
  uint8Array: function () {
    const values = new Uint8Array(2)
    values[0] = 257
    return check(values[0] + ":" + values.length, "1:2")
  },
  uint8FromBase64: function () {
    return check(Uint8Array.fromBase64("AQI=").join(","), "1,2")
  },
  uint8ToBase64: function () {
    return check(new Uint8Array([1, 2]).toBase64(), "AQI=")
  },
  uint8SetFromBase64: function () {
    const bytes = new Uint8Array(2)
    const result = bytes.setFromBase64("AQI=")
    return check(bytes.join(",") + ":" + result.written, "1,2:2")
  },
  uint8FromHex: function () {
    return check(Uint8Array.fromHex("0102").join(","), "1,2")
  },
  uint8ToHex: function () {
    return check(new Uint8Array([1, 2]).toHex(), "0102")
  },
  uint8SetFromHex: function () {
    const bytes = new Uint8Array(2)
    const result = bytes.setFromHex("0102")
    return check(bytes.join(",") + ":" + result.written, "1,2:2")
  },
  bigInt64Array: function () {
    const values = new BigInt64Array(1)
    values[0] = BigInt(2)
    return check(String(values[0]), "2")
  },
  globalThis: function () {
    return check(typeof globalThis.Object, "function")
  },
  promiseAllSettled: function () {
    return check(typeof Promise.allSettled, "function")
  },
  promiseAny: function () {
    return check(typeof Promise.any, "function")
  },
  promiseWithResolvers: function () {
    return check(typeof Promise.withResolvers, "function")
  },
  promiseTry: function () {
    return check(typeof Promise["try"], "function")
  },
  aggregateError: function () {
    return check(new AggregateError([new Error("x")], "failure").errors.length, 1)
  },
  errorIsError: function () {
    return check(Error.isError(new Error("x")) && !Error.isError({}), true)
  },
  objectGroupBy: function () {
    const groups = Object.groupBy([1, 2, 3], function (x) {
      return x % 2
    })
    return check(groups["1"].join(","), "1,3")
  },
  mapGroupBy: function () {
    const groups = Map.groupBy([1, 2, 3], function (x) {
      return x % 2
    })
    return check(groups.get(1).join(","), "1,3")
  },
  setUnion: function () {
    return check(new Set([1]).union(new Set([2])).size, 2)
  },
  setIntersection: function () {
    return check(new Set([1, 2]).intersection(new Set([2, 3])).has(2), true)
  },
  setDifference: function () {
    return check(new Set([1, 2]).difference(new Set([2])).has(1), true)
  },
  iteratorMap: function () {
    return check(
      Iterator.from([1, 2])
        .map(function (x) {
          return x * 2
        })
        .toArray()
        .join(","),
      "2,4"
    )
  },
  iteratorFilter: function () {
    return check(
      Iterator.from([1, 2, 3])
        .filter(function (x) {
          return x > 1
        })
        .take(1)
        .toArray()
        .join(","),
      "2"
    )
  },
  iteratorConcat: function () {
    return check(Iterator.concat([1], [2]).toArray().join(","), "1,2")
  },
  regexpNamedGroups: function () {
    return check(new RegExp("(?<letter>a)").exec("a").groups.letter, "a")
  },
  regexpLookbehind: function () {
    return check(new RegExp("(?<=a)b").test("ab"), true)
  },
  regexpDotAll: function () {
    return check(new RegExp("a.b", "s").test("a\nb"), true)
  },
  regexpSticky: function () {
    const expression = new RegExp("a", "y")
    expression.lastIndex = 1
    return check(expression.test("ba"), true)
  },
  regexpUnicode: function () {
    return check(new RegExp("^.$", "u").test("\ud83d\ude00"), true)
  },
  regexpIndices: function () {
    return check(new RegExp("a", "d").exec("ba").indices[0].join(","), "1,2")
  },
  regexpUnicodeProperty: function () {
    return check(new RegExp("\\p{Letter}", "u").test("a"), true)
  },
  regexpEscape: function () {
    return check(
      new RegExp(RegExp.escape("a.b")).test("a.b") && !new RegExp(RegExp.escape("a.b")).test("axb"),
      true
    )
  },
  intlNumberFormat: function () {
    return check(typeof new Intl.NumberFormat("en").format(123), "string")
  },
  intlDateTimeFormat: function () {
    return check(typeof new Intl.DateTimeFormat("en").format(new Date(0)), "string")
  },
}
