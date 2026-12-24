# info.md — Cara kerja fitur di situs ini

Catatan belajar: apa saja fitur di situs, di file mana, dan bagaimana cara kerjanya.
Nomor baris bisa bergeser; cari nama class/komentarnya dengan Ctrl+F.

---

## 0. Opening: salam dari kucing

Saat halaman dibuka, lapisan layar penuh `#opening` menutupi situs. Kodenya ada di bagian **OPENING** paling bawah `script.js`.

- **Kucingnya sama** dengan kucing yang nanti menemani scroll. `greet()` hanya memindahkan elemen `#cat` ke dalam `#opening`, lalu CSS `.opening > .cat` membesarkannya.
- **Alur `greet()`:** mengintip dari tepi kiri → `leap()` ke tengah layar → `land("wave")` (melambai) → class `.is-greeting` memunculkan balon salam selama 3 detik → `closeOpening()`.
- **Alur `closeOpening()`:** kucing melompat ke bawah layar. Di puncak lompatannya, class `.closing` membuat lapisan ikut turun (`clip-path: inset(100% 0 0 0)`) dan `playIntro()` memutar animasi nama & foto. Setelah foto diam, `pickPerch()` membuat kucing melompat dari bawah ke atas foto dan tidur.
- `leap()` (lompat) dan `land()` (mendarat) dipakai bersama oleh pembuka dan perpindahan antar section.
- **Mengganti salam:** ubah teks `#opening-title` di `index.html`. Lama tampilnya ada di `pause(3000)`.
- **Aksesibilitas:**
  - Selama pembuka, header/isi/footer diberi `inert`, sehingga tidak bisa diklik atau di-Tab, dan scroll dikunci.
  - Fokus dipindah ke lapisan pembuka, jadi pembaca layar membacakan salamnya.
  - Tombol **Lewati** bisa ditekan kapan saja. Dengan "kurangi animasi", kucing langsung melambai di tengah tanpa lompatan.
- `history.scrollRestoration = "manual"` membuat halaman selalu mulai dari atas saat di-refresh.

## 1. Tiga library yang dipakai

| Library | Untuk apa | Dimuat di (file di `vendor/`) |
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

Kalau library gagal dimuat, atau pengguna menyalakan "kurangi animasi" di sistem operasinya, semua animasi dilewati dan halaman tampil normal. Karena itu kondisi *normal* selalu ada di CSS, dan keadaan awal yang tersembunyi hanya dipasang oleh JS.

## 2. Scroll halus (Lenis) + sambungannya ke GSAP

```js
lenis = new Lenis({ lerp: 0.1 });
lenis.on("scroll", ScrollTrigger.update);          // ScrollTrigger tahu posisi scroll terbaru
gsap.ticker.add((time) => lenis.raf(time * 1000)); // Lenis digerakkan "jam" GSAP
```

`lerp` = seberapa cepat scroll mengejar target (0.1 = halus; coba 0.05 untuk lebih licin).
Semua link `#...` dicegat lalu diarahkan ke `lenis.scrollTo()` supaya pindah section juga halus.

### Loading antar section yang jauh

Kalau tujuan tautan lebih jauh dari 2 tinggi layar, `travel()` menutup layar dengan dua panel (`.gate-panel`) dari kiri dan kanan. Halaman bergeser di belakangnya lewat `lenis.scrollTo(..., { lock: true })`, bar mengikuti posisi scroll sungguhan (`--p`), dan panel terbuka saat `onComplete`. Ubah angka `* 2` di pengatur klik tautan untuk mengganti batas jaraknya, atau `duration: 1.7` untuk lamanya.

## 3. Header pil + menu layar penuh

- Desktop: menu berbentuk pil (`.nav`) dengan latar blur. Link section yang sedang dilihat diberi class `active` oleh **IntersectionObserver** (`spy` di script.js), yang mengamati garis tengah layar.
- Mobile: tombol "Menu" membuka `.nav` sebagai layar penuh. Animasinya memakai `clip-path: circle(...)`: lingkaran membesar dari posisi tombol. Lihat `@media (max-width: 899px)` di style.css.
- Header bersembunyi saat scroll turun dan muncul saat scroll naik (`header.classList.toggle("hide", y > lastY ...)`).
- Header hanya bersembunyi di desktop. Di HP tombol Menu selalu terlihat.
- Tombol Esc menutup menu.
- **Urutan penting:** saat menu terbuka, scroll halaman dikunci (`lenis.stop()`). Jadi saat link menu diklik, menu ditutup **dulu**, baru `lenis.scrollTo()`. Kalau terbalik, perintah scroll diabaikan (ini bug yang pernah terjadi).
- Tes otomatis: `python tests/test_nav.py` membuka situs di Chromium ukuran HP & desktop, menekan setiap link menu, dan memeriksa halaman sampai di section yang benar.

