# info.md — Cara kerja fitur di situs ini

Catatan belajar: apa saja fitur di situs, di file mana, dan bagaimana cara kerjanya.
Nomor baris bisa bergeser; cari nama class/komentarnya dengan Ctrl+F.

---

## 0. Opening: minigame blackjack

Saat halaman dibuka, lapisan layar penuh `#opening` menutupi situs. Kodenya ada di bagian **OPENING** paling bawah `script.js`.

- **Aturan:** dapatkan nilai sedekat mungkin ke 21. A = 1 atau 11, J/Q/K = 10. Bandar mengambil kartu sampai nilainya ≥ 17.
- **Fungsi inti:**
  - `newDeck()` membuat 52 kartu dan mengocoknya (algoritma *Fisher-Yates*: tukar tiap kartu dengan kartu acak di depannya).
  - `handValue(hand)` menghitung semua As sebagai 11, lalu mengurangi 10 per As selama total masih lewat 21.
  - `decide(pemain, bandar)` mengembalikan `"menang"`, `"kalah"`, atau `"seri"`.
- **Alur:** `startGame()` membagi 2 kartu, satu kartu bandar tertutup. "Ambil kartu" menambah kartu (lewat 21 = kalah, tepat 21 = otomatis berhenti). "Cukup" menjalankan `dealerTurn()`: kartu bandar dibuka, lalu bandar mengambil kartu dengan jeda supaya terasa seperti dibagikan. `finish()` menampilkan hasil, menunggu 1,8 detik, lalu `closeOpening()`.
- **Menuju biodata:** `closeOpening()` memberi class `.closing`, sehingga CSS `clip-path: inset(0 0 100% 0)` membuat lapisan tergulung ke atas. Setelah itu `playIntro()` memutar animasi nama & foto. Timeline intro dibuat dengan `paused: true`, jadi animasinya menunggu permainan selesai.
- **Kartu** adalah `<div class="pcard">` biasa: angka di pojok, simbol di tengah. Animasi `deal` (jatuh dari atas) dan `flip` (berputar saat kartu bandar dibuka) dibuat dengan `@keyframes`.
- **Aksesibilitas:**
  - Selama permainan, header/isi/footer diberi `inert`, sehingga tidak bisa diklik atau di-Tab, dan scroll dikunci.
  - Hasil diumumkan ke pembaca layar lewat `aria-live`.
  - Tombol **Lewati** langsung membuka biodata.
- `history.scrollRestoration = "manual"` membuat halaman selalu mulai dari atas saat di-refresh.

## 1. Tiga library yang dipakai

| Library | Untuk apa | Dimuat di |
|---|---|---|
| **GSAP** | Mesin animasi. `gsap.from(el, {...})` = "animasikan *dari* nilai ini ke kondisi normal". | akhir `index.html` |
| **ScrollTrigger** (plugin GSAP) | Mengikat animasi ke posisi scroll. `scrub: true` = animasi maju/mundur mengikuti scrollbar. | akhir `index.html` |
| **Lenis** | Scroll halus ("licin") seperti di landonorris.com. | akhir `index.html` |

Atribut `defer` membuat script jalan setelah HTML selesai dibaca, dan urutannya tetap.

**Pengaman:** di awal `script.js` ada

```js
const hasGsap = typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined";
const motionOn = hasGsap && !reduceMotion;
```

Kalau internet gagal memuat library, atau pengguna menyalakan "kurangi animasi" di sistem operasinya, semua animasi dilewati dan halaman tampil normal. Karena itu animasi selalu memakai `gsap.from()`: kondisi *normal* ada di CSS, dan GSAP hanya "memutar" dari kondisi awal.

## 2. Scroll halus (Lenis) + sambungannya ke GSAP

```js
lenis = new Lenis({ lerp: 0.1 });
lenis.on("scroll", ScrollTrigger.update);          // ScrollTrigger tahu posisi scroll terbaru
gsap.ticker.add((time) => lenis.raf(time * 1000)); // Lenis digerakkan "jam" GSAP
```

`lerp` = seberapa cepat scroll mengejar target (0.1 = halus; coba 0.05 untuk lebih licin).
Semua link `#...` dicegat lalu diarahkan ke `lenis.scrollTo()` supaya pindah section juga halus.

## 3. Header pil + menu layar penuh

- Desktop: menu berbentuk pil (`.nav`) dengan latar blur. Link section yang sedang dilihat diberi class `active` oleh **IntersectionObserver** (`spy` di script.js), yang mengamati garis tengah layar.
- Mobile: tombol "Menu" membuka `.nav` sebagai layar penuh. Animasinya memakai `clip-path: circle(...)`: lingkaran membesar dari posisi tombol. Lihat `@media (max-width: 899px)` di style.css.
- Header bersembunyi saat scroll turun dan muncul saat scroll naik (`header.classList.toggle("hide", y > lastY ...)`).
- Header hanya bersembunyi di desktop. Di HP tombol Menu selalu terlihat.
- Tombol Esc menutup menu.
- **Urutan penting:** saat menu terbuka, scroll halaman dikunci (`lenis.stop()`). Jadi saat link menu diklik, menu ditutup **dulu**, baru `lenis.scrollTo()`. Kalau terbalik, perintah scroll diabaikan (ini bug yang pernah terjadi).
- Tes otomatis: `python tests/test_nav.py` membuka situs di Chromium ukuran HP & desktop, menekan setiap link menu, dan memeriksa halaman sampai di section yang benar.

