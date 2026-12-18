![Fibonacci · Analisis Kompleksitas Algoritma](.github/assets/fibonacci.svg)

<p align="center">
  <a href="#mulai"><strong>Mulai cepat</strong></a> &nbsp; · &nbsp;
  <a href="#uji"><strong>Laboratorium</strong></a> &nbsp; · &nbsp;
  <a href="#model"><strong>Model penduduk</strong></a> &nbsp; · &nbsp;
  <a href="#metode"><strong>Metode</strong></a> &nbsp; · &nbsp;
  <a href="#tes"><strong>Pengujian</strong></a> &nbsp; · &nbsp;
  <a href="#tim"><strong>Tim</strong></a>
</p>

**Berapa lama dua algoritma menghitung bilangan Fibonacci yang sama?** Di Laboratorium, kamu bisa mengukur waktu eksekusi masing-masing algoritma. Di halaman Dataset, kamu bisa melihat seberapa jauh model Fibonacci menyimpang dari data penduduk Jawa Barat.

Proyek ini merupakan Tugas Besar Analisis Kompleksitas Algoritma. Seluruh perhitungan berjalan di peramban menggunakan fungsi kelompok di [core.js](dist/core.js) dan [data.js](dist/data.js).

<a id="mulai"></a>
## 🚀 Mulai cepat

