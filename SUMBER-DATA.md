# Sumber dan Pemeriksaan Data Penduduk

Dokumen ini menjelaskan asal angka di [dataset.csv](dataset.csv) dan [dist/data.js](dist/data.js), serta alasan total provinsi tahun 2022 dan 2023 diperbaiki. Seluruh tabel BPS diakses pada 18 Desember 2026.

## 1. Sumber per periode

Hanya tahun 2020 yang merupakan data sensus. Tahun 2021 sampai 2026 adalah data proyeksi BPS yang dihitung dari hasil Sensus Penduduk 2020.

| Periode | Cakupan | Jenis data | Waktu acuan | Sumber | Tabel BPS |
| --- | --- | --- | --- | --- | --- |
| 2020 | semua wilayah | sensus | September 2020 | Sensus Penduduk 2020 | [buka tabel](https://jabar.bps.go.id/id/statistics-table/2/NzMwIzI=/tabel.html) |
| 2021-2022 | semua wilayah | proyeksi | Juni tiap tahun | Proyeksi Penduduk Interim 2020-2023 | [buka tabel](https://ciamiskab.bps.go.id/id/statistics-table/2/MTY1IzI=/tabel.html) |
| 2023-2026 | kabupaten/kota | proyeksi | Juni tiap tahun | Proyeksi Penduduk Kabupaten/Kota Provinsi Jawa Barat 2020-2035 | [buka tabel](https://jabar.bps.go.id/id/statistics-table/3/V1ZSbFRUY3lTbFpEYTNsVWNGcDZjek53YkhsNFFUMDkjMw==/tabel.html?year=2026) |
| 2023-2026 | provinsi | proyeksi | Juni tiap tahun | Proyeksi Penduduk Indonesia 2020-2050 | [buka tabel](https://www.bps.go.id/id/statistics-table/3/V1ZSbFRUY3lTbFpEYTNsVWNGcDZjek53YkhsNFFUMDkjMw==/tabel.html?year=2026) |

Untuk tabel 2023-2026, tahun lain dibuka dengan mengganti nilai `year` di akhir tautan.

## 2. Perbedaan total provinsi tahun 2023

Jumlah penduduk 27 kabupaten/kota tahun 2023 adalah 49.860,2 ribu jiwa. Dua tabel BPS mencantumkan total provinsi yang berbeda:

| Tabel | Total provinsi (ribu jiwa) | Jumlah 27 kabupaten/kota dikurangi total provinsi (ribu jiwa) | Laju yang diterbitkan | Laju dihitung ulang |
| --- | ---: | ---: | ---: | ---: |
| [BPS Provinsi Jawa Barat](https://jabar.bps.go.id/id/statistics-table/3/V1ZSbFRUY3lTbFpEYTNsVWNGcDZjek53YkhsNFFUMDkjMw==/tabel.html?year=2023) | 49.927,4 | -67,2 | 1,18% | 1,23% |
| [BPS pusat](https://www.bps.go.id/id/statistics-table/3/V1ZSbFRUY3lTbFpEYTNsVWNGcDZjek53YkhsNFFUMDkjMw==/tabel.html?year=2023) (dipakai) | 49.860,3 | -0,1 | 1,18% | 1,18% |

Angka BPS pusat dipakai karena dua alasan. Pertama, angkanya cocok dengan jumlah 27 kabupaten/kota. Kedua, laju 1,18% per tahun yang diterbitkan kedua tabel hanya cocok dengan angka BPS pusat. Laju dihitung ulang dari hasil sensus September 2020 (48.274,2 ribu jiwa) ke Juni 2023, yaitu 2,75 tahun:

```text
(49.860,3 / 48.274,2) ^ (1 / 2,75) - 1 = 1,18%
(49.927,4 / 48.274,2) ^ (1 / 2,75) - 1 = 1,23%
```

Alasan tabel BPS Provinsi Jawa Barat mencantumkan angka yang berbeda tidak dijelaskan pada halamannya.

## 3. Perbedaan total tahun 2022

[Tabel BPS Provinsi Jawa Barat](https://jabar.bps.go.id/id/statistics-table/3/V1ZSbFRUY3lTbFpEYTNsVWNGcDZjek53YkhsNFFUMDkjMw==/tabel.html?year=2022) membulatkan angka 2022 ke ribuan, sehingga jumlah 27 kabupaten/kota (49.404,0 ribu) terlihat berbeda 2,0 ribu dari total provinsi (49.406,0 ribu). Pada [tabel asli dalam satuan jiwa](https://ciamiskab.bps.go.id/id/statistics-table/2/MTY1IzI=/tabel.html), jumlah 27 kabupaten/kota sama persis dengan total provinsi, yaitu 49.405.808 jiwa. Jadi selisih itu hanya akibat pembulatan.

Cara membuka tabel asli: buka tautannya, tutup popup pengumuman, lalu pilih tahun 2022. Halaman itu pertama kali menampilkan tahun 2023.

| Kode | Wilayah | Tabel asli (jiwa) | Tabel BPS Jawa Barat (ribu jiwa) | dataset.csv (ribu jiwa) |
| --- | --- | ---: | ---: | ---: |
| 3200000 | Provinsi Jawa Barat | 49.405.808 | 49.406,0 | 49.405,8 |
| 3201000 | Kabupaten Bogor | 5.566.838 | 5.567,0 | 5.566,8 |
| 3202000 | Kabupaten Sukabumi | 2.806.664 | 2.807,0 | 2.806,7 |
| 3203000 | Kabupaten Cianjur | 2.542.793 | 2.543,0 | 2.542,8 |
| 3204000 | Kabupaten Bandung | 3.718.660 | 3.719,0 | 3.718,7 |
| 3205000 | Kabupaten Garut | 2.627.220 | 2.627,0 | 2.627,2 |
| 3206000 | Kabupaten Tasikmalaya | 1.906.288 | 1.906,0 | 1.906,3 |
| 3207000 | Kabupaten Ciamis | 1.247.768 | 1.248,0 | 1.247,8 |
| 3208000 | Kabupaten Kuningan | 1.196.017 | 1.196,0 | 1.196,0 |
| 3209000 | Kabupaten Cirebon | 2.315.417 | 2.315,0 | 2.315,4 |
| 3210000 | Kabupaten Majalengka | 1.335.460 | 1.335,0 | 1.335,5 |
| 3211000 | Kabupaten Sumedang | 1.167.033 | 1.167,0 | 1.167,0 |
| 3212000 | Kabupaten Indramayu | 1.871.832 | 1.872,0 | 1.871,8 |
| 3213000 | Kabupaten Subang | 1.624.386 | 1.624,0 | 1.624,4 |
| 3214000 | Kabupaten Purwakarta | 1.028.569 | 1.029,0 | 1.028,6 |
| 3215000 | Kabupaten Karawang | 2.505.247 | 2.505,0 | 2.505,2 |
| 3216000 | Kabupaten Bekasi | 3.214.791 | 3.215,0 | 3.214,8 |
| 3217000 | Kabupaten Bandung Barat | 1.846.969 | 1.847,0 | 1.847,0 |
| 3218000 | Kabupaten Pangandaran | 432.380 | 432,0 | 432,4 |
| 3271000 | Kota Bogor | 1.063.513 | 1.064,0 | 1.063,5 |
| 3272000 | Kota Sukabumi | 356.410 | 356,0 | 356,4 |
| 3273000 | Kota Bandung | 2.461.553 | 2.462,0 | 2.461,6 |
| 3274000 | Kota Cirebon | 341.235 | 341,0 | 341,2 |
| 3275000 | Kota Bekasi | 2.590.257 | 2.590,0 | 2.590,3 |
| 3276000 | Kota Depok | 2.123.349 | 2.123,0 | 2.123,3 |
| 3277000 | Kota Cimahi | 575.235 | 575,0 | 575,2 |
| 3278000 | Kota Tasikmalaya | 733.467 | 733,0 | 733,5 |
| 3279000 | Kota Banjar | 206.457 | 206,0 | 206,5 |
|  | Jumlah 27 kabupaten/kota | 49.405.808 | 49.404,0 | 49.405,9 |

Kolom terakhir adalah tabel asli yang dibagi 1.000 dan dibulatkan satu angka di belakang koma. Karena itu jumlahnya (49.405,9 ribu) masih berbeda 0,1 ribu dari total provinsi (49.405,8 ribu).
