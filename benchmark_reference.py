"""Benchmark pembanding Fibonacci iteratif dan rekursif naif di Python."""

from statistics import median
from time import perf_counter


MAX_SAFE_RECURSIVE_N = 35
BENCHMARK_SIZES = (10, 20, 25, 30, 35)


def validate_index(n):
    if isinstance(n, bool) or not isinstance(n, int) or n < 0:
        raise TypeError("n harus berupa bilangan bulat nol atau lebih")


def fibonacci_iterative(n):
    validate_index(n)
    previous, current = 0, 1
    for _ in range(n):
        previous, current = current, previous + current
    return previous


def fibonacci_recursive(n):
    validate_index(n)
    if n > MAX_SAFE_RECURSIVE_N:
        raise ValueError(f"rekursif dibatesin sampai n <= {MAX_SAFE_RECURSIVE_N}")

    if n < 2:
        return n
    return fibonacci_recursive(n - 1) + fibonacci_recursive(n - 2)


def measure_ms(function, n, repeats):
    samples = []
    for _ in range(repeats):
        started = perf_counter()
        function(n)
        samples.append((perf_counter() - started) * 1000)
    return median(samples)


def main():
    print("Perbandingan waktu Fibonacci di Python (median, milidetik)")
    print(f"{'n':>4} {'F(n)':>12} {'iteratif':>14} {'rekursif':>14}")

    for n in BENCHMARK_SIZES:
        iterative_ms = measure_ms(fibonacci_iterative, n, repeats=5)
        # F(35) lambat, jadi ukur sekali saja; ukuran lain diulang tiga kali.
        recursive_repeats = 1 if n == MAX_SAFE_RECURSIVE_N else 3
        recursive_ms = measure_ms(fibonacci_recursive, n, recursive_repeats)
        print(
            f"{n:>4} {fibonacci_iterative(n):>12} "
            f"{iterative_ms:>13.6f} {recursive_ms:>13.6f}"
        )


if __name__ == "__main__":
    main()
