(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const max = Number($('range').max);
  const presets = document.querySelectorAll('.preset button');
  const format = value => value.toLocaleString('id-ID', { maximumFractionDigits: 8 });
  const time = value => value < 0.000001 ? '< 0,000001' : format(value);
  let results = [];
  let running = false;

  // Standalone preview until both functions from core.js are available.
  function demoIterative(n) {
    let a = 0, b = 1;
    for (let i = 0; i < n; i++) {
      const next = a + b;
      a = b;
      b = next;
    }
    return a;
  }

  function demoRecursive(n) {
    if (n < 2) return n;
    return demoRecursive(n - 1) + demoRecursive(n - 2);
  }

  const core = window.FibonacciCore || window;
  const iterative = core.iterative || core.fibonacciIterative || core.fibIterative;
  const recursive = core.recursive || core.fibonacciRecursive || core.fibRecursive;
  const demo = typeof iterative !== 'function' || typeof recursive !== 'function';
  const algorithms = demo ? [demoIterative, demoRecursive] : [iterative, recursive];
  $('mode').textContent = demo ? 'Mode demo · Algoritma lokal' : 'Algoritma tim · core.js';
  $('mode').classList.toggle('ready', !demo);

  // Batch short calls to reduce timer quantization. Consume the result of every call.
  function measure(fn, n, expected) {
    if (fn(n) !== expected) throw new Error('Hasil algoritma tidak sesuai untuk n = ' + n + '. Periksa core.js.');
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
    return samples.sort((a, b) => a - b)[1];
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
    if (running || !$('settings').reportValidity()) return;
    const limit = $('number').valueAsNumber;
    running = true;
    $('settings').setAttribute('aria-busy', true);
    $('run').disabled = true;
    $('export').disabled = true;
    $('run').querySelector('span').textContent = 'Mengukur…';
    const next = [];
    try {
      for (let n = 0; n <= limit; n++) {
        $('status').textContent = 'Mengukur n = ' + n + ' dari ' + limit + '…';
        await new Promise(resolve => setTimeout(resolve, 0));
        const value = n < 2 ? n : next[n - 1].value + next[n - 2].value;
        const iter = measure(algorithms[0], n, value);
        const recur = measure(algorithms[1], n, value);
        next.push({ n, value, iter, recur });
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
      $('run').disabled = false;
      $('export').disabled = !results.length;
      $('run').querySelector('span').textContent = 'Jalankan uji';
    }
  }

  function appendRow(body, values) {
    const row = body.insertRow();
    for (const value of values) row.insertCell().textContent = value;
    return row;
  }

  function render() {
    const last = results.at(-1);
    $('lab').removeAttribute('data-return');
    $('index').textContent = 'F(' + last.n + ')';
    $('extent').textContent = last.n ? 'n = 0 – ' + last.n : 'n = 0';
    $('value').textContent = format(last.value);
    $('iter').textContent = time(last.iter);
    $('recur').textContent = time(last.recur);
    $('rows').replaceChildren();
    for (const r of results) appendRow($('rows'), [r.n, format(r.value), time(r.iter), time(r.recur)]);
    $('tableWrap').scrollTop = 0;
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
    if (!width || !results.length) return;
    const graph = $('graph');
    const peak = Math.max(...results.flatMap(r => [r.iter, r.recur]), 0.000001);
    const power = 10 ** Math.floor(Math.log10(peak / 4));
    const step = Math.ceil(peak / (4 * power)) * power;
    const last = results.length - 1;
    const left = 15 + Math.max(...[1,2,3,4].map(i => format(step * i).length)) * 7.2;
    const right = width - 18, bottom = height - 29, top = 23;
    const x = n => last ? left + n * (right - left) / last : (left + right) / 2;
    const y = ms => bottom - ms / (4 * step) * (bottom - top);
    const teal = 'var(--teal)', orange = 'var(--accent)';
    let svg = '<defs><linearGradient id="fill" x2="0" y2="1"><stop stop-color="#d44a24" stop-opacity=".24"/><stop offset="1" stop-color="#d44a24" stop-opacity=".015"/></linearGradient></defs>';
    svg += '<g fill="#666a64" font-size="12" font-family="monospace"><text x="0" y="10">ms</text>';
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
      tip.textContent = `F(${n}) = ${format(r.value)}\nIteratif  ${time(r.iter)} ms\nRekursif  ${time(r.recur)} ms`;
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
    $('plot').hidden = table;
    $('tableWrap').hidden = !table;
    $('graphBtn').setAttribute('aria-pressed', !table);
    $('tableBtn').setAttribute('aria-pressed', table);
    if (!table) drawGraph();
  }

  function download() {
    const lines = ['n,fibonacci,iterative_ms,recursive_ms,mode'];
    for (const r of results) lines.push([r.n, r.value, r.iter, r.recur, demo ? 'demo' : 'core'].join(','));
    const url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'fibonacci-' + (demo ? 'demo-' : '') + results.at(-1).n + '.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // data.js owns parsing the official source and choosing an index for each record.
  function loadPopulation() {
    const data = window.FibonacciData;
    $('population').replaceChildren();
    $('dataView').hidden = true;
    $('pending').hidden = false;
    if (!Array.isArray(data?.rows) || !data.rows.length) {
      $('source').textContent = 'Dataset belum tersedia. Halaman ini akan menampilkan data kependudukan setelah tim menghubungkan data.js.';
      return;
    }
    $('source').textContent = data.source ? 'Sumber • ' + data.source : 'Sumber belum dicantumkan oleh tim data.';
    $('pending').hidden = true;
    $('dataView').hidden = false;
    for (const item of data.rows) {
      if (!item) continue;
      const valid = Number.isInteger(item.n) && item.n >= 0 && item.n <= max;
      const row = appendRow($('population'), [item.region ?? '—', item.year ?? '—',
        Number.isSafeInteger(item.population) ? format(item.population) : '—', item.n ?? '—']);
      const cell = row.insertCell();
      if (!valid) {
        cell.textContent = 'n tidak valid';
        continue;
      }
      const button = document.createElement('button');
      button.textContent = 'Pilih n = ' + item.n;
      button.onclick = () => {
        select(item.n);
        location.hash = 'lab';
        navigate();
        $('run').focus({ preventScroll: true });
      };
      cell.append(button);
    }
  }

  const pages = ['lab', 'dataset', 'metode'];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let activePage = null;
  let finishTransition = null;

  function navigate() {
    const name = location.hash.slice(1);
    const current = pages.includes(name) ? name : 'lab';
    if (activePage === current) return;

    // Resolve a previous transition before a rapid click or browser Back.
    finishTransition?.();
    const previous = activePage;
    const incoming = $(current);
    const outgoing = previous && $(previous);
    const index = pages.indexOf(current);
    activePage = current;
    const moving = outgoing && !reducedMotion.matches && incoming.animate;

    $('navigation').style.setProperty('--offset', (index * 100) + '%');
    document.querySelectorAll('nav a').forEach(link => {
      if (link.hash === '#' + current) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    pages.forEach(id => {
      $(id).inert = id !== current;
      $(id).hidden = id !== current && !(moving && id === previous);
    });
    if (current === 'dataset') loadPopulation();
    if (current === 'lab') {
      if (previous) incoming.setAttribute('data-return', '');
      drawGraph();
    }
    if (!moving) return;

    // The next sheet opens from the selected side while the old one recedes.
    const forward = index > pages.indexOf(previous);
    const timing = { duration: 380, easing: 'cubic-bezier(.22,.72,.24,1)' };
    incoming.style.zIndex = '1';
    const reveal = incoming.animate([
      { clipPath: forward ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' },
      { clipPath: 'inset(0 0 0 0)' }
    ], timing);
    const retreat = outgoing.animate([
      { transform: 'translateX(0)', opacity: 1 },
      { transform: forward ? 'translateX(-3%)' : 'translateX(3%)', opacity: .55 }
    ], { ...timing, fill: 'forwards' });

    finishTransition = () => {
      reveal.onfinish = null;
      outgoing.hidden = true;
      incoming.style.zIndex = '';
      retreat.cancel();
      reveal.cancel();
      finishTransition = null;
    };
    reveal.onfinish = finishTransition;
  }

  reducedMotion.addEventListener?.('change', () => finishTransition?.());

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
  window.addEventListener('fibonacci-data-ready', loadPopulation);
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
  navigate();

  run();
})();
