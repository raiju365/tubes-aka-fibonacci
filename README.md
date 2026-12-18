# FiboLab

Tugas Besar Analisis Kompleksitas Algoritma. Aplikasi web ini membandingkan waktu eksekusi Fibonacci iteratif dan rekursif langsung di peramban untuk setiap indeks dari 0 sampai n.

## Menjalankan aplikasi

Untuk mencoba antarmuka, buka `dist/index.html` di peramban modern. Tidak ada paket npm atau CDN yang perlu dipasang. Bila `data.js` membaca CSV melalui `fetch`, jalankan server HTTP dari direktori utama proyek agar berkas CSV bisa diakses.

```sh
git clone --branch website https://github.com/raiju365/tubes-aka-fibonacci.git
cd tubes-aka-fibonacci
python -m http.server 8000
```

Di Windows, gunakan `py -m http.server 8000` jika perintah `python` tidak tersedia. Buka [FiboLab di komputer lokal](http://localhost:8000/dist/). Hentikan server dengan Ctrl+C.

## Menggunakan laboratorium

1. Saat halaman dibuka, aplikasi menjalankan uji awal sampai n = 30. Hasil akhirnya harus 832.040.
2. Masukkan bilangan bulat 0 sampai 35 melalui kolom angka, tombol tambah dan kurang, penggeser, atau pilihan cepat. Tombol panah melingkar mengembalikan nilai input ke 30.
3. Klik **Jalankan uji**. Setiap baris mewakili satu indeks. Kartu di bawah grafik merangkum hasil pada indeks terakhir yang selesai diuji.
4. Arahkan penunjuk ke grafik atau pilih **Tabel** untuk melihat waktu kedua algoritma. Garis hijau kebiruan menunjukkan versi iteratif dan garis jingga menunjukkan versi rekursif. Pada skala linear, waktu iteratif yang sangat kecil bisa tampak seperti nol.
5. Klik ikon unduh untuk menyimpan hasil uji terakhir sebagai CSV. Kolomnya adalah `n,fibonacci,iterative_ms,recursive_ms,mode`. Angka dalam CSV memakai titik desimal.
6. Bila data tersedia, buka **Dataset**, pilih indeks pada baris yang diinginkan, lalu klik **Jalankan uji**. Halaman **Metode** menjelaskan kompleksitas dan cara pengukuran.

## Status integrasi

**Mode demo** memakai dua fungsi lokal di `dist/app.js` bila pasangan fungsi tim belum lengkap. Semua waktu diukur saat aplikasi berjalan. Gunakan hasil berlabel **Algoritma tim** untuk analisis implementasi kelompok setelah integrasi. Periksa juga kolom `mode` pada CSV, yang berisi `demo` atau `core`.

Halaman dataset tetap kosong hingga data diterbitkan oleh `dist/data.js`. Tidak ada angka kependudukan bawaan. Format di bawah merupakan usulan antarmuka untuk menghubungkan pekerjaan ketiga anggota.

| Bagian | Berkas | Tanggung jawab |
| --- | --- | --- |
| Orang 1 | `dist/core.js`, `test.js`, `benchmark_reference.py` | Algoritma, pengujian dan pengukuran pembanding di Python |
| Orang 2 | `dataset.csv`, `dist/data.js` | Sumber resmi, pengolahan dan pemetaan indeks |
| Orang 3 | `dist/index.html`, `dist/style.css`, `dist/app.js`, `README.md` | Antarmuka, integrasi, grafik dan dokumentasi |

### Algoritma

Di akhir `dist/core.js`, hubungkan kedua fungsi sinkron ke objek berikut. Sesuaikan nama di sisi kanan dengan nama fungsi implementasi tim.

```js
window.FibonacciCore = {
  iterative: fibonacciIterative,
  recursive: fibonacciRecursive
};
```

Setiap fungsi menerima satu bilangan bulat n dan mengembalikan bilangan bertipe Number, dengan F(0) = 0 dan F(1) = 1. Jangan mencetak ke konsol di dalam fungsi yang diukur. Jika versinya untuk Node.js juga menggunakan `module.exports`, pastikan akses ke `module` dan `window` masing-masing dijaga dengan pemeriksaan `typeof`. Aplikasi juga mengenali pasangan fungsi global `fibonacciIterative` dan `fibonacciRecursive`, atau `fibIterative` dan `fibRecursive`.

### Data kependudukan

Di `dist/data.js`, olah CSV menjadi objek berikut. Variabel di dalam contoh merujuk ke hasil pengolahan tim data.

```js
window.FibonacciData = {
  source: sourceNameAndUrl,
  rows: processedRows
};
window.dispatchEvent(new Event('fibonacci-data-ready'));
```

Setiap elemen `processedRows` memiliki properti `region` (nama wilayah), `year` (tahun), `population` (jumlah penduduk berupa bilangan bulat), dan `n` (indeks bulat 0 sampai 35). Kirim event setelah pembacaan asinkron selesai. Dari halaman `/dist/`, alamat relatif CSV adalah `../dataset.csv`.

Tim data perlu mendokumentasikan cara memperoleh n dari data sesuai ketentuan tugas. Antarmuka hanya meneruskan n yang disediakan. Jumlah penduduk ditampilkan sebagai konteks dan tidak langsung dipakai sebagai kedalaman rekursi. Aplikasi ini tidak memprediksi pertumbuhan penduduk.

## Pengukuran dan batasan

Setiap indeks diperiksa terhadap nilai acuan dari relasi F(n) = F(n − 1) + F(n − 2). Setelah satu pemanggilan awal, aplikasi menjalankan tiga sesi per fungsi dengan `performance.now()`. Ukuran kelompok pemanggilan berlipat dua hingga satu sesi mencapai minimal 1 ms atau total 1.048.575 pemanggilan. Satu titik grafik mewakili median dari tiga waktu rata-rata per pemanggilan, dalam ms. Waktu mencakup overhead perulangan dan penjumlahan hasil. Penggambaran grafik dilakukan di luar sesi pengukuran.

Versi iteratif dua variabel membutuhkan waktu Θ(n) dan ruang tambahan Θ(1). Rekursi langsung tanpa memoization membutuhkan waktu Θ(φⁿ) dan ruang tumpukan Θ(n), dengan φ ≈ 1,618. Batas 35 menjaga durasi demo tetap terkendali. Hasil pada perangkat berbeda bisa bervariasi karena resolusi timer, optimasi JavaScript, dan beban sistem. Untuk perbandingan, gunakan perangkat dan peramban yang sama, tutup aplikasi berat, lalu ulangi uji. Jangan menggabungkan waktu Python dan JavaScript sebagai satu seri pengukuran.

## Pemeriksaan setelah penggabungan

- Pastikan label **Algoritma tim** muncul, lalu periksa F(0) = 0, F(1) = 1, F(10) = 55, dan F(35) = 9.227.465.
- Pastikan input negatif, desimal, dan angka di atas 35 ditolak.
- Cocokkan sumber dan baris dataset dengan CSV resmi. Pastikan pemilihan baris mengisi n yang benar.
- Uji n = 10, lalu periksa bahwa tabel dan CSV masing-masing memuat 11 baris data dengan mode core.

## Referensi desain

- [Codrops, Wide](https://tympanus.net/codrops/2026/09/28/wide-template/) untuk komposisi grid dan tipografi.
- [Awwwards, Data Visualization](https://www.awwwards.com/websites/data-visualization/) untuk penyajian data interaktif.
- [21st.dev, Stats Chart Tabs](https://docs.21st.dev/%40infiniterraetincelle/components/stats-chart-tabs) untuk pola kontrol grafik.

Ilustrasi spiral digambar melalui Canvas dan grafik dibuat dengan SVG tanpa dependensi eksternal.