## 4. Hero: nama raksasa

- Nama dipecah per baris: `<span class="line"><span>Riast</span></span>`. Span luar punya `overflow: hidden`, sehingga saat span dalam digeser ke bawah 110% (`yPercent: 110`) hurufnya tersembunyi, lalu "naik" keluar dari balik garis. Ini efek khas situs Lando.
- Ukuran huruf: `clamp(3.6rem, min(15.5vw, 17vh), 15rem)` mengikuti lebar **dan** tinggi layar, supaya tombol "Lihat Proyek" tetap terlihat di layar pertama.
- **HP & tablet (<900px):** nama dan foto berada di satu baris grid dua kolom (`grid-template-columns: 1fr 38%`). Foto membentang setinggi "Halo saya" + nama (`grid-row: 1 / 3`) dan `align-self: end` membuat bawah foto sejajar bawah nama. Ukuran nama memakai `cqw` (persen lebar hero, `container-type: inline-size`) supaya "SANDITYA" selalu muat di kolomnya.
- **Desktop:** foto `position: absolute` di kanan atas dan nama menyeberang di depannya.
- Foto profil muncul dengan `clip-path: inset(100% ...)` → `inset(0)` (seperti tirai dibuka dari bawah).
- **Parallax:** saat di-scroll, nama naik lebih cepat dan foto bergerak lebih lambat (`yPercent` + `scrub`).
- Efek mengetik tidak berubah dari versi lama (fungsi `tick()`).

## 5. Section "slab"

Setiap section punya `margin-top` negatif + `border-radius` di sudut atas, sehingga tampak seperti lembaran yang menumpuk section sebelumnya. Warna: `.slab-ink` (gelap), `.slab-cream`, `.slab-lilac`.

## 6. Pernyataan "Tentang" yang menyala per kata

JS membungkus tiap kata dengan `<span class="word">`, lalu:

```js
gsap.from(words, { opacity: 0.15, stagger: 0.1, scrollTrigger: { scrub: true, ... } });
```

`stagger` = jeda antar kata. Dengan `scrub`, kata-kata menyala mengikuti scroll, dan meredup lagi saat scroll naik.

## 7. Keahlian: baris dengan hover "naik"

Setiap `.skill-row` punya `::before` berwarna lilac dengan `clip-path: inset(100% 0 0 0)` (tersembunyi). Saat hover jadi `inset(0)`, sehingga warna terlihat naik dari bawah. Warna teks ikut berubah lewat `transition`.

## 8. Timeline yang tergambar

Garis vertikal `.timeline::before` memakai `transform: scaleY(var(--line))`. GSAP menganimasikan variabel CSS `--line` dari 0 ke 1 mengikuti scroll, sehingga garis terlihat "digambar".

## 9. Galeri horizontal (desktop)

Di layar ≥900px:
1. JS menambah class `.h-scroll` → CSS mengubah galeri jadi satu baris panjang (`display: flex`).
2. ScrollTrigger **mem-pin** (menahan) section di layar, lalu menggeser galeri ke kiri sejauh `gallery.scrollWidth - window.innerWidth` selama scroll.
3. `gsap.matchMedia()` membersihkan semua ini otomatis saat layar dikecilkan. Di mobile galeri kembali jadi kolom biasa.

Klik foto → **lightbox** (sama seperti versi lama, sekarang juga menghentikan Lenis supaya halaman di belakang tidak ikut ter-scroll).

## 10. Kartu proyek yang menumpuk

Murni CSS: `.card { position: sticky; top: calc(5.5rem + var(--i) * 1.25rem); }`. Setiap kartu menempel sedikit lebih rendah dari kartu sebelumnya, jadi terlihat bertumpuk. GSAP menambahkan efek: kartu lama mengecil (`scale: 0.92`) dan sedikit gelap saat kartu berikutnya datang.
Hanya aktif di layar ≥900px dengan tinggi ≥700px. Di layar kecil kartu lebih tinggi dari layar, jadi kalau menempel isinya akan tertutup.

## 11. Kontak & footer

- Link kontak berupa baris besar. Saat hover, panah berputar 45° dan teks bergeser masuk.
- Footer: tanda tangan "Yast" raksasa (font Mrs Saint Delafield) yang naik saat footer terlihat.

## 12. Hal kecil yang membuat situs terasa "jadi"

- `::selection`: warna blok teks yang diseleksi memakai lilac.
- `scrollbar-color`: scrollbar ikut palet.
- `:focus-visible`: garis fokus keyboard yang jelas.
- `--ease-out: cubic-bezier(0.16, 1, 0.3, 1)`: kurva "cepat lalu melambat halus" yang dipakai di semua transisi CSS (`expo.out` di GSAP).
- Foto memakai salinan kecil di `images/web/` (total ~1 MB, sebelumnya ~40 MB), dengan `width`/`height` agar layout tidak melompat saat gambar dimuat.

## Eksperimen yang bisa dicoba

- Ubah `lerp: 0.1` di Lenis → rasakan bedanya.
- Hapus `scrub: true` di pernyataan Tentang → animasi jadi sekali jalan, tidak mengikuti scroll.
- Ubah `17` di `handValue(dealer) < 17` → bandar jadi lebih berani atau lebih hati-hati.
- Ganti `scale: 0.92` di kartu proyek → seberapa kecil kartu lama menyusut.
