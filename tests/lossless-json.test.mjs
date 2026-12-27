import test from "node:test";
import assert from "node:assert/strict";
import "../public/assets/lossless-json.js";

const LJ = globalThis.ZkLosslessJson;

test("lossless JSON distinguishes adjacent unsafe integers and Snowflake IDs", () => {
    const a = LJ.parse('{"id":9007199254740992}');
    const b = LJ.parse('{"id":9007199254740993}');
    assert.equal(LJ.isNumber(a.id), true);
    assert.equal(LJ.numbersEqual(a.id, b.id), false);
    assert.notEqual(LJ.canonicalKey(a), LJ.canonicalKey(b));
    assert.equal(LJ.stringify(a), '{"id":9007199254740992}');
    assert.equal(LJ.stringify(b), '{"id":9007199254740993}');

    const s1 = LJ.parse('{"orderId":1871122334455667788,"min":-9223372036854775808}');
    const s2 = LJ.parse('{"orderId":1871122334455667789,"min":-9223372036854775807}');
    assert.equal(LJ.numbersEqual(s1.orderId, s2.orderId), false);
    assert.equal(LJ.numbersEqual(s1.min, s2.min), false);
    assert.equal(LJ.stringify(s2, 2), '{\n  "orderId": 1871122334455667789,\n  "min": -9223372036854775807\n}');
});

test("lossless JSON treats mathematically equal decimals and scientific notation as equal", () => {
    const eqPairs = [
        ["100", "100.00"],
        ["100", "1e2"],
        ["100", "0.1e+3"],
        ["0", "-0"],
        ["0.0", "-0.0e-5"],
        ["-12.5", "-12.500"],
        ["1.5e-3", "0.0015"]
    ];
    for (const [left, right] of eqPairs) {
        const x = LJ.parse(left);
        const y = LJ.parse(right);
        assert.equal(LJ.numbersEqual(x, y), true, `${left} should equal ${right}`);
        assert.equal(LJ.canonicalKey(x), LJ.canonicalKey(y), `canonicalKey(${left}) should equal canonicalKey(${right})`);
    }
});

test("lossless JSON distinguishes high-precision decimals and scientific overflow/underflow", () => {
    const neqPairs = [
        ["0.1", "0.10000000000000001"],
        ["999999999999999.99", "1000000000000000"],
        ["1e400", "2e400"],
        ["1e-400", "0"],
        ["1.23456789012345678e18", "1.23456789012345679e18"]
    ];
    for (const [left, right] of neqPairs) {
        const x = LJ.parse(left);
        const y = LJ.parse(right);
        assert.equal(LJ.numbersEqual(x, y), false, `${left} should NOT equal ${right}`);
    }
    // 1e400 must not silently serialize to null like JSON.stringify(Infinity)
    assert.equal(LJ.stringify(LJ.parse('{"huge":1e400}')), '{"huge":1e400}');
    // 999999999999999.99 has fractional syntax -> float64, not int64
    assert.equal(LJ.parse("999999999999999.99").isInteger, false);
    assert.equal(LJ.parse("1871122334455667789").isInteger, true);
});

test("precision risk detector catches unsafe integers, long decimals, and scientific loss without false positives", () => {
    const safeLiterals = [
        "0",
        "-0",
        "42",
        "0.1",
        "9.9",
        "12.50",
        "3.141592653589793",
        "1.5e-8",
        "1000000000000000", // 16-digit safe integer (< 2^53 - 1)
        "9007199254740991", // MAX_SAFE_INTEGER
        "-9007199254740991", // MIN_SAFE_INTEGER
        "1e15"
    ];
    for (const lit of safeLiterals) {
        assert.equal(LJ.hasPrecisionLoss(lit), false, `expected ${lit} to be safe in IEEE-754`);
    }

    const riskyLiterals = [
        "9007199254740992", // 2^53 (outside safe integer range)
        "9007199254740993",
        "-9007199254740992",
        "1871122334455667789",
        "9007199254740993e0",
        "1e16",
        "1.23456789012345678e18",
        "0.1234567890123456789",
        "0.10000000000000001",
        "999999999999999.99",
        "4503599627370496.5",
        "1e400",
        "-1e309",
        "1e-400"
    ];
    for (const lit of riskyLiterals) {
        assert.equal(LJ.hasPrecisionLoss(lit), true, `expected ${lit} to be flagged for IEEE-754 precision loss`);
    }

    // Numbers inside strings must never trigger numeric precision risk
    const strOnly = LJ.parse('{"id":"1871122334455667789","safe":9007199254740991}');
    assert.equal(LJ.collectPrecisionRisks(strOnly).count, 0);

    const mixed = LJ.parse('{"a":9007199254740993,"b":[0.1234567890123456789,1e400]}');
    const report = LJ.collectPrecisionRisks(mixed);
    assert.equal(report.count, 3);
    assert.deepEqual(report.samples.map(s => s.path), ["a", "b[0]", "b[1]"]);
});

test("lossless JSON preserves __proto__ as own property, duplicate-key last-wins, and standard stringify layout", () => {
    const protoObj = LJ.parse('{"__proto__":{"admin":true},"k":1,"k":2}');
    assert.equal(Object.prototype.hasOwnProperty.call(protoObj, "__proto__"), true);
    assert.equal(({}).admin, undefined);
    assert.equal(protoObj.k.raw, "2");

    const sample = {
        emptyArr: [],
        emptyObj: {},
        nested: { text: 'line1\n"quoted"\\slash', flags: [true, false, null], count: 128 }
    };
    const raw = JSON.stringify(sample);
    assert.equal(LJ.stringify(LJ.parse(raw)), JSON.stringify(sample));
    assert.equal(LJ.stringify(LJ.parse(raw), 2), JSON.stringify(sample, null, 2));
});