## 4. Hero: nama raksasa

- Nama dipecah per baris: `<span class="line"><span>Riast</span></span>`. Span luar punya `overflow: hidden`, dan JS memecah nama per huruf. Tiap huruf digeser ke bawah (`yPercent: 115`) sehingga tersembunyi, lalu "naik" bergantian dari balik garis. Setelah itu nama glitch sebentar (fungsi `glitch()`).
- Ukuran huruf: `clamp(3.6rem, min(15.5vw, 17vh), 15rem)` mengikuti lebar **dan** tinggi layar, supaya tombol "Lihat Proyek" tetap terlihat di layar pertama.
- **HP & tablet (<900px):** nama dan foto berada di satu baris grid dua kolom (`grid-template-columns: 1fr 38%`). Foto membentang setinggi "Halo saya" + nama (`grid-row: 1 / 3`) dan `align-self: end` membuat bawah foto sejajar bawah nama. Ukuran nama memakai `cqw` (persen lebar hero, `container-type: inline-size`) supaya "SANDITYA" selalu muat di kolomnya.
- **Desktop:** foto `position: absolute` di kanan atas dan nama menyeberang di depannya.
- Foto profil naik dari bawah bersama kucing yang tidur di atasnya.
- **Efek foto-kode:** di atas foto ada `<canvas>`. Kursor meninggalkan "panas" di kisi angka kecil; panas menyebar ke tetangganya lalu mendingin. Bagian yang cukup panas membuka `images/web/profil-kode.webp`, yaitu foto yang sama tetapi tersusun dari huruf kode. Karena panas yang berdekatan menyatu, bentuknya seperti cairan. Fungsinya (`liquid()`) dipakai juga di foto galeri yang diperbesar; di sana versi hurufnya digambar langsung oleh `codeArt()` dari foto yang dibuka, jadi foto baru tidak perlu disiapkan.
- **Ikon terbang:** tiap `.hero-icon` diberi jalur melengkung oleh fungsi `fly()` dan dijalankan Web Animations. Di atasnya ada lapisan hitam 40% supaya ikon tidak mengganggu teks.
- **Saat di-scroll:** baris nama bergeser berlawanan arah dan foto bergerak lebih lambat (`scrub`).
- Efek mengetik tidak berubah dari versi lama (fungsi `tick()`).

## 5. Section "slab"

Setiap section punya `margin-top` negatif + `border-radius` di sudut atas, sehingga tampak seperti lembaran yang menumpuk section sebelumnya. Warna: `.slab-ink` (gelap), `.slab-cream`, `.slab-lilac`.

Fungsi `placeSlab()` menggeser section masuk dari samping dengan sudut siku. Setelah tiba, variabel CSS `--corner` naik dari 0 ke 1 sehingga sudutnya perlahan membulat.

Judul section dibuka oleh `barReveal()`: tiap baris ditutup balok warna yang pecah-pecah, balok pergi, lalu `glitch()` menggeser beberapa irisan salinan teks sampai kembali tenang.

## 6. Pernyataan "Tentang" yang menyala per kata

JS membungkus tiap kata dengan `<span class="word">`, lalu:

```js
gsap.from(words, { opacity: 0.15, stagger: 0.1, scrollTrigger: { scrub: true, ... } });
```

`stagger` = jeda antar kata. Dengan `scrub`, kata-kata menyala mengikuti scroll, dan meredup lagi saat scroll naik.

## 7. Keahlian: studio bergambar

- Gambar studionya SVG langsung di `index.html` (`#studio`), berisi empat `.station`. Urutannya sama dengan urutan `.skill-row`.
- `script.js` memberi kelas `.on` ke pos yang sedang dibaca: mengikuti scroll, atau mouse jika sebuah keahlian ditunjuk.
- "Kamera" hanyalah `transform` pada SVG. `--cx` = titik tengah pos (angka di `STUDIO`), `--zoom` = seberapa dekat. `clamp()` menahan gambar supaya tidak lepas dari bingkai.
- Gerakan kecil (balok halaman, lampu server, kode, kilat kamera) murni CSS dan hanya berjalan di pos yang menyala.
- Di HP studio menempel di atas selama daftar keahlian dibaca.

