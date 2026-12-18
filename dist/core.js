/**
 * Mulainya dari 0, terus 1. Abis itu, angka berikutnya tinggal jumlahin dua
 * angka sebelumnya. Kalau hasilnya kebesaran sampai JavaScript nggak bisa
 * nyimpen dengan pas, fungsi bakal kasih tahu lewat error.
 */

const MAX_SAFE_RECURSIVE_N = 35;

function validateIndex(n) {
  if (!Number.isSafeInteger(n) || n < 0) {
    throw new TypeError("n must be a non-negative safe integer");
  }
}

/** Yang ini ngitungnya satu-satu dari awal: waktunya O(n), ruang tambahannya O(1). */
function fibonacciIterative(n) {
  validateIndex(n);

  if (n < 2) return n;

  let previous = 0;
  let current = 1;

  for (let index = 2; index <= n; index += 1) {
    const next = previous + current;
    if (!Number.isSafeInteger(next)) {
      throw new RangeError(`F(${n}) exceeds JavaScript's safe integer range`);
    }
    previous = current;
    current = next;
  }

  return current;
}

/**
 * Yang ini ngitung dengan manggil dirinya sendiri berkali-kali. Makin besar n,
 * makin lama juga (O(2^n)); stack yang kepakai O(n). Biar nggak kelamaan,
 * n dibatesin sampai 35. Batas ini juga jauh dari batas stack JavaScript.
 */
function fibonacciRecursive(n) {
  validateIndex(n);

  if (n > MAX_SAFE_RECURSIVE_N) {
    throw new RangeError(
      `naive recursion is limited to n <= ${MAX_SAFE_RECURSIVE_N}`,
    );
  }

  function calculate(index) {
    if (index < 2) return index;
    return calculate(index - 1) + calculate(index - 2);
  }

  return calculate(n);
}

const fibonacciCore = Object.freeze({
  fibonacciIterative,
  fibonacciRecursive,
  MAX_SAFE_RECURSIVE_N,
});

// Biar bisa dipakai pas ngetes di Node.js atau dipanggil app.js di browser.
if (typeof module === "object" && module.exports) {
  module.exports = fibonacciCore;
}
if (typeof globalThis !== "undefined") {
  globalThis.FibonacciCore = fibonacciCore;
}
