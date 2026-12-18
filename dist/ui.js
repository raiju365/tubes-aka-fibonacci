(() => {
  'use strict';

  // Static markup only. All data from the project is inserted as text.
  document.body.insertAdjacentHTML('afterbegin', `
<header>
  <span class="course">Analisis Kompleksitas Algoritma</span>
  <nav aria-label="Utama" id="navigation">
    <a href="#lab" aria-current="page">Laboratorium</a>
    <a href="#dataset">Dataset</a>
    <a href="#metode">Metode</a>
    <span class="marker" aria-hidden="true"></span>
  </nav>
  <div class="tools">
    <a class="github" href="https://github.com/raiju365/tubes-aka-fibonacci/tree/website" target="_blank" rel="noopener">GitHub</a>
    <button id="fullscreen" hidden>Layar penuh</button>
  </div>
</header>
<main>
  <section id="lab" aria-label="Laboratorium">
    <form id="settings" class="rail">
      <div class="intro">
        <h1>Fibonacci</h1>
        <p>Ukur waktu eksekusi algoritma iteratif dan rekursif pada indeks yang sama.</p>
      </div>
      <fieldset id="choices">
        <legend>Pilih algoritma</legend>
        <div>
          <label><input type="radio" name="algorithm" value="iter"><span>Iteratif</span></label>
          <label><input type="radio" name="algorithm" value="recur"><span>Rekursif</span></label>
          <label><input type="radio" name="algorithm" value="both" checked><span>Keduanya</span></label>
        </div>
      </fieldset>
      <div class="controls">
        <div class="row">
          <label for="number">Indeks Fibonacci (n)</label>
          <button type="button" id="restore">Atur ulang</button>
        </div>
        <div class="stepper">
          <button type="button" id="minus" aria-label="Kurangi indeks">−</button>
          <input id="number" type="number" inputmode="numeric" min="0" max="35" value="30" required>
          <button type="button" id="plus" aria-label="Tambah indeks">+</button>
        </div>
        <input type="range" min="0" max="35" value="30" id="range" aria-label="Geser indeks Fibonacci">
        <div class="preset" aria-label="Pilihan cepat">
          <button type="button">0</button><button type="button">5</button><button type="button">10</button><button type="button">20</button><button type="button">30</button><button type="button">35</button>
        </div>
      </div>
      <button class="primary" id="run"><span>Jalankan uji</span></button>
    </form>
    <div class="pane lab-view">
      <div id="report">
        <div class="toolbar" id="reportTools" hidden>
          <h2 id="reportTitle">Waktu eksekusi</h2>
          <div class="actions">
            <div class="switch" id="viewSwitch">
              <button id="spiralBtn" aria-pressed="true">Spiral</button>
              <button id="graphBtn" aria-pressed="false">Grafik</button>
              <button id="tableBtn" disabled aria-pressed="false">Tabel</button>
              <span class="marker" aria-hidden="true"></span>
            </div>
            <button id="export" disabled>Unduh CSV</button>
          </div>
        </div>
        <figure id="startHint">
          <div class="illustration" aria-hidden="true">
            <svg id="spiral" viewBox="-375 -325 750 650" fill="none">
              <title>Ukuran dan jumlah lilitan mengikuti nilai Fibonacci pada skala logaritmik.</title>
              <circle id="origin" r="6" fill="currentColor"/>
              <g id="ribs" stroke="currentColor"></g>
            </svg>
          </div>
          <figcaption aria-live="polite" aria-atomic="true">
            <div class="formula" id="equation"></div>
            <p id="addition"></p>
          </figcaption>
        </figure>
        <div id="resultsPager" hidden>
          <span aria-live="polite"></span>
          <button type="button">Sebelumnya</button>
          <button type="button">Berikutnya</button>
        </div>
        <div id="plot" hidden>
          <svg id="graph" role="img" aria-label="Waktu per pemanggilan dalam milidetik menurut indeks. Nilai lengkap tersedia di tabel."></svg>
          <div id="tip" hidden></div>
        </div>
        <div id="tableWrap" hidden>
          <table aria-label="Hasil pengujian">
            <colgroup><col><col><col data-series="iter"><col data-series="recur"></colgroup>
            <thead><tr><th>n</th><th>F(n)</th><th data-series="iter">Iteratif (ms)</th><th data-series="recur">Rekursif (ms)</th></tr></thead>
            <tbody id="rows"></tbody>
          </table>
        </div>
        <div class="metrics" id="summary" aria-live="polite" hidden>
          <article><h3>Hasil <span id="index"></span></h3><strong id="value"></strong></article>
          <article data-series="iter"><h3>Iteratif (ms)</h3><strong id="iter"></strong></article>
          <article data-series="recur"><h3>Rekursif (ms)</h3><strong id="recur"></strong></article>
        </div>
      </div>
      <div id="status" role="status"></div>
    </div>
  </section>
  <section id="dataset" aria-label="Dataset" hidden>
    <div class="rail">
      <div class="intro">
        <h2>Penduduk</h2>
        <p>Bandingkan model Fibonacci dengan proyeksi penduduk Jawa Barat dari BPS.</p>
      </div>
      <div class="filters">
        <label>Wilayah<select id="region"></select></label>
        <label>Periode<select id="period"></select></label>
        <label>Algoritma<select id="modelChoice">
          <option value="iter">Iteratif</option><option value="recur">Rekursif</option><option value="both" selected>Keduanya</option>
        </select></label>
      </div>
      <p id="source"></p>
      <button class="primary" id="exportModel" disabled>Unduh CSV</button>
    </div>
    <div class="pane">
      <p id="modelError" role="alert" hidden></p>
      <div id="dataView" hidden>
        <div class="place">
          <h2 id="regionName"></h2>
          <p>Jumlah penduduk dalam jiwa</p>
        </div>
        <div class="populationTable">
          <table aria-label="Penduduk BPS dan model Fibonacci dalam jiwa">
            <thead><tr><th>Tahun</th><th>BPS</th><th>Model</th><th>Selisih</th><th>Uji n</th></tr></thead>
            <tbody id="population"></tbody>
          </table>
        </div>
        <div class="errors" aria-live="polite">
          <article><h3>MAE (jiwa)</h3><strong id="mae"></strong></article>
          <article><h3>MAPE</h3><strong id="mape"></strong></article>
        </div>
        <p id="modelNote"></p>
      </div>
    </div>
  </section>
  <section id="metode" data-topic="iterTopic" aria-label="Metode" hidden>
    <div class="rail">
      <div class="intro">
        <h2>Metode</h2>
        <p>Dua cara menghitung suku Fibonacci yang sama, dengan biaya komputasi berbeda.</p>
      </div>
      <div class="definition">
        <div class="formula">F(n) = F(n − 1) + F(n − 2)</div>
        <p>Mulai dari F(0) = 0 dan F(1) = 1. Jumlahkan dua suku terakhir untuk mendapatkan suku berikutnya.</p>
        <p>Misalnya, F(5) = 3 + 2 = 5.</p>
      </div>
      <a class="primary" href="#lab">Coba pengujian</a>
    </div>
    <div class="pane">
      <div class="switch" role="group" aria-label="Pilih topik" id="methodSwitch">
        <button id="iterTopic" aria-pressed="true" aria-controls="iterInfo">Iteratif</button>
        <button id="recTopic" aria-pressed="false" aria-controls="recInfo">Rekursif</button>
        <button id="plotTopic" aria-pressed="false" aria-controls="chartInfo">Grafik</button>
        <span class="marker" aria-hidden="true"></span>
      </div>
      <article id="iterInfo">
        <h3>Iteratif</h3>
        <p>Setiap putaran menjumlahkan dua suku terakhir. Algoritma cukup menyimpan dua nilai terbaru untuk melanjutkan perhitungan.</p>
        <dl><dt>Waktu</dt><dd>Θ(n)</dd><dt>Ruang tambahan</dt><dd>Θ(1)</dd></dl>
      </article>
      <article id="recInfo">
        <h3>Rekursif</h3>
        <p>Fungsi memanggil F(n − 1) dan F(n − 2) tanpa menyimpan hasilnya. Jumlah panggilan tumbuh sebanding dengan φⁿ (φ ≈ 1,618), sehingga n dibatasi hingga 35.</p>
        <dl><dt>Waktu</dt><dd>Θ(φⁿ)</dd><dt>Ruang tumpukan</dt><dd>Θ(n)</dd></dl>
      </article>
      <article id="chartInfo">
        <h3>Membaca grafik</h3>
        <p>Sumbu horizontal menunjukkan indeks n, sumbu vertikal menunjukkan waktu dalam milidetik. Jika garis berimpit, buka tabel untuk membandingkan nilainya.</p>
        <p>Setelah pemanasan, aplikasi mengambil median dari tiga rata-rata waktu per pemanggilan. Beban perangkat dapat memengaruhi hasil.</p>
      </article>
    </div>
  </section>
</main>
`);
  const $ = id => document.getElementById(id);
  // A section change keeps both halves visible until their shared timeline ends.
  const pages = ['lab', 'dataset', 'metode'];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const navigation = $('navigation');
  const methodSwitch = $('methodSwitch');
  const viewSwitch = $('viewSwitch');
  const ease = 'cubic-bezier(.72,0,.18,1)';
  const markerAnimations = new WeakMap();
  let activePage;
  let destination;
  let transition;
  let preparePage;
  let focusOnArrival;

  function moveMarker(group, animate = false) {
    const marker = group.querySelector('.marker');
    const selected = group.querySelector('[aria-current], [aria-pressed="true"]');
    if (!selected || !group.offsetWidth) return;
    const from = marker.getBoundingClientRect();
    const base = group.getBoundingClientRect().left;
    const to = selected.getBoundingClientRect();
    const position = rect => 'translateX(' + (rect.left - base) + 'px) scaleX(' + rect.width + ')';
    markerAnimations.get(group)?.cancel();
    marker.style.transform = position(to);
    if (!animate || reducedMotion.matches || !marker.animate || !from.width) return;
    const middle = {
      left: (from.left + to.left) / 2 - Math.abs(to.left - from.left) * .12,
      width: (from.width + to.width) / 2 + Math.abs(to.left - from.left) * .24
    };
    const travel = marker.animate([
      { transform: position(from) },
      { transform: position(middle) },
      { transform: position(to) }
    ], { duration: 465, easing: ease });
    markerAnimations.set(group, travel);
  }

  function reveal(element, direction = 1) {
    if (!element?.animate || reducedMotion.matches || !element.offsetWidth) return;
    element.animate([
      { opacity: 0, transform: 'translateY(' + direction * 9 + 'px)' },
      { opacity: 1, transform: 'none' }
    ], { duration: 310, easing: 'cubic-bezier(.18,.74,.18,1)' });
  }

  function settle(id) {
    if (transition) {
      transition.driver.onfinish = null;
      transition.animations.forEach(animation => animation.cancel());
      transition = null;
    }
    for (const page of pages) {
      const section = $(page);
      section.hidden = section.inert = id !== page;
      section.removeAttribute('aria-hidden');
      section.style.zIndex = '';
    }
    activePage = id;
    if (destination !== id) return travelTo(destination);
    if (id === 'lab' && focusOnArrival) focusOnArrival.focus({ preventScroll: true });
    focusOnArrival = null;
  }

  function travelTo(id) {
    const next = $(id);
    next.hidden = false;
    next.inert = false;
    next.removeAttribute('aria-hidden');
    preparePage(id);
    if (id === 'metode') moveMarker(methodSwitch);
    if (id === 'lab') moveMarker(viewSwitch);
    if (!activePage || reducedMotion.matches || !next.animate) return settle(id);

    const previous = $(activePage);
    previous.inert = true;
    previous.setAttribute('aria-hidden', 'true');
    next.style.zIndex = '1';
    const sign = pages.indexOf(id) > pages.indexOf(activePage) ? 1 : -1;
    const stacked = next.firstElementChild.offsetWidth === next.offsetWidth;
    const timing = { duration: stacked ? 395 : 535, easing: ease, fill: 'both' };
    const animations = Array.from(next.children, (panel, i) => {
      const forward = (i === 0) === (sign > 0);
      const clip = stacked
        ? (forward ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)')
        : (forward ? 'inset(100% 0 0 0)' : 'inset(0 0 100% 0)');
      return panel.animate([
        { clipPath: clip, transform: (stacked ? 'translateX(' : 'translateY(') + (forward ? 5 : -5) + '%)' },
        { clipPath: 'inset(0 0 0 0)', transform: 'none' }
      ], timing);
    });
    animations.push(previous.animate([{ opacity: 1 }, { opacity: .55 }], timing));
    const driver = animations[0];
    transition = { to: id, animations, driver };
    driver.onfinish = () => settle(driver.playbackRate < 0 ? activePage : id);
  }

  function navigate() {
    const name = location.hash.slice(1);
    const id = pages.includes(name) ? name : 'lab';
    if (destination === id) return;
    destination = id;
    if (id !== 'lab') focusOnArrival = null;
    navigation.querySelectorAll('a').forEach(link => {
      if (link.hash === '#' + id) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    moveMarker(navigation, Boolean(activePage));
    if (!transition) return travelTo(id);
    // Retrace a reversal. For a third destination, finish the current motion first.
    const rate = id === activePage ? -1 : id === transition.to ? 1 : 3;
    transition.animations.forEach(animation => { animation.playbackRate = rate; });
  }

  const topics = { iterTopic: 'iterInfo', recTopic: 'recInfo', plotTopic: 'chartInfo' };
  for (const [id, panel] of Object.entries(topics)) {
    $(id).onclick = () => {
      const last = $('metode').dataset.topic;
      if (last === id) return;
      $('metode').dataset.topic = id;
      for (const key of Object.keys(topics)) $(key).setAttribute('aria-pressed', key === id);
      moveMarker(methodSwitch, true);
      reveal($(panel));
    };
  }
  const groups = [navigation, viewSwitch, methodSwitch];
  const markerObserver = new ResizeObserver(changes => changes.forEach(({ target }) => moveMarker(target)));
  groups.forEach(el => markerObserver.observe(el));
  reducedMotion.addEventListener?.('change', () => {
    if (transition) {
      if (destination !== activePage && destination !== transition.to) {
        $(destination).hidden = false;
        preparePage(destination);
      }
      settle(destination);
    }
    groups.forEach(group => moveMarker(group));
  });

  // The outer rim follows a golden spiral. Reuse the rings as the shell grows.
  // Logarithmic spacing keeps both F(3) and F(35) legible in the same frame.
  function createShell(maxValue) {
    const svg = $('spiral');
    const group = $('ribs');
    const step = .044;
    const growth = 2 * Math.log((1 + Math.sqrt(5)) / 2) / Math.PI;
    const rings = [];
    const count = 306; // Additional rings at the largest supported value.
    const tilt = .54;
    const degrees = 180 / Math.PI;
    let position = 0, frame = 0, visible = 0;
    for (let i = 0; i <= count; i++) {
      const angle = i * step;
      const radius = Math.exp(growth * angle);
      const ring = document.createElementNS(svg.namespaceURI, 'ellipse');
      ring.setAttribute('rx', radius * .56);
      ring.setAttribute('ry', radius * .25);
      ring.setAttribute('transform', `rotate(${angle * degrees}) translate(${radius} 0) rotate(${tilt * degrees})`);
      ring.style.strokeWidth = `min(${radius * .014}px, var(--weight))`;
      rings.push(ring);
    }

    function paint(level) {
      position = level;
      const progress = Math.max(0, level - 1) / count;
      const end = Math.max(0, level - 1) * step;
      const facing = .38 + (progress - .84) * 5;
      const amount = Math.ceil(level);
      if (visible) rings[visible - 1].removeAttribute('opacity');
      while (visible < amount) group.append(rings[visible++]);
      while (visible > amount) rings[--visible].remove();
      if (visible) rings[visible - 1].setAttribute('opacity', level - visible + 1);
      $('origin').setAttribute('opacity', Math.max(0, 1 - level));
      if (!visible) return;

      // Bound the rotated ellipses explicitly, without forcing browser layout.
      let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
      for (let i = 0; i <= Math.ceil(end / step); i++) {
        const turn = Math.min(i * step, end);
        const angle = facing - turn;
        const r = Math.exp(-growth * turn);
        const x = r * Math.cos(angle), y = r * Math.sin(angle);
        const c = Math.cos(angle + tilt), s = Math.sin(angle + tilt);
        const dx = r * Math.hypot(.56 * c, .25 * s);
        const dy = r * Math.hypot(.56 * s, .25 * c);
        left = Math.min(left, x - dx);
        right = Math.max(right, x + dx);
        top = Math.min(top, y - dy);
        bottom = Math.max(bottom, y + dy);
      }
      const size = (.22 + .78 * progress ** .72) * Math.min(720 / (right - left), 620 / (bottom - top));
      const scale = size / Math.exp(growth * end);
      const cx = -(left + right) * size / 2, cy = -(top + bottom) * size / 2;
      group.setAttribute('transform', `translate(${cx} ${cy}) scale(${scale}) rotate(${(facing - end) * degrees})`);
      group.style.setProperty('--weight', (1.22 + 1.55 / (1 + progress * 16)) / scale + 'px');
    }

    // Retarget a single animation even while the slider emits continuous input.
    let target, start, began, duration;
    function animate(now) {
      frame = 0;
      const t = Math.max(0, (now - began) / duration);
      if (t >= 1 || reducedMotion.matches || $('startHint').hidden || $('lab').hidden) return paint(target);
      paint(start + (target - start) * (1 - (1 - t) ** 3));
      frame = requestAnimationFrame(animate);
    }

    return value => {
      target = value ? 1 + count * (Math.log(value) / Math.log(maxValue)) : 0;
      start = position;
      if (reducedMotion.matches || $('lab').hidden || start === target) {
        cancelAnimationFrame(frame);
        frame = 0;
        return paint(target);
      }
      began = performance.now() - (frame ? 16 : 0);
      duration = frame ? 180 : 220 + 530 * Math.sqrt(Math.abs(target - start) / count);
      if (!frame) frame = requestAnimationFrame(animate);
    };
  }

  let updateShell, sequence;
  function preview(n) {
    const valid = Number.isInteger(n) && n >= 0 && n <= max;
    $('spiral').style.visibility = valid ? 'visible' : 'hidden';
    if (!valid) {
      $('equation').textContent = '';
      $('addition').textContent = 'Masukkan bilangan bulat dari 0 hingga ' + max + '.';
      return;
    }
    const value = results[n]?.value ?? sequence[n];
    $('equation').textContent = 'F(' + n + ') = ' + format(value);
    $('addition').textContent = n < 2 ? 'Nilai awal deret Fibonacci' :
      'F(' + (n - 1) + ') + F(' + (n - 2) + ') = ' + format(sequence[n - 1]) + ' + ' + format(sequence[n - 2]);
    updateShell(value);
  }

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
      toggle.textContent = full ? 'Keluar' : 'Layar penuh';
    });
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
      if (cells.length === 4) $('lab').style.setProperty('--time-column', (edge(3) - edge(2)) / width * 100 + '%');
      const available = box.clientHeight - Math.ceil(unit * 3);
      const capacity = Math.max(1, Math.floor(available / (unit * 2.9)));
      // Spread the records evenly so the final page isn't just one extra row.
      count = total ? Math.ceil(total / Math.ceil(total / capacity)) : 1;
      start = Math.floor(Math.min(start, Math.max(0, total - 1)) / count) * count;
      const end = Math.min(start + count, total);

      Array.from(body.rows).forEach((row, i) => {
        row.hidden = i < start || i >= end;
        row.classList.toggle('edge', i === end - 1);
      });
      label.textContent = total ? 'Baris ' + (start + 1) + '–' + end + ' dari ' + total : 'Belum ada hasil';
      back.disabled = start === 0;
      forward.disabled = end === total;
    }

    function change(step) {
      start += count * step;
      layout();
      reveal(body, step);
    }

    back.onclick = () => change(-1);
    forward.onclick = () => change(1);
    new ResizeObserver(layout).observe(box);
    return () => { start = 0; layout(); };
  }

  const resetResults = paginate($('rows'), $('resultsPager'));

  let results = [];
  let series = [];
  let algorithms;
  const format = value => value.toLocaleString('id-ID', { maximumFractionDigits: 8 });
  const time = value => value < 0.000001 ? '< 0,000001' : format(value);
  const briefTime = value => value < 0.000001 ? time(value) : format(Number(value.toPrecision(4)));

  function clearResults(keys) {
    results = [];
    series = keys;
    switchView('spiral');
    $('lab').classList.toggle('single', series.length === 1);
    document.querySelectorAll('[data-series]').forEach(el => {
      el.hidden = !series.includes(el.dataset.series);
    });
    $('reportTools').hidden = true;
    $('graph').textContent = $('rows').textContent = $('status').textContent = '';
    $('tip').hidden = true;
    $('export').disabled = $('tableBtn').disabled = true;
  }

  function render(rows, keys) {
    results = rows;
    series = keys;
    $('reportTools').hidden = false;
    const last = results[results.length - 1];
    $('lab').removeAttribute('data-return');
    $('index').textContent = 'F(' + last.n + ')';
    $('value').textContent = format(last.value);
    if (!$('startHint').hidden && $('number').valueAsNumber === last.n) switchView('graph');
    moveMarker(viewSwitch);
    $('tableBtn').disabled = false;
    for (const key of series) $(key).textContent = briefTime(last[key]);
    $('rows').textContent = '';
    for (const r of results) appendRow($('rows'), [r.n, format(r.value), ...series.map(key => time(r[key]))]);
    resetResults();
    if (!reducedMotion.matches) {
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
    const right = width - 70, bottom = height - 26, top = 21;
    const x = n => last ? left + n * (right - left) / last : (left + right) / 2;
    const y = ms => bottom - ms / (4 * step) * (bottom - top);
    let svg = '<g fill="var(--muted)" font-size="12"><text x="0" y="11">ms</text>';
    for (let i = 0; i <= 4; i += height < 155 ? 2 : 1) {
      const pos = y(step * i);
      svg += `<path d="M${left} ${pos}H${right}" stroke="var(--line)"/>
        <text x="${left - 11}" y="${pos + 4}" text-anchor="end">${format(step * i)}</text>`;
    }
    const stride = [1, 2, 5, 10, 20, 35].find(v => last / v <= (right - left) / 36) || 35;
    for (let n = 0; n <= last; n++) {
      if (n !== last && (n % stride || (n && last - n < stride * .7))) continue;
      svg += `<text x="${x(n)}" y="${height - 6}" text-anchor="middle">${n}</text>`;
    }
    svg += '</g>';
    svg += '<g class="series">';
    // End labels follow their lines and separate when both timings are close.
    const labels = series.map(key => ({ key, pos: y(results[last][key]) })).sort((a,b) => a.pos - b.pos);
    if (labels.length === 2 && labels[1].pos - labels[0].pos < 20) {
      labels[0].pos = Math.max(top, labels[1].pos - 20);
      labels[1].pos = labels[0].pos + 20;
    }
    for (const { key, pos } of labels) {
      const color = key === 'iter' ? 'var(--ink)' : 'var(--accent)';
      const path = results.map(r => x(r.n) + ' ' + y(r[key])).join(' L');
      const dash = key === 'iter' && series.length > 1 ? 'stroke-dasharray="7 3"' : '';
      svg += `<path d="M${path}" stroke="${color}" ${dash} stroke-width="2.5" stroke-linejoin="round" fill="none"/>
        <path d="M${x(last)} ${y(results[last][key])}L${right+9} ${pos}" stroke="${color}" opacity=".65"/>
        <text x="${right+13}" y="${pos+4}" font-size="12" fill="${color}">${algorithms[key].label}</text>`;
      if (!last) svg += `<circle cx="${x(0)}" cy="${y(results[0][key])}" r="3" fill="${color}"/>`;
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

  function switchView(view) {
    const spiral = view === 'spiral', table = view === 'table';
    if ($(view + 'Btn').getAttribute('aria-pressed') === 'true') return;
    if (!table) {
      $('lab').style.removeProperty('--result-column');
      $('lab').style.removeProperty('--time-column');
    }
    $('reportTitle').textContent = spiral ? 'Spiral Fibonacci' : 'Waktu eksekusi';
    $('startHint').hidden = !spiral;
    $('summary').hidden = spiral;
    $('plot').hidden = view !== 'graph';
    $('resultsPager').hidden = !table;
    $('tableWrap').hidden = !table;
    for (const key of ['spiral', 'graph', 'table']) $(key + 'Btn').setAttribute('aria-pressed', key === view);
    moveMarker(viewSwitch, true);
    if (spiral) preview($('number').valueAsNumber);
    if (view === 'graph') drawGraph();
    reveal(spiral ? $('startHint') : table ? $('rows') : $('graph'), table ? 1 : -1);
  }

  function showSources(data, code, from, to) {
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

  function displayModel(data, code, model, people, decimal) {
    showSources(data, code, model.awal, model.akhir);
    $('regionName').textContent = model.wilayah;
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
        focusOnArrival = $('run');
        location.hash = 'lab';
        navigate();
      };
      tr.insertCell().append(button);
    }
    $('mae').textContent = decimal(model.mae * 1000);
    $('mape').textContent = decimal(model.mape) + '%';
    $('modelNote').textContent = 'Selisih = model − BPS (jiwa). MAE dan MAPE dihitung setelah ' + model.awal + '.';
    $('dataView').hidden = $('exportModel').disabled = false;
    $('modelError').hidden = true;
  }

  const max = Number($('range').max);
  const presets = document.querySelectorAll('.preset button');
  let onSelection;

  function select(n, updateNumber = true) {
    if (updateNumber) $('number').value = n;
    if (Number.isInteger(n) && n >= 0 && n <= max) {
      $('range').value = n;
      $('range').style.setProperty('--progress', (100 * n / max) + '%');
    }
    $('minus').disabled = n <= 0;
    $('plus').disabled = n >= max;
    presets.forEach(btn => btn.setAttribute('aria-pressed', Number(btn.textContent) === n));
    if (!$('startHint').hidden) preview(n);
    else if (n !== results.length - 1) switchView('spiral');
    onSelection();
  }

  function init(descriptions, prepare, selectionChanged, reference) {
    sequence = reference;
    updateShell = createShell(sequence[max]);
    onSelection = selectionChanged;
    $('number').oninput = e => select(e.target.valueAsNumber, false);
    $('range').oninput = e => select(e.target.valueAsNumber);
    $('minus').onclick = () => select(Math.min(max, Math.max(0, Math.floor(+$('range').value - 1))));
    $('plus').onclick = () => select(Math.min(max, +$('range').value + 1));
    presets.forEach(btn => btn.onclick = () => select(+btn.textContent));
    select(30);
    algorithms = descriptions;
    preparePage = prepare;
    for (const key of ['spiral', 'graph', 'table']) $(key + 'Btn').onclick = () => switchView(key);
    new ResizeObserver(drawGraph).observe($('plot'));
    window.addEventListener('hashchange', navigate);
    navigate();
  }

  window.FibonacciUI = Object.freeze({ init, render, clearResults, displayModel, select });
})();
