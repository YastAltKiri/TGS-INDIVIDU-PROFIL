# Biodata & Portofolio — Riast Dwi Sanditya (Yast)

Situs satu halaman berisi biodata, perjalanan, hasil potret, dan proyek web milik Riast Dwi Sanditya (Yast), mahasiswa Informatika Universitas Pancasila. Dibuat sebagai **tugas profil individu** di Celerates Acceleration Mastery Program.

Situs ini statis: hanya HTML, CSS, dan JavaScript, tanpa *framework* dan tanpa proses *build*.

## Isi halaman

| Section | Isi |
|---|---|
| **Beranda** | Nama besar dan foto profil |
| **Tentang** | Perkenalan singkat |
| **Keahlian** | Web & Frontend, Backend & Basis Data, Pemrograman & Rekayasa, Fotografi & Dokumentasi |
| **Perjalanan** | Linimasa dari Samarinda sampai kuliah dan menjadi asisten praktikum di Jakarta |
| **Foto** | Galeri hasil potret (bergulir ke samping di layar lebar, ada *lightbox* untuk memperbesar) |
| **Proyek** | Kartu proyek web yang menumpuk saat di-scroll, lengkap dengan tautan demo |
| **Kontak** | Cara menghubungi, ditutup tanda tangan "Yast" di footer |

## Fitur

- **Salam pembuka dari maskot.** Kucing mengintip dari samping, melompat ke tengah layar untuk menyapa, lalu turun dan pindah ke atas foto profil. Ada tombol **Lewati** bagi yang ingin langsung masuk.
- **Pet kucing.** Seekor kucing hitam kecil berkaki putih dengan mata biru dan hijau ikut berpindah ke section yang sedang dibaca dan melakukan kegiatan berbeda di tiap section: tidur, duduk, bermain, berjalan, memotret, mengetik, dan melambai. Kalau kucingnya ditekan (klik, Enter, atau Spasi), ia mengeong atau mendengkur.
- **Efek foto-kode.** Kursor atau jari di foto profil, juga di foto galeri yang diperbesar, membuka versi foto yang tersusun dari huruf kode. Di latarnya, ikon coding beterbangan.
- **Animasi scroll.** Section bergeser masuk dari samping, judul muncul dengan efek glitch, scroll halus, galeri horizontal, dan kartu proyek yang menumpuk. Gayanya terinspirasi dari landonorris.com.
- **Jendela kereta.** Di section Perjalanan, pemandangan bergeser dari Samarinda ke Jakarta, dari pagi sampai malam, mengikuti cerita yang sedang dibaca.
- **Loading antar section.** Berpindah ke section yang jauh lewat menu menampilkan layar loading ala video game: dua panel menutup dari kiri dan kanan, lalu terbuka di section tujuan.
- **Responsif.** Tata letak menyesuaikan HP, tablet, dan desktop, termasuk menu khusus untuk HP.
- **Aksesibel.** Semua bisa dipakai dengan keyboard. Animasi dimatikan bila pengguna memilih *reduce motion* di perangkatnya, dan halaman tetap berfungsi walau library animasi gagal dimuat.

## Teknologi

- HTML, CSS, dan JavaScript murni
- [GSAP 3.12.5](https://gsap.com/) + ScrollTrigger untuk animasi
- [Lenis 1.1.13](https://lenis.darkroom.engineering/) untuk scroll halus
- Font Google: Bricolage Grotesque, Figtree, Mrs Saint Delafield
- Ikon: [Flaticon Uicons](https://www.flaticon.com/uicons)
- Tes otomatis: Python + [Playwright](https://playwright.dev/python/)

Library, font, dan ikon disimpan di folder proyek (`vendor/`, `fonts/`), jadi situs tidak bergantung pada server lain dan tidak perlu menginstal apa pun.

## Struktur folder

```
index.html     seluruh halaman
style.css      semua gaya, dikelompokkan per section
script.js      semua interaksi: menu, animasi, salam pembuka, kucing, suara
images/        foto asli + foto profil + gambar proyek
images/web/    versi foto & gambar proyek yang sudah diperkecil (inilah yang dipakai halaman)
images/perjalanan/  panorama jendela kereta (dibuat oleh tools/panorama.py)
vendor/        GSAP, ScrollTrigger, Lenis
fonts/         font & ikon (lisensi di LISENSI.txt)
sound/         suara kucing (cat-sound-1..9.mp3)
favicon.svg    ikon web berbentuk kepala kucing (+ versi PNG)
info.md        catatan penjelasan cara kerja tiap fitur
tests/         tes otomatis Playwright
```

## Menjalankan

Cukup buka `index.html` di browser. Atau gunakan ekstensi **Live Server** di VS Code supaya halaman otomatis dimuat ulang saat file diubah.

## Tes

Butuh Python dan Playwright:

```bash
pip install playwright
playwright install chromium

python tests/test_nav.py         # menu HP & desktop
python tests/test_opening.py     # salam pembuka dari kucing
python tests/test_cat.py         # pet kucing & suaranya
python tests/test_motion.py      # animasi scroll, glitch, & efek foto-kode
```

Setiap tes mencetak `SEMUA LULUS` bila tidak ada yang gagal.

## Kredit

- Suara kucing: diambil dari Pixabay, lalu dipotong dan disamakan kerasnya.
- Kucing, ikon web, dan panorama jendela kereta: dibuat sendiri untuk situs ini.
- Foto: milik pribadi Riast Dwi Sanditya.
