(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const ui = window.FibonacciUI;
  let results = [];
  let running = false;

  // Reference values for the preview and correctness checks, outside the timed calls.
  const sequence = [0, 1];
  for (let n = 2; n <= Number($('range').max); n++) {
    sequence.push(sequence[n - 1] + sequence[n - 2]);
  }

  const core = window.FibonacciCore;
  const data = window.FibonacciData;
  const algorithms = {
    iter: { label: 'Iteratif', fn: core?.fibonacciIterative, column: 'iterative_ms' },
    recur: { label: 'Rekursif', fn: core?.fibonacciRecursive, column: 'recursive_ms' }
  };
  const ready = Object.values(algorithms).every(a => typeof a.fn === 'function');
  const keysFor = choice => choice === 'both' ? ['iter', 'recur'] : [choice];
  let choice = 'both';
  let series = keysFor(choice);
  let model;

  function changeChoice(next) {
    if (next === choice) return;
    choice = next;
    $('settings').elements.algorithm.value = choice;
    $('modelChoice').value = choice;
    results = [];
    series = keysFor(choice);
    ui.clearResults(series);
    if (location.hash === '#dataset') renderModel();
  }

  // Batch short calls to reduce timer quantization. Consume the result of every call.
  function measure(fn, n, expected) {
    const value = fn(n);
    if (value !== expected) throw new Error('Hasil algoritma tidak sesuai untuk n = ' + n + '. Periksa core.js.');
    const samples = [];
    for (let trial = 0; trial < 3; trial++) {
      let sum = 0, count = 0, batch = 1, elapsed;
      const start = performance.now();
      do {
        for (let i = 0; i < batch; i++) sum += fn(n);
        count += batch;
        batch *= 2;
        elapsed = performance.now() - start;
      } while (elapsed < 1 && count < 1048575);
      if (sum !== count * expected) throw new Error('Hasil tidak konsisten pada n = ' + n);
      samples.push(elapsed / count);
    }
    return { value, ms: samples.sort((a, b) => a - b)[1] };
  }

  function describeSelection() {
    if (running || !results.length) return;
    const previous = results.length - 1;
    $('status').textContent = $('number').valueAsNumber === previous ? '' :
      'Hasil masih untuk n = ' + previous + '. Jalankan uji untuk memperbarui.';
  }

  async function run() {
    if (!ready || running || !$('settings').reportValidity()) return;
    const limit = $('number').valueAsNumber;
    running = true;
    $('settings').setAttribute('aria-busy', true);
    $('choices').disabled = $('modelChoice').disabled = true;
    $('restore').disabled = $('run').disabled = true;
    $('export').disabled = true;
    $('run').querySelector('span').textContent = 'Mengukur…';
    const next = [];
    try {
      for (let n = 0; n <= limit; n++) {
        $('status').textContent = 'Mengukur n = ' + n + ' dari ' + limit + '…';
        await new Promise(resolve => setTimeout(resolve, 0));
        const expected = sequence[n];
        const row = { n };
        for (const key of series) {
          const sample = measure(algorithms[key].fn, n, expected);
          row.value = sample.value;
          row[key] = sample.ms;
        }
        next.push(row);
      }
      results = next;
      ui.render(results, series);
      running = false;
      describeSelection();
    } catch (error) {
      $('status').textContent = error.message + (results.length ? ' Hasil sebelumnya tetap ditampilkan.' : '');
    } finally {
      running = false;
      $('settings').setAttribute('aria-busy', false);
      $('choices').disabled = $('modelChoice').disabled = $('restore').disabled = $('run').disabled = false;
      $('export').disabled = !results.length;
      $('run').querySelector('span').textContent = 'Jalankan uji';
    }
  }

  function download() {
    const rows = [['n', 'fibonacci', ...series.map(key => algorithms[key].column), 'mode']];
    for (const r of results) rows.push([r.n, r.value, ...series.map(key => r[key]), 'core']);
    saveCSV('fibonacci-' + choice + '-' + (results.length - 1), rows);
  }

  function saveCSV(name, rows) {
    const lines = rows.map(row => row.join(','));
    const url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = name + '.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // data.js uses thousands of people. Convert only at the display/export boundary.
  const people = value => Math.round(value * 1000);
  const decimal = value => value.toLocaleString('id-ID', { maximumFractionDigits: 2 });

  function setupModel() {
    if (!ready || !data?.hitungDeviasi) return;
    for (const area of data.WILAYAH) $('region').add(new Option(area.nama, area.kode));
    const { awal, akhir } = data.PERIODE_UTAMA;
    // Compare only years from the same BPS projection series.
    const years = data.TAHUN.filter(y => y >= awal && y <= akhir);
    for (const from of years) {
      for (const to of years.slice().reverse()) {
        if (to > from) $('period').add(new Option(from + '–' + to, from + '-' + to));
      }
    }
  }

  function renderModel() {
    const [from, to] = $('period').value.split('-').map(Number);
    const code = $('region').value;
    try {
      if (!ready || !data?.hitungDeviasi) throw new Error('Periksa berkas core.js dan data.js.');
      const [first, second] = series.map(key => data.hitungDeviasi(code, algorithms[key].fn, from, to));
      if (second && first.baris.some((row, i) => row.model !== second.baris[i].model)) {
        throw new Error('Hasil model kedua algoritma berbeda. Periksa core.js.');
      }
      model = first;
      ui.displayModel(data, code, model, people, decimal);
    } catch (error) {
      model = null;
      $('dataView').hidden = $('exportModel').disabled = true;
      $('modelError').textContent = 'Model belum dapat dihitung. ' + error.message;
      $('modelError').hidden = false;
    }
  }

  function downloadModel() {
    if (!model) return;
    const rows = [['wilayah', 'tahun', 'n', 'bps_jiwa', 'model_jiwa', 'selisih_jiwa', 'algoritma', 'mae_jiwa', 'mape_persen']];
    for (const row of model.baris) {
      rows.push([model.wilayah, row.tahun, row.t + 2, people(row.aktual), people(row.model),
        people(row.selisih), choice, (model.mae * 1000).toFixed(2), model.mape.toFixed(2)]);
    }
    saveCSV('model-' + $('region').value + '-' + $('period').value, rows);
  }

  $('restore').onclick = () => {
    if (running || !ready) return;
    ui.select(30);
    results = [];
    ui.clearResults(series);
  };
  $('settings').onsubmit = event => { event.preventDefault(); run(); };
  $('export').onclick = download;
  $('choices').onchange = e => changeChoice(e.target.value);
  $('modelChoice').onchange = e => changeChoice(e.target.value);
  $('region').onchange = $('period').onchange = renderModel;
  $('exportModel').onclick = downloadModel;

  if (!ready) {
    $('run').disabled = $('choices').disabled = true;
    $('status').textContent = 'Algoritma gagal dimuat. Periksa core.js.';
  }
  setupModel();
  ui.init(algorithms, page => {
    if (page === 'dataset') renderModel();
    if (page === 'lab' && results.length) $('lab').setAttribute('data-return', '');
  }, describeSelection, sequence);
})();