## 8. Timeline yang tergambar

Garis vertikal `.timeline::before` memakai `transform: scaleY(var(--line))`. GSAP menganimasikan variabel CSS `--line` dari 0 ke 1 mengikuti scroll, sehingga garis terlihat "digambar".

## 9. Galeri horizontal (desktop)

Di layar ≥900px:
1. JS menambah class `.h-scroll` → CSS mengubah galeri jadi satu baris panjang (`display: flex`).
2. ScrollTrigger **mem-pin** (menahan) section di layar, lalu menggeser galeri ke kiri sejauh `gallery.scrollWidth - window.innerWidth` selama scroll.
3. `gsap.matchMedia()` membersihkan semua ini otomatis saat layar dikecilkan. Di mobile galeri kembali jadi kolom biasa.

Klik foto → **lightbox** (sama seperti versi lama, sekarang juga menghentikan Lenis supaya halaman di belakang tidak ikut ter-scroll).

## 10. Kartu proyek yang menumpuk

- Tangkapan layar tampil di dalam laptop (`.laptop`). Layarnya membuka saat kartu datang: `--lid` 0 (tertutup) sampai 1 (terbuka) menjadi `rotateX`.
- Di sampingnya ada HP (`.phone`) berisi tampilan responsif. Gambar baru: screenshot 1366×768 → `images/web/proyek-N.webp`, dan 390×844 → `images/web/proyek-N-hp.webp`.
Murni CSS: `.card { position: sticky; top: calc(5.5rem + var(--i) * 1.25rem); }`. Setiap kartu menempel sedikit lebih rendah dari kartu sebelumnya, jadi terlihat bertumpuk. GSAP menambahkan efek: kartu baru masuk sedikit miring seperti dibagikan dari dek kartu, sementara kartu lama mengecil dan sedikit gelap.
Hanya aktif di layar ≥900px dengan tinggi ≥700px. Di layar kecil kartu lebih tinggi dari layar, jadi kalau menempel isinya akan tertutup.

## 11. Kontak & footer

- Email selebar layar memakai satuan `cqw` (persen lebar kotaknya). Jika alamatnya diganti, sesuaikan `font-size` di `.contact-email a` dan alamat di tombol salin (`script.js`).
- Link kontak berupa baris besar. Saat hover, panah berputar 45° dan teks bergeser masuk.
- Footer: tanda tangan "Yast" raksasa (font Mrs Saint Delafield) yang ditulis seperti goresan pena saat footer terlihat (`writeSign()`).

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

## Jendela kereta di Perjalanan

Jendela `#trip` berisi langit (gradasi CSS) dan tiga gambar SVG yang lebih lebar dari jendelanya. Saat `--trip` berjalan dari 0 ke 1, tiap lapisan bergeser sampai ujungnya. Lapisan yang lebih lebar menempuh jarak lebih jauh, jadi terlihat lebih cepat dan lebih dekat (parallax). `script.js` mengisi `--trip` sesuai cerita yang ada di tengah layar, dan `t * t * (3 - 2 * t)` membuatnya melambat di tiap cerita seperti kereta berhenti di stasiun.

Ubah gambar: edit `tools/panorama.py`, lalu jalankan `python tools/panorama.py`. Kalau letak pemandangan berubah, sesuaikan `SCENES` di `script.js`.

## Menambah ikon

Font ikon hanya berisi ikon yang dipakai, supaya ukurannya 2 KB dan bukan 350 KB. Untuk menambah ikon, unduh paket `@flaticon/flaticon-uicons`, cari kode ikonnya di CSS paket itu (misalnya `\f301`), lalu buat ulang fontnya dengan **semua** kode yang dipakai:

```bash
pip install fonttools brotli
pyftsubset uicons-solid-rounded.woff2 --unicodes=f19f,f1a0,f1b5,f301,f345,f394,f482,f4ec,f51b,f5d1,f704,f760,f85e,KODEBARU --flavor=woff2 --output-file=fonts/uicons-solid.woff2
```

Terakhir, tambahkan aturan `.fi-sr-nama::before { content: "\kode"; }` di bagian atas `style.css`.
