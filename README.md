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

- **Minigame blackjack pembuka.** Pengunjung bermain satu ronde blackjack sebelum masuk ke biodata. Kartu berbunyi saat dibagikan, dan ada tombol **Lewati** bagi yang ingin langsung masuk.
- **Pet kucing.** Seekor kucing hitam kecil ikut berpindah ke section yang sedang dibaca dan melakukan kegiatan berbeda di tiap section: tidur, duduk, bermain, berjalan, memotret, mengetik, dan melambai. Kalau kucingnya ditekan (klik, Enter, atau Spasi), ia mengeong atau mendengkur.
- **Animasi scroll.** Scroll halus, galeri horizontal, dan kartu proyek yang menumpuk. Gayanya terinspirasi dari landonorris.com.
- **Responsif.** Tata letak menyesuaikan HP, tablet, dan desktop, termasuk menu khusus untuk HP.
- **Aksesibel.** Semua bisa dipakai dengan keyboard. Animasi dimatikan bila pengguna memilih *reduce motion* di perangkatnya, dan halaman tetap berfungsi walau library animasi gagal dimuat.

## Teknologi

- HTML, CSS, dan JavaScript murni
- [GSAP 3.12.5](https://gsap.com/) + ScrollTrigger untuk animasi
- [Lenis 1.1.13](https://lenis.darkroom.engineering/) untuk scroll halus
- Font Google: Bricolage Grotesque, Figtree, Mrs Saint Delafield
- Ikon: [Flaticon Uicons](https://www.flaticon.com/uicons)
- Tes otomatis: Python + [Playwright](https://playwright.dev/python/)

Semua library dimuat lewat CDN (jsDelivr), jadi tidak perlu menginstal apa pun untuk membuka situs.

## Struktur folder

```
index.html     seluruh halaman
style.css      semua gaya, dikelompokkan per section
script.js      semua interaksi: menu, animasi, blackjack, kucing, suara
images/        foto asli + foto profil + gambar proyek
images/web/    versi foto yang sudah diperkecil (inilah yang dipakai halaman)
sound/         suara kucing (cat-sound-1..9.mp3) dan suara kartu (card.mp3)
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
python tests/test_blackjack.py   # logika & alur minigame pembuka
python tests/test_cat.py         # pet kucing & suaranya
```

Setiap tes mencetak `SEMUA LULUS` bila tidak ada yang gagal.

## Kredit

- Suara kucing: diambil dari Pixabay, lalu dipotong dan disamakan kerasnya.
- Kucing, ikon web, dan suara kartu: dibuat sendiri untuk situs ini.
- Foto: milik pribadi Riast Dwi Sanditya.
