![Fibonacci · Analisis Kompleksitas Algoritma](.github/assets/fibonacci.svg)

<p align="center">
  <a href="#mulai"><strong>Mulai cepat</strong></a> &nbsp; · &nbsp;
  <a href="#uji"><strong>Panduan uji</strong></a> &nbsp; · &nbsp;
  <a href="#metode"><strong>Metode</strong></a> &nbsp; · &nbsp;
  <a href="#tim"><strong>Ruang tim</strong></a>
</p>

**Laboratorium Fibonacci** memperlihatkan bagaimana waktu eksekusi dua algoritma berubah saat indeks Fibonacci bertambah. Keduanya menghasilkan bilangan yang sama, tetapi berapa lama waktu yang dibutuhkan masing-masing untuk menghitungnya?

Proyek ini dikembangkan untuk Tugas Besar Analisis Kompleksitas Algoritma. Seluruh pengukuran berlangsung langsung di peramban.

> [!NOTE]
> **Status saat ini · Mode demo**  
> Grafik, tabel, dan ekspor CSV sudah dapat dicoba dengan algoritma lokal. Integrasi algoritma tim dan dataset kependudukan masih menunggu berkas dari masing-masing anggota.

<a id="mulai"></a>
## 🚀 Mulai cepat

[**Unduh proyek (.zip)**](https://github.com/raiju365/tubes-aka-fibonacci/archive/refs/heads/website.zip), ekstrak berkasnya, lalu buka [`dist/index.html`](dist/index.html) di peramban. Mode demo dapat berjalan tanpa instalasi tambahan.

Gunakan ikon layar penuh di kanan atas untuk menampilkan grafik saat presentasi. Tekan **Esc** untuk kembali jika peramban mendukung mode ini.

Saat halaman terbuka, aplikasi otomatis menguji indeks 0 hingga 30. Jika pengujian selesai, bagian **Hasil** akan menampilkan **F(30) = 832.040**.

<details>
<summary><strong>Menjalankan proyek melalui Git dan server lokal</strong></summary>

Gunakan cara ini saat mengembangkan aplikasi atau membaca `dataset.csv` melalui `fetch`. Siapkan Git dan Python 3, lalu jalankan perintah berikut dari terminal.

```sh
git clone --branch website https://github.com/raiju365/tubes-aka-fibonacci.git
cd tubes-aka-fibonacci
python -m http.server 8000 --bind 127.0.0.1
```

Di Windows, gunakan `py -m http.server 8000 --bind 127.0.0.1` jika perintah `python` tidak tersedia.

Buka [aplikasi di peramban](http://127.0.0.1:8000/dist/). Untuk menghentikan server, tekan <kbd>Ctrl</kbd> + <kbd>C</kbd> di terminal.

</details>

<a id="uji"></a>
## 📊 Panduan pengujian

Coba mulai dari **n = 10**, lalu ulangi dengan **n = 30**. Perhatikan perubahan waktu eksekusi kedua algoritma saat indeks bertambah.

| Langkah | Cara menggunakan aplikasi |
| :--- | :--- |
| **01 · Tentukan indeks** | Masukkan bilangan bulat dari 0 hingga 35. Gunakan kolom angka, penggeser, atau tombol pilihan cepat. Tombol ↺ mengembalikan indeks ke 30. |
| **02 · Jalankan uji** | Klik **Jalankan uji**. Aplikasi mengukur kedua algoritma untuk setiap indeks dari 0 hingga nilai yang dipilih. |
| **03 · Bandingkan hasil** | Arahkan penunjuk ke **Grafik** untuk melihat waktu pada satu indeks. Buka **Tabel** untuk membandingkan seluruh hasil dalam milidetik (ms). |
| **04 · Simpan hasil** | Klik ikon unduh di samping **Tabel** untuk menyimpan hasil pengujian terakhir dalam format CSV. |

> [!TIP]
> Garis iteratif bisa terlihat menyatu dengan sumbu horizontal karena waktunya sangat kecil dibandingkan waktu rekursif. Buka **Tabel** untuk melihat nilainya dengan lebih teliti.

<details>
<summary><strong>Arti setiap kolom dalam berkas CSV</strong></summary>

| Kolom | Keterangan |
| :--- | :--- |
| `n` | Indeks Fibonacci yang diuji |
| `fibonacci` | Nilai F(n) yang dihasilkan kedua algoritma |
| `iterative_ms` | Waktu eksekusi algoritma iteratif dalam ms |
| `recursive_ms` | Waktu eksekusi algoritma rekursif dalam ms |
| `mode` | `demo` untuk algoritma lokal atau `core` untuk algoritma tim |

Berkas CSV menggunakan koma sebagai pemisah kolom dan titik sebagai tanda desimal. Untuk menganalisis implementasi kelompok, gunakan hasil dengan nilai `core` pada kolom `mode`.

</details>

<a id="metode"></a>
## 🔬 Metode dan kompleksitas

Deret Fibonacci dimulai dari **F(0) = 0** dan **F(1) = 1**. Setiap suku berikutnya merupakan jumlah dua suku sebelumnya. Perbedaan kedua algoritma terletak pada cara memperoleh dua nilai tersebut.

| Algoritma | Cara kerja | Waktu | Ruang tambahan |
| :--- | :--- | :---: | :---: |
| **Iteratif** | Memperbarui dua nilai terakhir pada setiap putaran. | Θ(n) | Θ(1) |
| **Rekursif** | Menghitung F(n − 1) dan F(n − 2) tanpa menyimpan hasil sebelumnya. | Θ(φⁿ) | Θ(n) |

Nilai φ sekitar 1,618. Pada rekursi langsung, satu nilai dapat dihitung berkali-kali. Misalnya, saat menghitung F(5), kedua cabang rekursi membutuhkan F(3). Pengulangan ini membuat jumlah pemanggilan fungsi meningkat pesat. Karena itu, aplikasi membatasi pengujian hingga **n = 35**.

<details>
<summary><strong>Bagaimana satu titik pada grafik dihitung?</strong></summary>

1. Aplikasi memanggil setiap fungsi sekali untuk memeriksa hasilnya terhadap nilai acuan Fibonacci.
2. Untuk setiap indeks, aplikasi mengukur waktu dengan `performance.now()` dalam tiga sesi terpisah.
3. Di setiap sesi, jumlah pemanggilan per kelompok bertambah dua kali lipat hingga durasi mencapai 1 ms atau jumlah pemanggilan mencapai 1.048.575.
4. Durasi setiap sesi dibagi dengan jumlah pemanggilan. **Median dari ketiga rata-rata** tersebut menjadi nilai yang ditampilkan pada grafik.

Pengukuran mencakup waktu perulangan dan penjumlahan hasil. Aplikasi menggambar grafik setelah pengukuran selesai.

Untuk memperoleh hasil yang lebih konsisten, gunakan perangkat dan peramban yang sama, tutup aplikasi berat, lalu ulangi pengujian. Sajikan hasil pengukuran Python dan JavaScript secara terpisah karena lingkungan eksekusinya berbeda.

</details>

<a id="tim"></a>
## 🧩 Ruang tim

| Penanggung jawab | Lingkup pekerjaan | Berkas |
| :--- | :--- | :--- |
| **Anggota 1** | Implementasi algoritma, pengujian, dan pengukuran pembanding dengan Python | [core.js](dist/core.js) · [test.js](test.js) · [benchmark_reference.py](benchmark_reference.py) |
| **Anggota 2** | Pengumpulan data resmi, pengolahan data, dan penentuan indeks | [dataset.csv](dataset.csv) · [data.js](dist/data.js) |
| **Anggota 3** | Antarmuka, integrasi, visualisasi hasil, dan dokumentasi | [index.html](dist/index.html) · [style.css](dist/style.css) · [app.js](dist/app.js) · [README.md](README.md) |

<details>
<summary><strong>Integrasi algoritma · core.js</strong></summary>

Hubungkan kedua fungsi di akhir `dist/core.js`. Sesuaikan nama fungsi di sisi kanan dengan implementasi tim.

```js
if (typeof window !== 'undefined') {
  window.FibonacciCore = {
    iterative: fibonacciIterative,
    recursive: fibonacciRecursive
  };
}
```

Kedua fungsi harus berjalan secara sinkron, menerima indeks bulat `n`, dan mengembalikan nilai bertipe `Number`. Hindari pencetakan ke konsol selama pengukuran. Jika berkas yang sama digunakan di Node.js, periksa ketersediaan `module` sebelum mengakses `module.exports`.

Aplikasi juga mengenali pasangan fungsi global `fibonacciIterative` dan `fibonacciRecursive`, atau `fibIterative` dan `fibRecursive`. Jika salah satu fungsi belum tersedia, kedua pengukuran tetap menggunakan algoritma lokal di `dist/app.js`.

</details>

<details>
<summary><strong>Integrasi data kependudukan · data.js</strong></summary>

Dari halaman `/dist/`, gunakan jalur `../dataset.csv` untuk membaca data. Setelah pengolahan selesai, isi `sourceNameAndUrl` dengan nama dan tautan sumber resmi serta `processedRows` dengan daftar baris hasil pengolahan.

```js
window.FibonacciData = {
  source: sourceNameAndUrl,
  rows: processedRows
};

window.dispatchEvent(new Event('fibonacci-data-ready'));
```

| Properti per baris | Isi |
| :--- | :--- |
| `region` | Nama wilayah |
| `year` | Tahun pengamatan |
| `population` | Jumlah penduduk dalam bilangan bulat |
| `n` | Indeks Fibonacci berupa bilangan bulat dari 0 hingga 35 |

Dokumentasikan cara menentukan `n` dari data sesuai ketentuan tugas. Jumlah penduduk ditampilkan sebagai konteks. Pengujian menggunakan indeks `n` yang disediakan tim data.

Setelah data tersedia, buka **Dataset**, pilih indeks pada salah satu baris, lalu klik **Jalankan uji** di halaman **Laboratorium**.

</details>

<details>
<summary><strong>Daftar pemeriksaan setelah penggabungan kode</strong></summary>

- [ ] Label **Algoritma tim** muncul di bawah tombol **Jalankan uji**.
- [ ] Kedua algoritma menghasilkan F(0) = 0, F(1) = 1, F(10) = 55, dan F(35) = 9.227.465.
- [ ] Aplikasi menolak bilangan negatif, pecahan, dan indeks di atas 35.
- [ ] Sumber dan isi tabel kependudukan sesuai dengan CSV resmi.
- [ ] Pemilihan baris pada halaman **Dataset** mengisi indeks yang sesuai.
- [ ] Pengujian n = 10 menghasilkan 11 baris data pada tabel dan CSV. Seluruh baris CSV memiliki nilai `core` pada kolom `mode`.

</details>