1. [Unduh branch main](https://github.com/raiju365/tubes-aka-fibonacci/archive/refs/heads/main.zip) dan ekstrak arsipnya.
2. Buka [dist/index.html](dist/index.html) dari folder hasil ekstraksi. Biarkan berkas lain di dalam folder yang sama.
3. Pilih **Keduanya**, atur **n = 10**, lalu klik **Jalankan uji**. Hasilnya **F(10) = 55** dengan 11 baris pengukuran untuk n = 0 sampai 10.

Saat Laboratorium dibuka, panel hasil menampilkan spiral Fibonacci. Grafik, tabel, dan tombol unduh muncul setelah pengujian selesai. Untuk presentasi, gunakan tombol layar penuh jika tersedia di peramban dan tekan **Esc** untuk keluar.

<details>
<summary><strong>Menjalankan proyek melalui Git dan server lokal</strong></summary>

```sh
git clone --branch main https://github.com/raiju365/tubes-aka-fibonacci.git
cd tubes-aka-fibonacci
python -m http.server 8000 --bind 127.0.0.1
```

Di Windows, kamu juga bisa menggunakan `py -m http.server 8000 --bind 127.0.0.1`. Buka [Laboratorium](http://127.0.0.1:8000/dist/) dan tekan **Ctrl + C** di terminal untuk menghentikan server.

</details>

<a id="uji"></a>
## 📊 Laboratorium

| Pilihan | Fungsi yang diukur | Hasil pada grafik, tabel, dan CSV |
| :--- | :--- | :--- |
| **Iteratif** | `fibonacciIterative(n)` | Waktu iteratif |
| **Rekursif** | `fibonacciRecursive(n)` | Waktu rekursif |
| **Keduanya** | Kedua fungsi secara bergantian | Dua seri waktu yang bisa dibandingkan |

Masukkan indeks bulat dari **0 hingga 35** melalui kolom angka, penggeser, atau tombol pilihan cepat. Tekan **Jalankan uji** setiap kali ingin mengukur ulang. Saat algoritma diganti, hasil sebelumnya akan dihapus. **Atur ulang** mengembalikan indeks ke 30 dan membersihkan hasil tanpa mengubah pilihan algoritma.

- **Grafik** menampilkan indeks pada sumbu horizontal dan waktu per pemanggilan dalam milidetik pada sumbu vertikal. Arahkan penunjuk atau sentuh grafik untuk melihat nilai tiap indeks.
- **Tabel** menampilkan angka yang lebih rinci. Gunakan **Sebelumnya** dan **Berikutnya** untuk berpindah halaman.
- **Unduh CSV** menyimpan semua indeks dalam pengujian terakhir. Kolomnya mencakup `n`, `fibonacci`, waktu terpilih dalam `iterative_ms` atau `recursive_ms`, serta `mode` bernilai `core`.

> [!TIP]
> Coba bandingkan n = 10 dengan n = 30. Jika garis iteratif tampak berimpit dengan nol, buka tabel untuk membaca waktu yang sangat kecil.

<a id="model"></a>
## 🗺️ Model kependudukan

Buka **Dataset**, lalu pilih wilayah, periode, dan algoritma. Tabel langsung memperbarui jumlah penduduk referensi BPS, hasil model, serta selisih dalam **jiwa**. Klik angka di kolom **Uji n** untuk membawa indeks tahun tersebut ke Laboratorium. Tombol unduh pada halaman ini menyimpan hasil pemodelan beserta MAE dan MAPE.

[Dataset kelompok](dataset.csv) mencakup 196 catatan untuk 28 wilayah selama 2020 sampai 2026. Cakupannya meliputi Provinsi Jawa Barat dan 27 kabupaten/kota. Aplikasi memakai salinan data di [data.js](dist/data.js) agar dapat berjalan secara lokal. Periode utama **2023–2026** dan lima subperiode lainnya menggunakan seri proyeksi BPS yang sama.

**Cara menghitung model**

Fungsi `hitungDeviasi(kode, fibonacci, awal, akhir)` menggunakan penduduk tahun dasar sebagai nilai awal. Jika tahun pengamatan berjarak t tahun dari tahun dasar, indeksnya adalah n = t + 2. Hasil model adalah penduduk tahun dasar dikali F(n). Saat **Keduanya** dipilih, aplikasi menjalankan fungsi tersebut dengan kedua algoritma dan memeriksa kesamaan hasil sebelum menampilkan satu tabel.

| Tahun | n | BPS Kota Bandung (jiwa) | Model Fibonacci (jiwa) | Selisih (jiwa) |
| ---: | ---: | ---: | ---: | ---: |
| 2023 | 2 | 2.506.600 | 2.506.600 | 0 |
| 2024 | 3 | 2.528.200 | 5.013.200 | +2.485.000 |
| 2025 | 4 | 2.548.800 | 7.519.800 | +4.971.000 |
| 2026 | 5 | 2.569.100 | 12.533.000 | +9.963.900 |

Untuk contoh tersebut, **MAE = 5.806.633,33 jiwa** dan **MAPE = 227,05%**. Tahun 2023 menjadi titik awal sehingga hanya tiga tahun berikutnya yang masuk perhitungan.

- **Selisih** diperoleh dari hasil model dikurangi jumlah penduduk BPS. Nilai positif berarti model lebih tinggi.
- **MAE** adalah rata-rata nilai absolut selisih dalam jiwa.
- **MAPE** adalah rata-rata persentase kesalahan absolut terhadap jumlah penduduk BPS setiap tahun.

> [!IMPORTANT]
> Model ini digunakan untuk menguji kecocokan pola Fibonacci dengan data penduduk. Contoh Kota Bandung memperlihatkan pertumbuhan model jauh melampaui proyeksi BPS. Kedua algoritma menghasilkan nilai yang sama, sehingga perbedaan waktu eksekusi tidak mengubah akurasi model.

Untuk periode analisis, total provinsi mengacu pada [BPS pusat, Proyeksi Penduduk Indonesia 2020–2050](https://www.bps.go.id/id/statistics-table/3/V1ZSbFRUY3lTbFpEYTNsVWNGcDZjek53YkhsNFFUMDkjMw==/tabel.html?year=2026). Angka kabupaten dan kota mengacu pada [BPS Provinsi Jawa Barat, Proyeksi Penduduk 2020–2035](https://jabar.bps.go.id/id/statistics-table/3/V1ZSbFRUY3lTbFpEYTNsVWNGcDZjek53YkhsNFFUMDkjMw==/tabel.html?year=2026). Klik tahun pada bagian sumber BPS untuk membuka sumber yang sesuai. Nilai asli dalam ribu jiwa dikalikan 1.000 saat ditampilkan atau diekspor. MAPE tetap dalam persen.

<a id="metode"></a>
## 🔬 Metode dan kompleksitas

Deret dimulai dari F(0) = 0 dan F(1) = 1. Untuk n ≥ 2, setiap suku adalah jumlah dua suku sebelumnya.

| Algoritma | Cara kerja | Waktu | Ruang tambahan |
| :--- | :--- | :---: | :---: |
| **Iteratif** | Memperbarui dua nilai terakhir pada setiap putaran | Θ(n) | Θ(1) |
| **Rekursif** | Memanggil F(n − 1) dan F(n − 2) tanpa menyimpan hasil sebelumnya | Θ(φⁿ) | Θ(n) |

Nilai φ sekitar 1,618. Jumlah panggilan rekursif tumbuh secara eksponensial. Laboratorium membatasi kedua pilihan hingga n = 35 agar rentang pengujiannya sama.

<details>
<summary><strong>Bagaimana satu titik pada grafik dihitung?</strong></summary>

1. Aplikasi memanggil fungsi terpilih satu kali untuk memeriksa hasilnya sebelum pengukuran.
2. Pada setiap indeks, aplikasi mengukur waktu dengan `performance.now()` dalam tiga sesi.
3. Jumlah pemanggilan per kelompok berlipat dua hingga durasi sesi mencapai 1 ms atau total pemanggilan mencapai 1.048.575.
4. Durasi setiap sesi dibagi dengan jumlah pemanggilan. Grafik menampilkan median dari ketiga rata-rata tersebut.

Pengukuran mencakup biaya perulangan dan penjumlahan hasil. Gunakan perangkat dan peramban yang sama, tutup aplikasi berat, lalu ulangi pengujian untuk membandingkan hasil.

</details>

<a id="tes"></a>
## 🧪 Pengujian

Jalankan kedua perintah berikut dari direktori utama proyek dengan Node.js.

```sh
node test.js
node test-integration.js
```

[Tes algoritma](test.js) memeriksa nilai Fibonacci, kesesuaian kedua fungsi, serta batas masukan. [Tes integrasi](test-integration.js) mencocokkan data wilayah dengan CSV dan memeriksa nilai model, selisih, MAE, serta MAPE untuk 28 wilayah × 6 periode × 2 algoritma.

<a id="tim"></a>
## 🧩 Pembagian tugas

| Anggota | Nama | NIM | Tanggung jawab | Berkas |
| :---: | :--- | :--- | :--- | :--- |
| **1** | Fikri Maulana | `103012500240` | Algoritma dan pengujian Fibonacci | [core.js](dist/core.js) · [test.js](test.js) |
| **2** | Rafli Arya Adiyatma | `103012530022` | Data BPS dan fungsi pemodelan | [dataset.csv](dataset.csv) · [data.js](dist/data.js) |
| **3** | Fahmi Aufa | `103012500199` | Antarmuka, integrasi, visualisasi, tes integrasi, dan dokumentasi | [index.html](dist/index.html) · [ui.js](dist/ui.js) · [style.css](dist/style.css) · [app.js](dist/app.js) · [test-integration.js](test-integration.js) · [README.md](README.md) |

Berkas [benchmark_reference.py](benchmark_reference.py) berisi benchmark Python pembanding Anggota 1. Jalankan `python benchmark_reference.py` secara terpisah. Pengukuran di website tetap berjalan melalui JavaScript.
