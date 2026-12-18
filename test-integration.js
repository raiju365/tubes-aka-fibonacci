const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { fibonacciIterative, fibonacciRecursive } = require('./dist/core.js');
const data = require('./dist/data.js');

const csv = fs.readFileSync(path.join(__dirname, 'dataset.csv'), 'utf8').trim().split(/\r?\n/);
const records = new Map();
for (const line of csv.slice(1)) {
  const [code, name, type, year, thousands, , kind, , source, url] = line.split(',');
  const scope = type === 'provinsi' ? 'provinsi' : 'kabupaten/kota';
  const ref = data.SUMBER.find(s => s.awal <= year && s.akhir >= year &&
    (s.cakupan === 'semua wilayah' || s.cakupan === scope));
  assert.equal(kind, ref.jenisData);
  assert.equal(source, ref.nama);
  const expectedURL = new URL(ref.url);
  if (expectedURL.searchParams.has('year')) expectedURL.searchParams.set('year', year);
  assert.equal(url, expectedURL.href);
  const key = code + '-' + year;
  assert.ok(!records.has(key), 'Duplikat ' + key);
  records.set(key, { name, type, thousands: Number(thousands) });
}

assert.equal(records.size, 196);
assert.equal(data.WILAYAH.length, 28);
assert.deepEqual(data.PERIODE_UTAMA, { awal: 2023, akhir: 2026 });
const factors = [1, 2, 3, 5]; // Independent reference for F(2) through F(5).
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, a + ' != ' + b);
let models = 0;

for (const area of data.WILAYAH) {
  data.TAHUN.forEach((year, i) => {
    assert.deepEqual(records.get(area.kode + '-' + year), {
      name: area.nama, type: area.jenis, thousands: area.penduduk[i]
    });
  });

  for (let from = 2023; from < 2026; from++) {
    for (let to = from + 1; to <= 2026; to++) {
      const actual = year => records.get(area.kode + '-' + year).thousands;
      for (const fn of [fibonacciIterative, fibonacciRecursive]) {
        const result = data.hitungDeviasi(area.kode, fn, from, to);
        assert.equal(result.wilayah, area.nama);
        assert.equal(result.baris.length, to - from + 1);
        let absolute = 0, percentage = 0;
        result.baris.forEach((row, i) => {
          const ref = actual(from + i);
          const model = actual(from) * factors[i];
          const delta = model - ref;
          assert.equal(row.tahun, from + i);
          assert.equal(row.t, i);
          close(row.aktual, ref);
          close(row.model, model);
          close(row.selisih, delta);
          absolute += Math.abs(delta);
          percentage += 100 * Math.abs(delta) / ref;
        });
        // The base year has zero error and is excluded from both denominators.
        close(result.mae, absolute / (to - from));
        close(result.mape, percentage / (to - from));
        models++;
      }
    }
  }
}
assert.equal(models, 336);
assert.throws(() => data.hitungDeviasi('invalid', fibonacciIterative), RangeError);
assert.throws(() => data.hitungDeviasi('3200000', fibonacciIterative, 2026, 2026), RangeError);
console.log('Lulus:', records.size, 'baris CSV dan', models, 'pengujian model.');
