const assert = require("node:assert/strict");
const {
  fibonacciIterative,
  fibonacciRecursive,
  MAX_SAFE_RECURSIVE_N,
} = require("./dist/core.js");

function runTests() {
  const knownValues = [0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55];
  knownValues.forEach((expected, n) => {
    assert.equal(fibonacciIterative(n), expected, `F(${n}) versi iteratif`);
    assert.equal(fibonacciRecursive(n), expected, `F(${n}) versi rekursif`);
  });

  for (let n = 0; n <= 30; n += 1) {
    assert.equal(
      fibonacciIterative(n),
      fibonacciRecursive(n),
      `hasil F(${n}) beda`,
    );
  }

  assert.equal(fibonacciIterative(78), 8944394323791464);
  assert.throws(() => fibonacciIterative(79), RangeError);
  assert.equal(MAX_SAFE_RECURSIVE_N, 35);
  assert.equal(fibonacciIterative(35), 9227465);
  assert.equal(fibonacciRecursive(35), 9227465);
  assert.throws(() => fibonacciRecursive(MAX_SAFE_RECURSIVE_N + 1), RangeError);

  for (const invalid of [-1, 1.5, NaN, Infinity, "5", null]) {
    assert.throws(() => fibonacciIterative(invalid), TypeError);
    assert.throws(() => fibonacciRecursive(invalid), TypeError);
  }

  console.log("Tes Fibonacci beres semua.");
}

if (require.main === module) runTests();

module.exports = { runTests };
