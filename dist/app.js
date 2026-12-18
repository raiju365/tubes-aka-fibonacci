(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const max = Number($('range').max);
  const presets = document.querySelectorAll('.preset button');
  const format = value => value.toLocaleString('id-ID', { maximumFractionDigits: 8 });
  const time = value => value < 0.000001 ? '< 0,000001' : format(value);
  const briefTime = value => value < 0.000001 ? time(value) : format(Number(value.toPrecision(4)));
  let results = [];
  let running = false;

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
    // Never display timings collected with a different algorithm selection.
    results = [];
    series = keysFor(choice);
    switchView(false);
    $('lab').classList.toggle('single', series.length === 1);
    document.querySelectorAll('[data-series]').forEach(el => {
      el.hidden = !series.includes(el.dataset.series);
    });
    $('startHint').hidden = false;
    $('graph').setAttribute('hidden', '');
    $('graph').innerHTML = '';
    $('tip').hidden = true;
    $('rows').textContent = '';
    $('export').disabled = $('tableBtn').disabled = true;
    $('status').textContent = $('extent').textContent = $('index').textContent = '';
    for (const id of ['value', 'iter', 'recur']) $(id).textContent = '—';
    if (activePage === 'dataset') renderModel();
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

  function select(n, updateNumber = true) {
    if (updateNumber) $('number').value = n;
    if (Number.isInteger(n) && n >= 0 && n <= max) {
      $('range').value = n;
      $('range').style.setProperty('--progress', (100 * n / max) + '%');
    }
    $('minus').disabled = n <= 0;
    $('plus').disabled = n >= max;
    presets.forEach(btn => btn.setAttribute('aria-pressed', Number(btn.textContent) === n));
    describeSelection();
  }

  async function run() {
    if (!ready || running || !$('settings').reportValidity()) return;
    const limit = $('number').valueAsNumber;
    running = true;
    $('settings').setAttribute('aria-busy', true);
    $('choices').disabled = $('modelChoice').disabled = true;
    $('run').disabled = true;
    $('export').disabled = true;
    $('run').querySelector('span').textContent = 'Mengukur…';
    const next = [];
    try {
      for (let n = 0; n <= limit; n++) {
        $('status').textContent = 'Mengukur n = ' + n + ' dari ' + limit + '…';
        await new Promise(resolve => setTimeout(resolve, 0));
        const expected = n < 2 ? n : next[n - 1].value + next[n - 2].value;
        const row = { n };
        for (const key of series) {
          const sample = measure(algorithms[key].fn, n, expected);
          row.value = sample.value;
          row[key] = sample.ms;
        }
        next.push(row);
      }
      results = next;
      render();
      running = false;
      describeSelection();
    } catch (error) {
      $('status').textContent = error.message + (results.length ? ' Hasil sebelumnya tetap ditampilkan.' : '');
    } finally {
      running = false;
      $('settings').setAttribute('aria-busy', false);
      $('choices').disabled = $('modelChoice').disabled = $('run').disabled = false;
      $('export').disabled = !results.length;
      $('run').querySelector('span').textContent = 'Jalankan uji';
    }
  }

  function appendRow(body, values) {
    const row = body.insertRow();
    for (const value of values) row.insertCell().textContent = value;
    return row;
  }

  // Fit whole rows between the heading and the summary, including after a resize.
  function paginate(body, pager) {
    const table = body.closest('table');
    const box = table.parentElement;
    const [back, forward] = pager.querySelectorAll('button');
    const label = pager.querySelector('span');
    let start = 0, count = 1;

    function layout() {
      if (!box.clientHeight) return;
      const total = body.rows.length;
      const cells = table.tHead.querySelectorAll('th:not([hidden])');
      const unit = parseFloat(getComputedStyle(cells[0]).fontSize);
      // Native tables distribute fractional column pixels differently from CSS Grid.
      const edge = i => cells[i].getBoundingClientRect().left;
      const width = box.getBoundingClientRect().width;
      $('lab').style.setProperty('--result-column', (edge(2) - edge(0)) / width * 100 + '%');
      if (series.length === 2) $('lab').style.setProperty('--time-column', (edge(3) - edge(2)) / width * 100 + '%');
      const available = box.clientHeight - Math.ceil(unit * 3);
      const capacity = Math.max(1, Math.floor(available / (unit * 2.9)));
      // Spread the records evenly so the final page isn't just one extra row.
      count = total ? Math.ceil(total / Math.ceil(total / capacity)) : 1;
      start = Math.floor(Math.min(start, Math.max(0, total - 1)) / count) * count;
      const end = Math.min(start + count, total);
      const fill = total > 0 && (total >= capacity || end - start > capacity / 2);
      table.classList.toggle('fill', fill);
      Array.from(body.rows).forEach((row, i) => {
        row.hidden = i < start || i >= end;
        row.classList.toggle('edge', fill && i === end - 1);
      });
      label.textContent = total ? 'Baris ' + (start + 1) + '–' + end + ' dari ' + total : 'Belum ada hasil';
      back.disabled = start === 0;
      forward.disabled = end === total;
    }

    function change(step) {
      start += count * step;
      layout();
      enterContent([[body]], step);
    }

    back.onclick = () => change(-1);
    forward.onclick = () => change(1);
    new ResizeObserver(layout).observe(box);
    return () => { start = 0; layout(); };
  }

  const resetResults = paginate($('rows'), $('resultsPager'));

  function render() {
    const last = results[results.length - 1];
    $('lab').removeAttribute('data-return');
    $('index').textContent = 'F(' + last.n + ')';
    $('extent').textContent = last.n ? 'n = 0 – ' + last.n : 'n = 0';
    $('value').textContent = format(last.value);
    $('startHint').hidden = true;
    $('graph').removeAttribute('hidden');
    $('tableBtn').disabled = false;
    for (const key of series) $(key).textContent = briefTime(last[key]);
    $('rows').textContent = '';
    for (const r of results) appendRow($('rows'), [r.n, format(r.value), ...series.map(key => time(r[key]))]);
    resetResults();
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      for (const id of ['value', 'iter', 'recur']) {
        $(id).animate?.([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }],
          { duration: 320, easing: 'ease-out' });
      }
    }
    drawGraph();
  }

  function drawGraph() {
    const plot = $('plot');
    const width = plot.clientWidth, height = plot.clientHeight;
    if (!width || height < 55 || !results.length) return;
    const graph = $('graph');
    const peak = Math.max(...results.flatMap(r => series.map(key => r[key])), 0.000001);
    const power = 10 ** Math.floor(Math.log10(peak / 4));
    const step = Math.ceil(peak / (4 * power)) * power;
    const last = results.length - 1;
    const left = 15 + Math.max(...[1,2,3,4].map(i => format(step * i).length)) * 7.2;
    const right = width - 18, bottom = height - 29, top = 23;
    const x = n => last ? left + n * (right - left) / last : (left + right) / 2;
    const y = ms => bottom - ms / (4 * step) * (bottom - top);
    const teal = 'var(--teal)', orange = 'var(--accent)';
    let svg = '<defs><linearGradient id="fill" x2="0" y2="1"><stop stop-color="#d44a24" stop-opacity=".24"/><stop offset="1" stop-color="#d44a24" stop-opacity=".015"/></linearGradient></defs>';
    svg += '<g fill="#666a64" font-size="12"><text x="0" y="10">ms</text>';
    for (let i = 0; i <= 4; i += height < 155 ? 2 : 1) {
      const pos = y(step * i);
      svg += `<path d="M${left} ${pos}H${right}" stroke="#c9c8bf" stroke-dasharray="4 4"/>
        <text x="${left - 11}" y="${pos + 4}" text-anchor="end">${format(step * i)}</text>`;
    }
    const stride = [1, 2, 5, 10, 20, 35].find(v => last / v <= (right - left) / 36) || 35;
    for (let n = 0; n <= last; n++) {
      if (n !== last && (n % stride || (n && last - n < stride * .7))) continue;
      svg += `<text x="${x(n)}" y="${height - 6}" text-anchor="middle">${n}</text>`;
    }
    svg += '</g>';
    svg += '<g class="series">';
    for (const [key, color] of [['recur', orange], ['iter', teal]]) {
      if (!series.includes(key)) continue;
      const path = results.map(r => x(r.n) + ' ' + y(r[key])).join(' L');
      if (key === 'recur') svg += `<path d="M${path} V${bottom} H${x(0)} Z" fill="url(#fill)"/>`;
      svg += `<path d="M${path}" stroke="${color}" stroke-width="2.6" stroke-linejoin="round" fill="none"/>`;
      for (const r of results) {
        if (r.n % stride && r.n !== last) continue;
        svg += `<circle cx="${x(r.n)}" cy="${y(r[key])}" r="${r.n === last ? 5 : 3}" fill="${color}" stroke="white" stroke-width="1.4"/>`;
      }
    }
    graph.innerHTML = svg + '</g><path id="guide" stroke="#777" stroke-dasharray="3 4"/>';
    const tip = $('tip');
    tip.hidden = true;
    graph.onpointermove = graph.onpointerdown = event => {
      const dx = event.clientX - graph.getBoundingClientRect().left;
      const n = Math.max(0, Math.min(last, Math.round((dx - left) * last / (right - left))));
      const r = results[n];
      $('guide').setAttribute('d', `M${x(n)} ${top}V${bottom}`);
      tip.textContent = [`F(${n}) = ${format(r.value)}`,
        ...series.map(key => `${algorithms[key].label}  ${time(r[key])} ms`)].join('\n');
      tip.hidden = false;
      tip.style.top = top + 'px';
      tip.style.left = Math.max(0, x(n) + tip.offsetWidth + 12 > width ? x(n) - tip.offsetWidth - 12 : x(n) + 12) + 'px';
    };
    graph.onpointerleave = () => {
      tip.hidden = true;
      $('guide').removeAttribute('d');
    };
  }

  function switchView(table) {
    if ($('plot').hidden === table) return;
    if (!table) {
      $('lab').style.removeProperty('--result-column');
      $('lab').style.removeProperty('--time-column');
    }
    $('plot').hidden = table;
    $('legend').hidden = table;
    $('resultsPager').hidden = !table;
    $('tableWrap').hidden = !table;
    $('graphBtn').setAttribute('aria-pressed', !table);
    $('tableBtn').setAttribute('aria-pressed', table);
    moveMarker($('viewSwitch'), true);
    if (!table) drawGraph();
    enterContent([[table ? $('rows') : $('graph')]], table ? 1 : -1);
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

  function showSources(code, from, to) {
    const area = data.WILAYAH.find(w => w.kode === code);
    const province = area.jenis === 'provinsi';
    const scope = province ? 'provinsi' : 'kabupaten/kota';
    const ref = data.SUMBER.find(s => s.cakupan === scope && s.awal <= from && s.akhir >= to);
    $('source').textContent = province ? 'Proyeksi BPS pusat' : 'Proyeksi BPS Jawa Barat';
    for (let year = from; year <= to; year++) {
      const link = document.createElement('a');
      const url = new URL(ref.url);
      url.searchParams.set('year', year);
      link.href = url.href;
      link.target = '_blank';
      link.rel = 'noopener';
      link.textContent = year;
      link.title = ref.nama + ' · Juni ' + year;
      $('source').append(' ', link);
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
      showSources(code, from, to);
      model = first;
      $('population').textContent = '';
      for (const row of model.baris) {
        const delta = people(row.selisih);
        const tr = appendRow($('population'), [
          row.tahun, format(people(row.aktual)), format(people(row.model)),
          (delta > 0 ? '+' : '') + format(delta)
        ]);
        const n = row.t + 2;
        const button = document.createElement('button');
        button.textContent = n;
        button.setAttribute('aria-label', 'Uji n = ' + n + ' untuk tahun ' + row.tahun);
        button.onclick = () => {
          select(n);
          location.hash = 'lab';
          navigate();
          if (leaving) leaving.addEventListener('finish', focusRun, { once: true });
          else focusRun();
        };
        tr.insertCell().append(button);
      }
      $('mae').textContent = decimal(model.mae * 1000);
      $('mape').textContent = decimal(model.mape) + '%';
      $('modelNote').textContent = 'Selisih = model − BPS (jiwa). MAE dan MAPE dihitung setelah ' + from + '.';
      $('dataView').hidden = $('exportModel').disabled = false;
      $('modelError').hidden = true;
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

  function focusRun() {
    if (activePage === 'lab') $('run').focus({ preventScroll: true });
  }

  const pages = ['lab', 'dataset', 'metode'];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const navigation = $('navigation');
  const methodSwitch = $('methodSwitch');
  const viewSwitch = $('viewSwitch');
  const ease = 'cubic-bezier(.2,.72,.22,1)';
  const markerAnimations = new WeakMap();
  let activePage = null;
  let requestedPage = null;
  let leaving = null;
  let entries = [];

  // Stretch the leading edge first, then bring the other end to the label.
  // Read the current position before cancelling so quick clicks stay continuous.
  function moveMarker(group, animate = false) {
    const marker = group.querySelector('.marker');
    const selected = group.querySelector('[aria-current], [aria-pressed="true"]');
    if (!marker || !selected || !group.offsetWidth) return;
    const from = marker.getBoundingClientRect();
    const base = group.getBoundingClientRect().left;
    const start = from.left - base;
    const end = selected.getBoundingClientRect().left - base;
    const width = selected.getBoundingClientRect().width;
    const position = (x, size) => 'translateX(' + x + 'px) scaleX(' + size + ')';
    markerAnimations.get(group)?.cancel();
    marker.style.transform = position(end, width);
    if (!animate || reducedMotion.matches || !marker.animate || !from.width || Math.abs(start - end) < 1) return;
    const bend = Math.min(Math.abs(start - end) * .38, width * .9);
    const midpoint = (start + end) / 2 - bend / 2;
    const travel = marker.animate([
      { transform: position(start, from.width) },
      { transform: position(midpoint, (from.width + width) / 2 + bend), offset: .47 },
      { transform: position(end, width) }
    ], { duration: 460, easing: 'cubic-bezier(.5,.04,.17,1)' });
    markerAnimations.set(group, travel);
  }

  function alignMarkers() {
    [navigation, viewSwitch, methodSwitch].forEach(group => moveMarker(group));
  }

  function clearEntries() {
    entries.forEach(animation => animation.cancel());
    entries = [];
  }

  // A shared three-beat entrance for every page. Animate content inside the grid.
  const entrance = {
    lab: ['h1, h2 span', '.intro p, .actions, .plate, .legend, .pager, #plot, #rows', '#choices, .controls > *, .metrics article > *'],
    dataset: ['h2 span', '.filters, #population', '.errors > *, #source'],
    metode: ['h2 span', '.sheet-heading a, .definition > *, .topics button', '.comparison h3, .comparison p, .comparison dl > *, .reading > *']
  };

  function enterContent(groups, direction) {
    clearEntries();
    if (reducedMotion.matches) return;
    groups.forEach((elements, index) => {
      const dx = direction * (14 + index * 4);
      elements.forEach(el => {
        if (!el.offsetWidth || !el.animate) return;
        let frames = [
          { opacity: 0, transform: 'translate(' + dx + 'px, 6px)' },
          { opacity: 1, transform: 'translate(0, 0)' }
        ];
        if (el.matches('h1, h2 span')) {
          frames = [
            { transform: 'translateY(' + direction * 45 + '%)', clipPath: direction > 0 ? 'inset(0 0 100% 0)' : 'inset(100% 0 0 0)' },
            { transform: 'none', clipPath: 'inset(0)' }
          ];
        } else if (el.matches('tbody')) {
          frames = [{ opacity: 0 }, { opacity: 1 }];
        }
        entries.push(el.animate(frames, { duration: 335, delay: index * 42, easing: ease, fill: 'backwards' }));
      });
    });
  }

  function showPage() {
    const previous = activePage;
    const next = requestedPage;
    const direction = pages.indexOf(next) > pages.indexOf(previous) ? 1 : -1;
    activePage = next;
    pages.forEach(id => {
      $(id).hidden = id !== next;
      $(id).inert = id !== next;
    });
    if (next === 'dataset') renderModel();
    if (next === 'lab') {
      if (previous) $('lab').setAttribute('data-return', '');
      drawGraph();
    }
    if (next === 'metode') moveMarker(methodSwitch);
    if (next === 'lab') moveMarker(viewSwitch);
    if (previous && previous !== next) {
      const rows = entrance[next].map(selector => $(next).querySelectorAll(selector));
      enterContent(rows, direction);
      if (!reducedMotion.matches && $(next).animate) {
        entries.push($(next).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 175, easing: ease }));
      }
    }
  }

  function finishExit() {
    if (leaving) {
      leaving.onfinish = null;
      leaving.cancel();
      leaving = null;
    }
    showPage();
  }

  function navigate() {
    const name = location.hash.slice(1);
    const next = pages.includes(name) ? name : 'lab';
    if (requestedPage === next) return;
    requestedPage = next;
    document.querySelectorAll('nav a').forEach(link => {
      if (link.hash === '#' + next) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    moveMarker(navigation, Boolean(activePage));
    // During an exit only the latest destination matters. Never expose two pages.
    if (leaving && next === activePage) {
      leaving.onfinish = null;
      leaving.reverse();
      entries.push(leaving);
      leaving = null;
      return;
    }
    if (leaving) return;
    if (!activePage || reducedMotion.matches || !$(activePage).animate) {
      showPage();
      return;
    }
    leaving = $(activePage).animate([
      { opacity: 1 }, { opacity: 0 }
    ], { duration: 145, easing: 'cubic-bezier(.4,0,.75,.5)', fill: 'forwards' });
    leaving.onfinish = finishExit;
  }

  const topics = { iterTopic: 'iterInfo', recTopic: 'recInfo', plotTopic: 'chartInfo' };
  for (const [id, panel] of Object.entries(topics)) {
    $(id).onclick = () => {
      const previous = $('metode').getAttribute('data-topic');
      if (previous === id) return;
      $('metode').setAttribute('data-topic', id);
      for (const key of Object.keys(topics)) $(key).setAttribute('aria-pressed', key === id);
      moveMarker(methodSwitch, true);
      const ids = Object.keys(topics);
      enterContent([$(panel).querySelectorAll('h3, p, dl > *')], ids.indexOf(id) > ids.indexOf(previous) ? 1 : -1);
    };
  }
  const markerObserver = new ResizeObserver(changes => changes.forEach(({ target }) => moveMarker(target)));
  [navigation, viewSwitch, methodSwitch].forEach(el => markerObserver.observe(el));
  reducedMotion.addEventListener?.('change', () => {
    clearEntries();
    if (leaving) finishExit();
    alignMarkers();
  });

  $('number').oninput = e => select(e.target.valueAsNumber, false);
  $('range').oninput = e => select(e.target.valueAsNumber);
  $('minus').onclick = () => select(Math.min(max, Math.max(0, Math.floor(+$('range').value - 1))));
  $('plus').onclick = () => select(Math.min(max, +$('range').value + 1));
  $('restore').onclick = () => select(30);
  presets.forEach(btn => btn.onclick = () => select(+btn.textContent));
  $('settings').onsubmit = event => { event.preventDefault(); run(); };
  $('graphBtn').onclick = () => switchView(false);
  $('tableBtn').onclick = () => switchView(true);
  $('export').onclick = download;
  window.addEventListener('hashchange', navigate);
  $('choices').onchange = e => changeChoice(e.target.value);
  $('modelChoice').onchange = e => changeChoice(e.target.value);
  $('region').onchange = $('period').onchange = renderModel;
  $('exportModel').onclick = downloadModel;
  new ResizeObserver(drawGraph).observe($('plot'));
  // Keep the instrument at a fixed scale where the browser permits it.
  const preventZoom = event => {
    if (event.cancelable) event.preventDefault();
  };
  window.addEventListener('wheel', event => {
    if (event.ctrlKey || event.metaKey) preventZoom(event);
  }, { passive: false });
  window.addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && ['+', '=', '-', '0', '_'].includes(event.key)) preventZoom(event);
  });
  window.addEventListener('gesturestart', preventZoom, { passive: false });
  window.addEventListener('gesturechange', preventZoom, { passive: false });

  if (document.fullscreenEnabled) {
    const toggle = $('fullscreen');
    toggle.hidden = false;
    toggle.onclick = async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch {
        toggle.title = 'Layar penuh tidak tersedia';
      }
    };
    document.addEventListener('fullscreenchange', () => {
      const full = Boolean(document.fullscreenElement);
      toggle.title = full ? 'Keluar dari layar penuh' : 'Layar penuh';
      toggle.setAttribute('aria-label', toggle.title);
      $('screenIcon').setAttribute('href', full ? '#shrink' : '#expand');
    });
  }

  select(30);
  if (!ready) {
    $('run').disabled = $('choices').disabled = true;
    $('mode').textContent = 'Algoritma gagal dimuat. Periksa core.js.';
    $('startHint').hidden = true;
  }
  setupModel();
  navigate();
})();
