# CLAUDE.md — catatan kerja untuk sesi berikutnya

Situs biodata & portofolio statis milik Riast Dwi Sanditya (Yast). Tugas profil individu Celerates.
Bahasa komunikasi dengan pemilik: **Bahasa Indonesia**. Semua teks di halaman ditulis pemilik — jangan diubah tanpa izin.

## Struktur

```
index.html     satu halaman, semua section (beranda, tentang, keahlian, perjalanan, foto, proyek, kontak)
style.css      semua gaya; dikelompokkan per section dengan header komentar
script.js      semua interaksi; GSAP/Lenis opsional (halaman tetap jalan jika CDN gagal)
images/        foto asli (besar, 3–11 MB) + proyek-*.png + profil.jpeg
images/web/    salinan foto 1800px (~100–300 KB) — INI yang dipakai index.html
sound/         suara kucing cat-sound-N.mp3 (diputar saat kucing ditekan) + card.mp3 (SFX kartu blackjack, dibuat dengan ffmpeg dari noise)
favicon.svg    ikon web kepala kucing (+ favicon-32.png & apple-touch-icon.png, dirender dari SVG ini; ubah SVG → render ulang PNG)
PRODUCT.md     konteks produk (dipakai skill impeccable)
info.md        penjelasan fitur untuk pemilik (materi belajar)
tests/test_nav.py        tes Playwright menu mobile & desktop: `python tests/test_nav.py`
tests/test_blackjack.py  tes minigame pembuka (logika + alur main + Lewati)
.impeccable/   konfigurasi & brief desain skill impeccable (surfaces/index-html.md = kontrak arah desain)
```

Tidak ada build step. Buka `index.html` langsung di browser, atau Live Server.

## Keputusan desain (Des 2026)

- Gaya meniru **landonorris.com**: nama raksasa di hero, section "slab" full-width dengan sudut atas membulat yang menumpuk, scroll halus, galeri horizontal, kartu proyek menumpuk, tanda tangan raksasa di footer.
- **Palet tetap milik pemilik** (diminta eksplisit): cream `#FFF3DA`, lilac `#DFCCFB/#D0BFFF/#BEADFA`, aksen `#5B3F9E`, ink `#2B2140`, latar gelap `#1B1428`. Lilac `#BEADFA` memegang peran "neon".
- Font: Bricolage Grotesque (judul), Figtree (isi), Mrs Saint Delafield (tanda tangan "Yast"). Dari Google Fonts.
- Ikon: Flaticon Uicons (CDN). Jangan pakai emoji/unicode sebagai ikon.
- Library (izin pemilik): GSAP 3.12.5 + ScrollTrigger, Lenis 1.1.13, semua via jsDelivr.

## Aturan teknis yang harus dijaga

