// Data penduduk Jawa Barat 2020-2026 dalam ribu jiwa. Isinya sama dengan dataset.csv.
// Diambil dari tabel statistik BPS, diakses 18 Desember 2026. Rincian per periode ada di SUMBER.
const FibonacciData = (() => {
  const TAHUN = [2020, 2021, 2022, 2023, 2024, 2025, 2026];

  // Hanya 2020 yang merupakan hasil sensus. Tahun lainnya adalah proyeksi BPS yang dihitung dari
  // hasil sensus itu. Serinya berganti antar periode, karena itu periode utama analisis adalah
  // 2023-2026 yang seluruhnya memakai proyeksi dengan dasar yang sama.
  const SUMBER = [
    { awal: 2020, akhir: 2020, cakupan: "semua wilayah", jenisData: "sensus", waktuAcuan: "September 2020", nama: "Sensus Penduduk 2020", url: "https://jabar.bps.go.id/id/statistics-table/2/NzMwIzI=/tabel.html" },
    { awal: 2021, akhir: 2022, cakupan: "semua wilayah", jenisData: "proyeksi", waktuAcuan: "Juni tiap tahun", nama: "Proyeksi Penduduk Interim 2020-2023", url: "https://ciamiskab.bps.go.id/id/statistics-table/2/MTY1IzI=/tabel.html" },
    { awal: 2023, akhir: 2026, cakupan: "kabupaten/kota", jenisData: "proyeksi", waktuAcuan: "Juni tiap tahun", nama: "Proyeksi Penduduk Kabupaten/Kota Provinsi Jawa Barat 2020-2035", url: "https://jabar.bps.go.id/id/statistics-table/3/V1ZSbFRUY3lTbFpEYTNsVWNGcDZjek53YkhsNFFUMDkjMw==/tabel.html?year=2026" },
    { awal: 2023, akhir: 2026, cakupan: "provinsi", jenisData: "proyeksi", waktuAcuan: "Juni tiap tahun", nama: "Proyeksi Penduduk Indonesia 2020-2050", url: "https://www.bps.go.id/id/statistics-table/3/V1ZSbFRUY3lTbFpEYTNsVWNGcDZjek53YkhsNFFUMDkjMw==/tabel.html?year=2026" }
  ];
  const PERIODE_UTAMA = { awal: 2023, akhir: 2026 };

  // Urutan angka mengikuti TAHUN.
  // Total provinsi 2023 memakai angka BPS pusat (49860.3). Tabel BPS Jawa Barat menulis 49927.4,
  // yang tidak sama dengan jumlah 27 kabupaten/kotanya (49860.2).
  const WILAYAH = [
    ["3200000", "Provinsi Jawa Barat", "provinsi", [48274.2, 48782.4, 49405.8, 49860.3, 50345.2, 50759.0, 51163.9]],
    ["3201000", "Kabupaten Bogor", "kabupaten", [5427.1, 5489.5, 5566.8, 5627.0, 5682.3, 5721.6, 5760.9]],
    ["3202000", "Kabupaten Sukabumi", "kabupaten", [2725.5, 2761.5, 2806.7, 2802.4, 2828.0, 2852.1, 2875.4]],
    ["3203000", "Kabupaten Cianjur", "kabupaten", [2477.6, 2506.7, 2542.8, 2558.1, 2585.0, 2610.3, 2634.8]],
    ["3204000", "Kabupaten Bandung", "kabupaten", [3623.8, 3666.2, 3718.7, 3721.1, 3753.1, 3783.2, 3812.4]],
    ["3205000", "Kabupaten Garut", "kabupaten", [2585.6, 2604.8, 2627.2, 2683.7, 2717.0, 2748.7, 2779.7]],
    ["3206000", "Kabupaten Tasikmalaya", "kabupaten", [1865.2, 1883.7, 1906.3, 1907.1, 1920.9, 1933.8, 1946.2]],
    ["3207000", "Kabupaten Ciamis", "kabupaten", [1229.1, 1237.7, 1247.8, 1251.5, 1259.2, 1266.3, 1273.2]],
    ["3208000", "Kabupaten Kuningan", "kabupaten", [1167.7, 1180.4, 1196.0, 1201.8, 1213.9, 1225.5, 1236.8]],
    ["3209000", "Kabupaten Cirebon", "kabupaten", [2270.6, 2291.0, 2315.4, 2360.4, 2388.0, 2413.8, 2438.7]],
    ["3210000", "Kabupaten Majalengka", "kabupaten", [1305.5, 1319.0, 1335.5, 1340.6, 1352.5, 1363.8, 1374.6]],
    ["3211000", "Kabupaten Sumedang", "kabupaten", [1152.5, 1159.3, 1167.0, 1178.2, 1187.1, 1195.5, 1203.7]],
    ["3212000", "Kabupaten Indramayu", "kabupaten", [1834.4, 1851.4, 1871.8, 1894.3, 1914.0, 1932.5, 1950.3]],
    ["3213000", "Kabupaten Subang", "kabupaten", [1595.3, 1608.6, 1624.4, 1649.8, 1663.2, 1675.5, 1687.3]],
    ["3214000", "Kabupaten Purwakarta", "kabupaten", [997.9, 1011.5, 1028.6, 1037.1, 1050.3, 1063.0, 1075.2]],
    ["3215000", "Kabupaten Karawang", "kabupaten", [2439.1, 2468.6, 2505.2, 2526.0, 2554.4, 2581.3, 2607.3]],
    ["3216000", "Kabupaten Bekasi", "kabupaten", [3113.0, 3158.0, 3214.8, 3237.4, 3273.9, 3303.0, 3331.4]],
    ["3217000", "Kabupaten Bandung Barat", "kabupaten", [1788.3, 1814.2, 1847.0, 1859.6, 1884.2, 1907.8, 1931.1]],
    ["3218000", "Kabupaten Pangandaran", "kabupaten", [423.7, 427.6, 432.4, 431.5, 434.1, 436.5, 438.7]],
    ["3271000", "Kota Bogor", "kota", [1043.1, 1052.4, 1063.5, 1070.7, 1078.4, 1083.8, 1089.2]],
    ["3272000", "Kota Sukabumi", "kota", [346.3, 350.8, 356.4, 360.6, 365.7, 370.7, 375.6]],
    ["3273000", "Kota Bandung", "kota", [2444.2, 2452.9, 2461.6, 2506.6, 2528.2, 2548.8, 2569.1]],
    ["3274000", "Kota Cirebon", "kota", [333.3, 336.9, 341.2, 342.0, 344.9, 347.5, 350.1]],
    ["3275000", "Kota Bekasi", "kota", [2543.7, 2564.9, 2590.3, 2627.2, 2644.1, 2648.3, 2653.0]],
    ["3276000", "Kota Depok", "kota", [2056.3, 2085.9, 2123.3, 2145.4, 2163.6, 2168.0, 2173.3]],
    ["3277000", "Kota Cimahi", "kota", [568.4, 571.6, 575.2, 590.8, 598.7, 606.4, 614.0]],
    ["3278000", "Kota Tasikmalaya", "kota", [716.2, 723.9, 733.5, 741.8, 750.7, 759.4, 767.9]],
    ["3279000", "Kota Banjar", "kota", [201.0, 203.4, 206.5, 207.5, 209.8, 212.0, 214.1]]
  ].map(([kode, nama, jenis, penduduk]) => ({ kode, nama, jenis, penduduk }));

  // Membandingkan data BPS dengan model Fibonacci: M(t) = P(0) x F(t + 2),
  // dengan t = jumlah tahun sejak tahun awal dan F(1) = F(2) = 1.
  // Dikalikan P(0) agar model berangkat dari jumlah penduduk yang sebenarnya. Pola Fibonacci tetap
  // terjaga karena M(t) = M(t - 1) + M(t - 2) untuk t >= 2.
  // Indeks t + 2 membuat pengalinya 1, 2, 3, 5 seperti soal kelinci Fibonacci. Dengan t + 1,
  // pengalinya 1, 1, 2, 3 sehingga model tidak tumbuh sama sekali pada tahun pertama.
  // Parameter fibonacci adalah fungsi dari core.js yang menerima n dan mengembalikan F(n)
  // dalam bentuk Number atau BigInt.
  // Tahun awal tidak ikut dihitung dalam MAE dan MAPE karena model disamakan dengan data di titik itu.
  function hitungDeviasi(kode, fibonacci, awal = PERIODE_UTAMA.awal, akhir = PERIODE_UTAMA.akhir) {
    const wilayah = WILAYAH.find((w) => w.kode === kode);
    if (!wilayah) throw new RangeError("Kode wilayah tidak ditemukan: " + kode);
    const i0 = TAHUN.indexOf(awal);
    const i1 = TAHUN.indexOf(akhir);
    if (i0 < 0 || i1 <= i0) throw new RangeError("Periode tidak valid: " + awal + "-" + akhir);

    const dasar = wilayah.penduduk[i0];
    const baris = TAHUN.slice(i0, i1 + 1).map((tahun, t) => {
      const aktual = wilayah.penduduk[i0 + t];
      const model = dasar * Number(fibonacci(t + 2));
      const selisih = model - aktual;
      return { tahun, t, aktual, model, selisih, errorPersen: (Math.abs(selisih) / aktual) * 100 };
    });

    const diuji = baris.slice(1);
    const rataRata = (ambil) => diuji.reduce((jumlah, b) => jumlah + ambil(b), 0) / diuji.length;
    return {
      wilayah: wilayah.nama,
      awal,
      akhir,
      baris,
      mae: rataRata((b) => Math.abs(b.selisih)),
      mape: rataRata((b) => b.errorPersen),
      lajuAktualPersen: ((wilayah.penduduk[i1] / dasar) ** (1 / (i1 - i0)) - 1) * 100
    };
  }

  // Format untuk halaman Dataset di app.js: satu baris per wilayah per tahun pada periode utama.
  // population dalam jiwa. n adalah indeks Fibonacci yang dipakai model pada tahun itu, yaitu t + 2,
  // sehingga 2023 = 2, 2024 = 3, 2025 = 4, dan 2026 = 5.
  const source = "BPS, data proyeksi berdasarkan Sensus Penduduk 2020, bukan hasil sensus. " +
    SUMBER.filter((s) => s.awal === PERIODE_UTAMA.awal).map((s) => "Sumber " + s.cakupan + ": " + s.nama + ", " + s.url).join(" | ");
  const rows = WILAYAH.flatMap(({ nama, penduduk }) =>
    TAHUN.filter((tahun) => tahun >= PERIODE_UTAMA.awal).map((tahun) => ({
      region: nama,
      year: tahun,
      population: Math.round(penduduk[TAHUN.indexOf(tahun)] * 1000),
      n: tahun - PERIODE_UTAMA.awal + 2
    })));

  return { source, rows, TAHUN, SUMBER, PERIODE_UTAMA, WILAYAH, hitungDeviasi };
})();

if (typeof window !== "undefined") window.FibonacciData = FibonacciData;
if (typeof module !== "undefined") module.exports = FibonacciData;