- `prefers-reduced-motion`: tanpa Lenis, tanpa animasi GSAP, tanpa efek mengetik. Animasi GSAP selalu `gsap.from()` supaya konten tetap terlihat jika JS/CDN gagal.
- Galeri horizontal & kartu menumpuk hanya di layar ≥900px (kartu juga butuh tinggi ≥700px). Syarat di CSS dan `gsap.matchMedia` di script.js harus sama.
- Foto baru: kecilkan dulu ke `images/web/` (`ffmpeg -i asli.jpg -vf "scale='min(1800,iw)':-2" -q:v 4 images/web/nama.jpg`), isi `width`/`height` di `<img>`.
- Nama file case-sensitive di hosting (Netlify/Linux): `foto-3.JPG` asli huruf besar; versi web `foto-3.jpg`.
- Menu mobile: link `#...` harus menutup menu SEBELUM `lenis.scrollTo` (Lenis di-stop saat menu terbuka). Header hanya bersembunyi saat scroll di desktop (≥900px).
- Hero <900px: nama + foto satu baris grid, font nama `12.5cqw` (<600) / `13.5cqw` (600–899) agar "SANDITYA" (~4.5em) muat di kolom. Ubah lebar kolom foto → sesuaikan cqw. Jangan pakai `gap` shorthand yang menimpa `column-gap`.
- Hero hanya `min-height: 100svh` di desktop (≥900px). Di HP/tablet tinggi mengikuti isi — kalau dipaksa 1 layar, muncul ruang kosong di atas.
- Opening blackjack (`#opening`, bagian OPENING di akhir script.js): halaman di belakang `inert` + scroll terkunci selama main. Intro hero GSAP `paused` dan baru diputar lewat `playIntro()` saat minigame ditutup. Tombol "Lewati" wajib ada. Jeda baca hasil 1.8s TIDAK ikut dinolkan saat reduced-motion. Animasi judul memakai selector `main h2` (supaya judul minigame tidak ikut tersembunyi).
- Pet kucing (`#cat`, SVG di dalam `.hero-portrait`; logika "PET KUCING" di akhir script.js, daftar `catPerches`): pindah ke section yang tepi atasnya melewati 60% layar, lompat pakai Web Animations (bukan GSAP). Scroll NAIK: kucing menunggu di tempatnya sampai tempat tujuan (`catAnchors`) terlihat ≥10% dari atas layar, lalu lompat naik dari posisi terakhirnya (dijepit ke tepi layar kalau sudah di luar layar). Selama melayang kucing dipindah ke `<body>` (`.is-flying`, z-index 70) karena `.hero` & `.site-footer` ber-`overflow: hidden` dan memotong lompatan; setelah mendarat dikembalikan ke section. Kelas SVG wajib berawalan `cat-` tanpa selector induk, karena salinan `<use href="#cat-head">` tidak kena selector `.cat .x` (kepala jadi hitam). Urutan kegiatan (diminta pemilik: tidur di awal & akhir, yang di tengah tidak boleh berulang): beranda sleep, tentang sit, keahlian play, perjalanan walk, foto photo, proyek code, kontak wave, footer sleep. photo/code/wave = pose duduk + `.prop-*`. Kegiatan `walk` hanya untuk `side: "right"`. Gaya (diminta pemilik, referensi EPS Vecteezy di root): kucing hitam chibi digambar sendiri (bukan path Vecteezy), siluet `--ink-deep`, mata cream besar, garis tepi lilac dari `filter: drop-shadow` ×4 pada svg. Semua yang menonjol keluar siluet ikut ditebalkan filter itu, jadi kumis sengaja di dalam pipi. Kucing bisa ditekan (klik/Enter/Spasi) → salah satu dari 9 suara `sound/cat-sound-1..9.mp3` (1–6 meong, 7–9 potongan dengkur), urutan acak tapi semua keluar sebelum berulang. File sudah dipotong (buang hening), mono 96k, disamakan kerasnya (meong ≈ −18 dB, dengkur ≈ −21.5 dB, puncak ≤ −1 dBFS); asli dari pemilik (Pixabay) sudah dihapus. Tambah/ganti suara → samakan kerasnya & ubah `CAT_SOUND_COUNT`. Hanya `.pose` yang menangkap klik, `.cat` sendiri `pointer-events: none`. Tes: `python tests/test_cat.py`.
- Audio (`new Audio`) dibuat di event `load`, JANGAN lebih awal: elemen media menahan event load (tes Playwright timeout). `load` tetap terjadi selagi minigame terbuka, jadi semua suara sudah terunduh sebelum pengunjung sampai ke kucing. Kartu berbunyi di `renderHand` tiap kartu baru/dibuka; bagi kartu awal (tanpa klik) diblokir autoplay → diam.
- Setelah mengubah header/menu/script.js: jalankan `python tests/test_nav.py`, `python tests/test_blackjack.py`, dan `python tests/test_cat.py`.
- Lightbox `<img>` sengaja tanpa `src` (diisi JS) — detector impeccable sudah di-ignore untuk itu.

## Belum dikerjakan / ide berikutnya

- Alt text foto masih "Deskripsi foto N" — minta pemilik menulis deskripsi asli.
- Caption foto 6 masih "?????" (dari pemilik, biarkan kecuali diminta).
- Marquee (pita teks berjalan) sengaja DIHAPUS atas permintaan pemilik — jangan ditambahkan lagi.
- DESIGN.md belum dibuat (bisa lewat `/impeccable document`).
