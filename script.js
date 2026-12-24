// =========================================================
// PENGATURAN DASAR
// =========================================================

// true jika pengguna meminta animasi dikurangi (pengaturan sistem)
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// library di folder vendor/ (GSAP, ScrollTrigger, Lenis). Kalau gagal dimuat,
// halaman tetap jalan: semua konten tampil tanpa animasi scroll.
const hasGsap = typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined";
const motionOn = hasGsap && !reduceMotion;

// animasi pembukaan hero; diisi di bagian GSAP, dijalankan setelah salam pembuka selesai
let playIntro = () => {};

// pecah teks jadi <span class="ch"> per huruf; --i = urutan huruf (dipakai jeda di CSS)
function splitChars(el) {
  const spans = [...el.textContent].map((c, i) => {
    const span = document.createElement("span");
    span.className = "ch";
    span.style.setProperty("--i", i);
    span.textContent = c;
    return span;
  });
  el.replaceChildren(...spans);
  return spans;
}

// tahun otomatis di footer
document.getElementById("tahun").textContent = new Date().getFullYear();

// =========================================================
// SCROLL HALUS (Lenis) + sambungan ke GSAP
// =========================================================
let lenis = null;

if (motionOn) {
  gsap.registerPlugin(ScrollTrigger);

  if (typeof Lenis !== "undefined") {
    lenis = new Lenis({ lerp: 0.1 }); // makin kecil = makin "licin"
    lenis.on("scroll", ScrollTrigger.update);           // ScrollTrigger ikut posisi Lenis
    gsap.ticker.add((time) => lenis.raf(time * 1000));  // Lenis digerakkan jam GSAP
    gsap.ticker.lagSmoothing(0);
  }
}

// semua link "#..." (menu, tombol, logo) memakai scroll halus
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (e) => {
    const target = document.querySelector(link.getAttribute("href"));
    if (!target) return;
    e.preventDefault();
    // menu mobile harus ditutup DULU: selama menu terbuka Lenis dihentikan,
    // jadi perintah scroll akan diabaikan
    if (menu.classList.contains("open")) setMenu(false);
    if (lenis && Math.abs(pageTop(target) - window.scrollY) > window.innerHeight * 2) {
      travel(target);
    } else if (lenis) {
      lenis.scrollTo(target, { duration: 1.4 });
    } else {
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    }
  });
});

// tujuan jauh: dua panel menutup layar dari kiri & kanan seperti loading video game,
// halaman bergeser di belakangnya, lalu panel terbuka di section tujuan (gaya: .gate di CSS)
const gate = document.getElementById("gate");
function travel(target) {
  if (gate.classList.contains("closed")) return;
  const from = window.scrollY;
  const distance = pageTop(target) - from;
  const showProgress = () => {
    const done = Math.min(1, Math.abs((window.scrollY - from) / distance));
    gate.style.setProperty("--p", done);
    gate.querySelector(".gate-percent").textContent = Math.round(done * 100) + "%";
  };
  gate.querySelector(".gate-name").textContent = target.id;
  showProgress();
  gate.classList.add("closed");
  const stopProgress = lenis.on("scroll", showProgress);
  const open = () => {
    clearTimeout(fallback);
    stopProgress();
    gate.classList.remove("closed");
  };
  const fallback = setTimeout(open, 4000); // layar tidak boleh tertutup terus kalau scroll-nya terputus
  lenis.scrollTo(target, {
    duration: 1.7,
    easing: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2), // pelan dulu: panel sempat menutup
    lock: true, // roda mouse tidak memutus perjalanan
    onComplete: open,
  });
}

// kunci / buka scroll halaman (dipakai menu mobile & lightbox)
function lockScroll(lock) {
  document.body.style.overflow = lock ? "hidden" : "";
  if (lenis) lock ? lenis.stop() : lenis.start();
}

// =========================================================
// MENU MOBILE (layar penuh)
// =========================================================
const toggle = document.querySelector(".nav-toggle");
const menu = document.getElementById("menu");

function setMenu(open) {
  menu.classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", open);
  toggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
  lockScroll(open);
}

toggle.addEventListener("click", () => setMenu(!menu.classList.contains("open")));

// huruf menu bergulir saat hover (CSS .roll). Pembaca layar membaca aria-label, bukan huruf satu-satu
if (!reduceMotion) {
  menu.querySelectorAll("a").forEach((link, n) => {
    link.setAttribute("aria-label", link.textContent);
    link.style.setProperty("--n", n); // urutan masuk di menu mobile
    const roll = document.createElement("span");
    roll.className = "roll";
    roll.setAttribute("aria-hidden", "true");
    roll.textContent = link.textContent;
    splitChars(roll);
    link.replaceChildren(roll);
  });
}

// =========================================================
// GAMBAR: jika file belum ada, tampilkan kotak berwarna + label
// =========================================================
document.querySelectorAll(".photo img, .avatar img, .card-thumb img").forEach((img) => {
  const markMissing = () => img.parentElement.classList.add("missing");
  img.addEventListener("error", markMissing);
  if (img.complete && img.naturalWidth === 0) markMissing();
});

// =========================================================
// HERO: efek mengetik
// =========================================================
const hero = document.querySelector(".hero");
const typingEl = document.getElementById("typing-text");
const words = [
  "Suka Indomie Ayam Geprek",
  "Hobi Cekrak Cekrek",
  "Buat Aplikasi Web",
  "Mengajar Praktikum",
  "Suka Mie Sedap Singaporean Laksa",
];

if (typingEl && !reduceMotion) {
  let wordIndex = 0;  // kata ke berapa
  let charCount = 0;  // sudah berapa huruf yang tampil
  let deleting = false;

  function tick() {
    if (hero.classList.contains("is-off")) return void setTimeout(tick, 500); // beranda tidak terlihat: tunggu
    const word = words[wordIndex];
    typingEl.textContent = word.slice(0, charCount);

    if (!deleting && charCount < word.length) {
      charCount++;                       // menambah huruf
      setTimeout(tick, 90);
    } else if (!deleting) {
      deleting = true;                   // kata selesai, tunggu sebentar
      setTimeout(tick, 1400);
    } else if (charCount > 0) {
      charCount--;                       // menghapus huruf
      setTimeout(tick, 45);
    } else {
      deleting = false;                  // pindah ke kata berikutnya
      wordIndex = (wordIndex + 1) % words.length;
      setTimeout(tick, 300);
    }
  }

  tick();
}

// =========================================================
// EFEK CAIR: foto <-> versi hurufnya. Dipakai foto beranda & foto galeri yang diperbesar.
// Kursor / jari meninggalkan "panas" di kisi kecil. Panas menyebar lalu dingin; bagian yang
// cukup panas membuka gambar kode. Karena panas yang berdekatan menyatu, bentuknya cair.
// =========================================================
// box = pembungkus foto (position: relative); art = gambar yang dibuka (<img> atau <canvas>); ratio = lebar / tinggi.
// hasilnya fungsi reveal(x, y): oleskan panas di titik itu (0..1 dari lebar & tinggi foto)
function liquid(box, art, ratio) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  canvas.setAttribute("aria-hidden", "true");
  box.append(canvas);

  const GW = Math.round(Math.sqrt(4800 * ratio)); // kisi panas: selalu ~4800 sel, bentuknya mengikuti foto
  const GH = Math.round(4800 / GW);
  const ZOOM = 3;                   // topeng 3x lebih halus dari kisi (lebih besar = tepi lebih tajam tapi lebih berat)
  const LEVEL = 0.42;               // batas panas supaya gambar kode terlihat
  let heat = new Float32Array(GW * GH);
  let next = new Float32Array(GW * GH);
  const shape = new Float32Array(GW * GH);

  const mask = document.createElement("canvas");
  mask.width = GW * ZOOM;
  mask.height = GH * ZOOM;
  const maskCtx = mask.getContext("2d");
  const maskData = maskCtx.createImageData(mask.width, mask.height);

  let target = null;                // posisi kursor (satuan kisi)
  let pen = null;                   // posisi kuas: mengejar kursor dengan halus
  let movedAt = 0;
  let lastFrame = 0;
  let running = false;

  new ResizeObserver(() => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
  }).observe(canvas);

  const reveal = (x, y) => {
    const now = performance.now();
    target = { x: x * GW, y: y * GH };
    if (!pen || now - movedAt > 250) pen = { ...target }; // gerakan baru: kuas langsung di kursor
    movedAt = now;
    if (!running && art.width) { // 0 = gambarnya belum dimuat
      running = true;
      lastFrame = now;
      requestAnimationFrame(frame);
    }
  };

  // oles panas sepanjang garis a -> b (bentuk kapsul, jadi gerakan cepat tidak terputus-putus)
  function stamp(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const len2 = dx * dx + dy * dy;
    const r = 16 + Math.min(6, Math.sqrt(len2) * 1.8); // makin cepat makin lebar
    for (let y = Math.max(0, Math.floor(Math.min(a.y, b.y) - r)); y < Math.min(GH, Math.max(a.y, b.y) + r); y++) {
      for (let x = Math.max(0, Math.floor(Math.min(a.x, b.x) - r)); x < Math.min(GW, Math.max(a.x, b.x) + r); x++) {
        const t = len2 ? Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / len2)) : 0;
        const d2 = ((x - a.x - dx * t) ** 2 + (y - a.y - dy * t) ** 2) / (r * r);
        if (d2 < 1) heat[y * GW + x] = Math.max(heat[y * GW + x], 1.25 * (1 - d2) ** 2);
      }
    }
  }

  // nilai kisi di posisi pecahan: rata-rata 4 sel terdekat (interpolasi bilinear), supaya tepinya mulus
  function sample(grid, x, y) {
    x = Math.max(0, Math.min(GW - 1.001, x));
    y = Math.max(0, Math.min(GH - 1.001, y));
    const i = (y | 0) * GW + (x | 0);
    const fx = x % 1, fy = y % 1;
    const top = grid[i] + (grid[i + 1] - grid[i]) * fx;
    const bottom = grid[i + GW] + (grid[i + GW + 1] - grid[i + GW]) * fx;
    return top + (bottom - top) * fy;
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    const time = now / 1000;

    // 1. kuas mengejar kursor
    if (now - movedAt < 250) {
      const from = { ...pen };
      const k = 1 - Math.exp(-dt * 11);
      pen.x += (target.x - pen.x) * k;
      pen.y += (target.y - pen.y) * k;
      stamp(from, pen);
    }

    // 2. panas menyebar ke tetangga & mendingin (habis dalam ~1.2 detik)
    let hottest = 0;
    const spread = Math.min(0.2, dt * 3.6); // ikut waktu, jadi sama cepatnya di layar 60 Hz maupun 144 Hz
    for (let y = 0; y < GH; y++) {
      for (let x = 0; x < GW; x++) {
        const i = y * GW + x;
        const around = heat[y ? i - GW : i] + heat[y < GH - 1 ? i + GW : i] + heat[x ? i - 1 : i] + heat[x < GW - 1 ? i + 1 : i];
        next[i] = Math.max(0, heat[i] * (1 - 4 * spread) + around * spread - dt * 0.64);
        if (next[i] > hottest) hottest = next[i];
      }
    }
    [heat, next] = [next, heat];

    // 3. bengkokkan kisi dengan gelombang supaya tepinya tidak bulat sempurna
    for (let y = 0; y < GH; y++) {
      for (let x = 0; x < GW; x++) {
        const wx = x + 3.4 * Math.sin(y * 0.17 + time * 1.7) + 1.7 * Math.sin(y * 0.41 - time * 2.3 + x * 0.13);
        const wy = y + 3.4 * Math.sin(x * 0.19 - time * 1.4) + 1.7 * Math.sin(x * 0.37 + time * 2.1 + y * 0.11);
        const h = sample(heat, wx, wy);
        shape[y * GW + x] = h ? h + 0.13 * Math.sin(x * 0.33 + time) * Math.sin(y * 0.29 - time * 1.2) : 0;
      }
    }

    // 4. perhalus kisi -> topeng, lalu ambil bagian yang lewat LEVEL
    const px = maskData.data;
    for (let y = 0, o = 3; y < mask.height; y++) {
      for (let x = 0; x < mask.width; x++, o += 4) {
        px[o] = (sample(shape, x / ZOOM, y / ZOOM) - LEVEL) * 4000; // otomatis dijepit 0..255
      }
    }
    maskCtx.putImageData(maskData, 0, 0);

    // 5. gambar kode hanya di dalam topeng
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(mask, 0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = "source-in";
    ctx.drawImage(art, 0, 0, canvas.width, canvas.height);

    running = hottest > LEVEL - 0.13 || now - movedAt < 250;
    if (running) {
      requestAnimationFrame(frame);
    } else {
      heat.fill(0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  return reveal;
}

// kursor / jari di area -> reveal(x, y) relatif terhadap foto di dalam box
function followPointer(area, box, reveal) {
  // passive: jari tetap bisa menggulir halaman
  ["pointermove", "touchstart", "touchmove"].forEach((type) =>
    area.addEventListener(type, (e) => {
      const p = e.touches ? e.touches[0] : e;
      const r = box.getBoundingClientRect();
      const x = (p.clientX - r.left) / r.width;
      const y = (p.clientY - r.top) / r.height;
      if (x > -0.2 && x < 1.2 && y > -0.2 && y < 1.2) reveal(x, y);
    }, { passive: true })
  );
}

// efek dimainkan sekali tanpa kursor, supaya pengunjung (terutama di HP) tahu fotonya bisa disentuh
function sweepReveal(reveal) {
  const sweep = { t: 0 };
  return gsap.to(sweep, {
    t: 1, duration: 2.1, ease: "sine.inOut",
    onUpdate: () => reveal(0.12 + sweep.t * 0.72, 0.34 + 0.2 * Math.sin(sweep.t * 7.5)),
  });
}

// beranda: potret dari huruf kode sudah disiapkan sebagai gambar
let revealAt = null;
if (!reduceMotion) {
  const avatar = hero.querySelector(".avatar");
  const art = new Image();
  art.src = "images/web/profil-kode.webp";
  revealAt = liquid(avatar, art, 3 / 4);
  followPointer(hero, avatar, revealAt);
}

// kontak: tombol salin email (hanya jika browser mengizinkan akses papan klip)
if (navigator.clipboard) {
  const copy = Object.assign(document.createElement("button"), { type: "button", className: "copy", textContent: "Salin email" });
  copy.setAttribute("aria-live", "polite");
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText("riastdwisanditya@gmail.com");
      copy.textContent = "Email tersalin";
    } catch {
      copy.textContent = "Gagal menyalin"; // izin ditolak browser
    }
    setTimeout(() => (copy.textContent = "Salin email"), 2000);
  });
  document.querySelector(".contact-email").append(copy);
}

// =========================================================
// SAAT SCROLL: bar progres, header sembunyi/muncul, tombol ke atas
// =========================================================
const header = document.querySelector(".site-header");
const progress = document.getElementById("progress");
const toTop = document.getElementById("to-top");
let lastY = window.scrollY;

function onScroll() {
  const y = window.scrollY;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;

  progress.style.transform = `scaleX(${maxScroll > 0 ? y / maxScroll : 0})`;
  toTop.classList.toggle("show", y > 600);
  header.classList.toggle("scrolled", y > 60); // logo mendapat alas gelap

  // scroll turun = header sembunyi, scroll naik = muncul
  if (!menu.classList.contains("open")) {
    header.classList.toggle("hide", y > lastY && y > 200);
  }
  lastY = y;
}

window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// menu aktif sesuai section yang sedang dilihat
const navLinks = document.querySelectorAll(".nav a");
const spy = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id);
      });
    });
  },
  { rootMargin: "-45% 0px -50% 0px" } // garis pengamat di tengah layar
);
document.querySelectorAll("main section[id]").forEach((section) => spy.observe(section));

// =========================================================
// ANIMASI GSAP (hanya jika library ada & animasi tidak dikurangi)
// Semua memakai gsap.from(): tanpa JS, konten tetap terlihat normal.
// =========================================================
if (motionOn) {
  const ease = "expo.out";

  // tanda tangan "Yast" ditulis: 6 tarikan pena di <mask> membuka bentuk hurufnya bergantian
  const PEN_SECONDS = [0.85, 0.25, 0.4, 0.2, 0.4, 0.2];
  const writeSign = (svg) => {
    const tl = gsap.timeline();
    svg.querySelectorAll(".sign-mask > *").forEach((pen, i) =>
      tl.fromTo(pen, { strokeDashoffset: 1.1 }, { strokeDashoffset: 0, duration: PEN_SECONDS[i], ease: "sine.inOut" })
    );
    return tl;
  };

  // nama per huruf. Huruf yang dipisah kehilangan kerning (jarak khusus antar pasangan huruf),
  // jadi jarak aslinya diukur setelah font siap lalu dipasang sebagai margin
  const nameLines = gsap.utils.toArray(".hero-name .line > span");
  const nameText = nameLines.map((el) => el.textContent);
  const nameChars = nameLines.flatMap(splitChars);
  document.fonts.ready.then(() =>
    nameLines.forEach((el, n) => {
      const plain = document.createElement("span");
      plain.style.cssText = "position:absolute; visibility:hidden; white-space:nowrap";
      plain.textContent = nameText[n];
      el.append(plain);
      const em = parseFloat(getComputedStyle(plain).fontSize);
      const range = document.createRange();
      const left = (k) => (range.setStart(plain.firstChild, k), range.collapse(true), range.getBoundingClientRect().left);
      [...el.querySelectorAll(".ch")].forEach((ch, k, all) => {
        if (all[k + 1]) ch.style.marginRight = (left(k + 1) - left(k) - ch.offsetWidth) / em + "em";
      });
      plain.remove();
    })
  );

  // ---- glitch untuk judul besar: hanya bergeser, tidak berkedip (aman untuk yang peka cahaya) ----
  const GLITCH_SECONDS = 0.5;
  const BANDS = [[0, 24], [24, 38], [38, 64], [64, 78], [78, 100]]; // irisan mendatar: batas atas & bawah (%)
  const expo = gsap.parseEase("expo.inOut");
  const jitter = (p) => expo(Math.round(p * 9) / 9); // gerak patah-patah: 9 langkah
  // 6 lompatan acak ke samping yang makin kecil, berakhir di 0
  const jumps = (el) => {
    const size = parseFloat(getComputedStyle(el).fontSize) * 0.2;
    return { x: [1, 0.8, 0.9, 0.5, 0.3, 0.12, 0].map((k) => Math.round(gsap.utils.random(-size, size) * k)), easeEach: "steps(1)" };
  };
  // teks digantikan 5 salinan yang masing-masing hanya menampilkan satu irisan (warna pinggir: .glitch di CSS).
  // teks asli tetap ada (transparan) untuk pembaca layar; salinannya aria-hidden & dihapus setelah selesai
  const glitch = (inner) => {
    const slices = BANDS.map(([top, bottom]) => {
      const slice = inner.cloneNode(true);
      slice.classList.add("glitch");
      slice.setAttribute("aria-hidden", "true");
      slice.style.left = inner.offsetLeft + "px";
      slice.style.top = inner.offsetTop + "px";
      // irisan paling atas & bawah dilebihkan supaya ujung huruf tidak terpotong
      slice.style.clipPath = `inset(${top || -20}% -1em ${100 - bottom || -20}%)`;
      return slice;
    });
    inner.after(...slices);
    inner.style.opacity = 0;
    slices.forEach((slice) => gsap.to(slice, { keyframes: jumps(inner), duration: GLITCH_SECONDS, ease: "none" }));
    gsap.delayedCall(GLITCH_SECONDS, () => {
      slices.forEach((slice) => slice.remove());
      inner.style.opacity = "";
    });
  };

  // ---- 1. pembukaan hero ----
  // foto naik dari bawah bersama kucing yang tidur di atasnya, huruf nama menyusul satu per satu,
  // tanda tangan ditulis, lalu efek foto <-> kode dimainkan sekali.
  // paused: menunggu salam pembuka selesai (lihat bagian OPENING di bawah)
  const intro = gsap.timeline({ paused: true, defaults: { ease, duration: 1.4 } });
  // ikon coding beterbangan di latar: menyeberangi beranda lewat jalur melengkung, keluar di satu tepi,
  // lalu masuk lagi dari tepi lain. Dijalankan browser langsung (Web Animations), jadi tidak membebani scroll
  const icons = gsap.utils.toArray(".hero-icon").filter((icon) => icon.offsetParent); // yang tampil di layar ini
  let flightCount = 0;
  const fly = (icon, progress = 0) => {
    const n = flightCount++;
    const lane = (n * 0.618) % 1; // rasio emas: jalur berurutan selalu berjauhan, tidak bergerombol
    const { random } = gsap.utils;
    const W = hero.offsetWidth, H = hero.offsetHeight, size = icon.offsetWidth;
    const wide = W >= 900;
    let from, to;
    if (n % 3 < 2) { // menyamping. di sisi kiri tetap di area nama, tidak melintas di belakang teks kecil di bawahnya
      from = [-size * 1.5, H * (wide ? 0.04 + lane * 0.4 : 0.02 + lane * 0.36)];
      to = [W + size * 1.5, H * (wide ? 0.05 + ((lane + 0.5) % 1) * 0.85 : 0.02 + ((lane + 0.5) % 1) * 0.38)];
    } else { // naik / turun, di sela nama & foto (HP: di tepi kanan)
      from = [W * (wide ? 0.46 + lane * 0.2 : 0.93 + lane * 0.07), H + size * 1.5];
      to = [W * (wide ? 0.42 + ((lane + 0.5) % 1) * 0.5 : 0.7 + lane * 0.25), -size * 1.5];
    }
    if (n % 2) [from, to] = [to, from]; // separuhnya terbang ke arah sebaliknya
    const dx = to[0] - from[0], dy = to[1] - from[1], length = Math.hypot(dx, dy);
    const wave = H * random(0.03, 0.08) * (n % 4 < 2 ? 1 : -1), turns = random(1, 1.8), start = random(0, 1);
    const STEPS = 60;
    const frames = [];
    for (let k = 0; k <= STEPS; k++) {
      const u = k / STEPS, angle = (u * turns + start) * 2 * Math.PI;
      const side = wave * Math.sin(angle); // ayunan tegak lurus arah terbang
      const bank = (wave * Math.cos(angle) * turns * 2 * Math.PI) / length; // kemiringan mengikuti lengkungan
      const x = from[0] + dx * u - (dy / length) * side;
      const y = from[1] + dy * u + (dx / length) * side;
      frames.push({ transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(bank * 45 + (dx > 0 ? 8 : -8)).toFixed(1)}deg)` });
    }
    // ikon besar terasa dekat = lebih cepat
    const speed = (wide ? 34 + size * 0.45 : 20 + size * 0.3) * random(0.85, 1.2); // px per detik
    icon.flight = icon.animate(frames, { duration: (length / speed) * 1000, fill: "both" });
    icon.flight.currentTime = progress * icon.flight.effect.getTiming().duration;
    icon.flight.onfinish = () => fly(icon);
  };
  const launchIcons = () => {
    // awalnya sudah tersebar di sepanjang jalur masing-masing, bukan muncul bersamaan dari tepi
    gsap.utils.shuffle(icons).forEach((icon, k) => {
      icon.classList.add("is-flying");
      fly(icon, 0.1 + (0.75 * (k + 0.5)) / icons.length);
    });
    // beranda di luar layar: semua berhenti di tempat
    new IntersectionObserver(([e]) => icons.forEach((icon) => (e.isIntersecting ? icon.flight.play() : icon.flight.pause()))).observe(hero);
  };
  // sesekali satu ikon yang terlihat glitch sebentar, lalu jeda panjang
  const glitchIcon = () => {
    const seen = icons.filter((icon) => {
      const r = icon.getBoundingClientRect();
      return r.left > 0 && r.right < innerWidth && r.top > 0 && r.bottom < innerHeight;
    });
    if (seen.length) glitch(gsap.utils.random(seen).firstElementChild);
    gsap.delayedCall(gsap.utils.random(4, 8), glitchIcon);
  };
  playIntro = () => {
    intro.play();
    launchIcons();
    gsap.delayedCall(5.8, glitchIcon); // setelah nama & efek foto selesai
    // judul yang sudah terlihat di layar pertama (HP): dibuka setelah lapisan pembuka turun
    const list = waiting;
    waiting = null;
    gsap.delayedCall(0.9, () => list.forEach(barReveal));
  };
  intro
    .from(".hero-portrait", { y: () => hero.offsetHeight, duration: 1.7 }, 0.1)
    .from(".hero-portrait .avatar img", { scale: 1.3, duration: 2 }, 0.1)
    .from(nameChars, { yPercent: 115, rotate: 6, duration: 1.1, stagger: 0.035 }, 0.25)
    .call(() => nameLines.forEach(glitch), null, 1.9) // semua huruf sudah diam
    .from(icons, { opacity: 0, duration: 1.6, stagger: 0.08, ease: "sine.out" }, 0.4)
    .from(".hello", { opacity: 0, y: 30 }, 0.5)
    .from(".hero-text > *", { opacity: 0, y: 30, stagger: 0.08 }, 0.7)
    .add(writeSign(document.querySelector(".signature .sign")), 1.2)
    .add(sweepReveal(revealAt), 2.5); // setelah glitch nama selesai, supaya tidak berebut perhatian

  // ---- 2. hero ikut scroll: baris nama bergeser berlawanan arah, foto bergeser pelan (parallax) ----
  const heroScroll = { trigger: ".hero", start: "top top", end: "bottom top", scrub: true };
  gsap.utils.toArray(".hero-name .line").forEach((line, i) =>
    gsap.to(line, { x: () => innerWidth * (i % 2 ? 0.16 : -0.16), ease: "none", scrollTrigger: { ...heroScroll, invalidateOnRefresh: true } })
  );
  gsap.to(".hero-portrait", { yPercent: 18, ease: "none", scrollTrigger: heroScroll });

  // tiap section bergeser masuk dari samping (kiri, kanan, bergantian) dengan sudut siku.
  // Geserannya selesai saat tepi atas section ada di 62% layar (sebelum kucing melompat ke sana),
  // lalu sudutnya perlahan membulat (CSS --corner) sampai tepi itu di 10% layar.
  // clamp(): footer pendek tetap selesai walau halaman sudah mentok bawah
  const clamp01 = gsap.utils.clamp(0, 1);
  const placeSlab = ({ trigger: slab, progress, vars }) => {
    const left = (1 - clamp01(progress / 0.42)) ** 1.5; // sisa jarak, melambat saat hampir tiba
    // setelah tiba, transform DIHAPUS (bukan 0): transform pada #foto merusak position: fixed milik pin galeri
    slab.style.transform = left ? `translateX(${left * vars.side * (innerWidth < 900 ? 22 : 40)}vw)` : "";
    slab.style.setProperty("--corner", clamp01((progress - 0.34) / 0.66));
  };
  const [firstSlab, ...otherSlabs] = gsap.utils.toArray(".slab, .site-footer");
  // section pertama sudah mengintip di layar pembuka: ia bergeser masuk sekali bersama pembukaan hero
  const firstSlide = { trigger: firstSlab, vars: { side: 1 }, progress: 0 };
  placeSlab(firstSlide);
  intro.to(firstSlide, { progress: 1, duration: 2.4, ease: "none", onUpdate: () => placeSlab(firstSlide) }, 0.3);
  const slides = otherSlabs.map((slab, i) =>
    ScrollTrigger.create({
      trigger: slab, start: "top bottom", end: "clamp(top 10%)", onUpdate: placeSlab,
      // footer (di luar <main>) dari kiri: geseran ke kanan akan melebarkan halaman di HP
      side: i % 2 === 0 || !slab.closest("main") ? -1 : 1,
    })
  );
  // posisi semua pemicu dihitung tanpa geseran
  ScrollTrigger.addEventListener("refreshInit", () => slides.forEach((st) => (st.trigger.style.transform = "")));
  ScrollTrigger.addEventListener("refresh", () => slides.forEach(placeSlab));

  // ---- 3. judul & keterangan section: tiap baris ditutup balok warna, lalu baloknya bergeser pergi ----
  // judul (h2): balok & teksnya pecah ala glitch. keterangan: balok mulus biasa.
  // baris baru dihitung saat animasi mulai, dan teks aslinya dikembalikan setelah selesai,
  // jadi teks selalu terpotong baris dengan benar walau layar berubah ukuran
  const splitLines = (el) => {
    const words = el.textContent.trim().split(/\s+/).map((w) => Object.assign(document.createElement("span"), { textContent: w }));
    el.replaceChildren(...words.flatMap((w) => [w, " "]));
    const lines = {}; // { posisi atas: [kata, kata, ...] }
    words.forEach((w) => (lines[w.offsetTop] ??= []).push(w.textContent));
    el.replaceChildren();
    return Object.values(lines).map((texts) => {
      const line = document.createElement("span");
      const inner = document.createElement("span");
      line.className = "bar-line";
      inner.textContent = texts.join(" ") + " ";
      line.append(inner);
      el.append(line);
      return inner;
    });
  };
  let waiting = [];
  const barReveal = (el) => {
    if (waiting) return waiting.push(el); // salam pembuka masih tampil
    const text = el.textContent;
    const isTitle = el.matches("h2");
    const move = isTitle ? jitter : "expo.inOut";
    const tl = gsap.timeline();
    if (isTitle) tl.timeScale(1.5); // judul harus cepat terbaca
    splitLines(el).forEach((inner, i) => {
      const at = i * 0.15;
      (isTitle ? BANDS : [[0, 100]]).forEach(([top, bottom]) => {
        const bar = document.createElement("i");
        bar.style.top = top + "%";
        bar.style.bottom = 100 - bottom + "%";
        inner.after(bar);
        const late = isTitle ? gsap.utils.random(0, 0.14) : 0; // tiap irisan balok berangkat tidak serempak
        tl.fromTo(bar, { scaleX: 0, transformOrigin: "0 50%" }, { scaleX: 1, duration: 0.6 - late, ease: move }, at + late)
          .fromTo(bar, { scaleX: 1, transformOrigin: "100% 50%" }, { scaleX: 0, duration: 0.6 - late, ease: move, immediateRender: false }, at + 0.62 + late);
        if (isTitle) tl.to(bar, { keyframes: jumps(inner), duration: 1.1, ease: "none" }, at + 0.1);
      });
      tl.fromTo(inner, { opacity: 0 }, { opacity: 1, duration: 0.01 }, at + 0.6);
      if (isTitle) tl.call(glitch, [inner], at + 0.9);
    });
    // selesai: kembali jadi teks biasa. Judul bisa di-glitch lagi sebentar dengan mouse
    tl.call(() => {
      el.textContent = text;
      if (isTitle) el.addEventListener("pointerenter", (e) => {
        if (e.pointerType !== "mouse" || el.children.length) return; // masih berjalan
        splitLines(el).forEach(glitch);
        gsap.delayedCall(GLITCH_SECONDS, () => (el.textContent = text));
      });
    }, null, isTitle ? tl.duration() + GLITCH_SECONDS : tl.duration());
    gsap.set(el, { opacity: 1 });
  };
  gsap.utils.toArray("main h2, .section-desc").forEach((el) => {
    gsap.set(el, { opacity: 0 });
    // 78%: section-nya sudah hampir selesai bergeser
    ScrollTrigger.create({ trigger: el, start: "top 78%", once: true, onEnter: () => barReveal(el) });
  });

  // ---- 4. pernyataan "Tentang": kata-kata menyala satu per satu saat di-scroll ----
  const statement = document.getElementById("statement");
  statement.innerHTML = statement.textContent
    .trim()
    .split(/\s+/)
    .map((w) => `<span class="word">${w}</span>`)
    .join(" ");
  gsap.from(statement.querySelectorAll(".word"), {
    opacity: 0.15, stagger: 0.1, ease: "none",
    scrollTrigger: { trigger: statement, start: "top 80%", end: "bottom 45%", scrub: true },
  });

  // ---- 5. isi section lain: naik & muncul saat masuk layar ----
  const rise = (targets, trigger, stagger = 0.08) =>
    gsap.from(targets, {
      opacity: 0, y: 50, duration: 1.1, ease, stagger,
      scrollTrigger: { trigger, start: "top 85%" },
    });

  rise(".about-text, .bio-list li", ".about-grid", 0.06);
  rise(".learning", ".learning");
  rise(".contact-list li", ".contact-list", 0.1);
  rise(".topic-line", ".topic-line");

  // keahlian: studio menyalakan pos yang sedang dibaca & kameranya bergeser ke sana.
  // layar lebar: berganti mengikuti posisi studio di layar; HP: mengikuti daftar di bawahnya. Mouse boleh memilih sendiri
  const studio = document.getElementById("studio");
  const stations = [...studio.querySelectorAll(".station")];
  const skills = gsap.utils.toArray(".skill-row");
  const STUDIO = [0.14, 0.41, 0.63, 0.87]; // titik tengah tiap pos (0..1 dari lebar gambar)
  let reading = 0;    // pos menurut scroll
  let picked = -1;    // pos yang sedang ditunjuk mouse
  const lightUp = () => {
    const on = picked < 0 ? reading : picked;
    [stations, skills].forEach((list) => list.forEach((el, k) => el.classList.toggle("on", k === on)));
    studio.style.setProperty("--cx", STUDIO[on]);
  };
  studio.classList.add("live");
  lightUp();
  [stations, skills].forEach((list) => list.forEach((el, k) => {
    el.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { picked = k; lightUp(); } });
    el.addEventListener("pointerleave", () => { picked = -1; lightUp(); });
  }));
  ScrollTrigger.create({ trigger: studio, start: "top bottom", endTrigger: ".skill-list", end: "bottom top", toggleClass: { targets: studio, className: "seen" } });
  ScrollTrigger.create({
    trigger: studio, start: "top 60%", endTrigger: ".skill-list", end: () => (innerWidth < 900 ? "bottom 60%" : "bottom 85%"), invalidateOnRefresh: true,
    onUpdate: (self) => {
      const line = window.scrollY + innerHeight * 0.68; // HP: keahlian yang judulnya sudah lewat garis ini
      const k = innerWidth < 900 ? skills.findLastIndex((row) => pageTop(row) < line) : Math.floor(self.progress * 3.999);
      if (k === reading || k < 0) return;
      reading = k;
      lightUp();
    },
  });

  // perjalanan: garis "tergambar" mengikuti scroll; titik & label menyala saat dilewati ujung garis
  const timeline = document.querySelector(".timeline");
  const stops = gsap.utils.toArray(".timeline-item");
  timeline.classList.add("is-drawn");
  gsap.fromTo(timeline, { "--line": 0 }, {
    "--line": 1, ease: "none",
    scrollTrigger: {
      trigger: timeline, start: "top 70%", end: "bottom 60%", scrub: true,
      onUpdate: (self) => {
        const tip = self.progress * timeline.offsetHeight;
        stops.forEach((li) => li.classList.toggle("is-lit", tip > li.offsetTop + 8));
      },
    },
  });

  // jendela kereta: pemandangan ke-k pas di tengah jendela saat cerita ke-k ada di tengah layar.
  // di antara dua cerita kereta mempercepat lalu melambat, seperti berhenti di tiap stasiun
  const trip = document.getElementById("trip");
  const SCENES = [0, 0.25, 0.65, 0.85, 1]; // letak tiap pemandangan di gambar panorama
  trip.classList.add("moves");
  ScrollTrigger.create({
    trigger: timeline, start: "top 50%", end: "bottom 50%",
    onUpdate: (self) => {
      const y = self.progress * timeline.offsetHeight;
      const k = Math.max(0, stops.findLastIndex((li) => li.offsetTop <= y));
      const next = Math.min(k + 1, stops.length - 1);
      const t = next === k ? 0 : (y - stops[k].offsetTop) / (stops[next].offsetTop - stops[k].offsetTop);
      trip.style.setProperty("--trip", gsap.utils.interpolate(SCENES[k], SCENES[next], t * t * (3 - 2 * t)));
    },
  });

  // ---- 6. galeri horizontal (layar lebar saja) ----
  const mm = gsap.matchMedia();
  const photos = gsap.utils.toArray("#gallery .photo");
  document.getElementById("gallery").classList.add("drift");
  // foto bergeser di dalam bingkainya selama melintasi layar (CSS --drift)
  const drift = (scrollTrigger) =>
    photos.forEach((photo) =>
      gsap.fromTo(photo, { "--drift": -1 }, { "--drift": 1, ease: "none", scrollTrigger: { trigger: photo, scrub: true, ...scrollTrigger } })
    );

  mm.add("(min-width: 900px)", () => {
    const section = document.getElementById("foto");
    const gallery = document.getElementById("gallery");
    const pin = section.querySelector(".gallery-pin");
    section.classList.add("h-scroll");

    const count = document.createElement("div");
    count.className = "gallery-count";
    count.setAttribute("aria-hidden", "true");
    count.innerHTML = "<span></span><i></i>";
    pin.append(count);

    const distance = () => gallery.scrollWidth - window.innerWidth;
    const slide = gsap.fromTo(gallery, { x: 0 }, {
      x: () => -distance(), ease: "none",
      onUpdate() {
        const p = this.progress();
        [section, count.lastChild].forEach((el) => el.style.setProperty("--travel", p.toFixed(3))); // warna latar + garis penunjuk
        count.firstChild.textContent = `${Math.round(p * (photos.length - 1)) + 1}/${photos.length}`;
      },
      scrollTrigger: {
        trigger: pin, start: "top top", end: () => "+=" + distance(),
        pin: true, scrub: 1, invalidateOnRefresh: true,
        // pin menambah tinggi halaman ~3000px: harus dihitung PALING AWAL, supaya
        // pemicu section di bawahnya (proyek, kontak) memakai posisi yang sudah benar
        refreshPriority: 1,
      },
    });
    count.firstChild.textContent = `1/${photos.length}`;
    drift({ containerAnimation: slide, start: "left right", end: "right left" });

    return () => { // dibersihkan saat layar mengecil
      section.classList.remove("h-scroll");
      section.style.removeProperty("--travel");
      count.remove();
    };
  });
  mm.add("(max-width: 899px)", () => drift({ start: "top bottom", end: "bottom top" }));

  // ---- 7. kartu proyek ----
  // tiap kartu "dibagikan" seperti kartu dari dek: datang miring dari bawah lalu lurus
  const cards = gsap.utils.toArray(".card");
  cards.forEach((card, i) =>
    ScrollTrigger.create({
      trigger: card, start: "top 96%", once: true,
      onEnter: () => {
        const side = i % 2 ? 1 : -1;
        gsap.from(card, { x: 90 * side, y: 180, rotate: 9 * side, duration: 1.1, ease });
        gsap.fromTo(card.querySelector(".laptop"), { "--lid": 0 }, { "--lid": 1, duration: 1.5, delay: 0.35, ease: "power3.out" });
        gsap.from(card.querySelector(".phone"), { yPercent: 60, opacity: 0, duration: 1.1, delay: 0.75, ease });
      },
    })
  );
  // kartu lama mengecil & meredup saat kartu baru menumpuknya
  // (sama dengan syarat CSS kartu menempel; di layar kecil kartu tersusun biasa)
  mm.add("(min-width: 900px) and (min-height: 700px)", () => {
    cards.slice(0, -1).forEach((card, i) =>
      gsap.fromTo(card, { scale: 1, "--dim": 0 }, {
        scale: 0.92, "--dim": 0.16, ease: "none", immediateRender: false,
        scrollTrigger: { trigger: cards[i + 1], start: "top bottom", end: "top 30%", scrub: true },
      })
    );
  });

  // ---- 8. tanda tangan footer ditulis ----
  ScrollTrigger.create({
    trigger: ".site-footer", start: "clamp(top 75%)", once: true,
    animation: writeSign(document.querySelector(".footer-sign .sign")),
  });

  // hitung ulang posisi setelah semua gambar & font selesai dimuat
  window.addEventListener("load", () => ScrollTrigger.refresh());
}

// =========================================================
// LIGHTBOX: klik foto untuk memperbesar
// =========================================================
const lightbox = document.getElementById("lightbox");
const lbImg = document.getElementById("lightbox-img");
const lbCaption = document.getElementById("lightbox-caption");
const lbClose = document.getElementById("lightbox-close");
const lbPhoto = lbImg.parentElement;
let lastFocus = null;

// efek cair untuk foto yang sedang dibuka
let lbReveal = null;
let lbSweep = null;
followPointer(lightbox, lbPhoto, (x, y) => {
  lbSweep?.kill(); // pengunjung sudah memegang kendali
  lbReveal?.(x, y);
});

// versi huruf dari sebuah foto: kode situs ini sendiri, tiap huruf diwarnai bagian foto di belakangnya.
// hanya digambar, pikselnya tidak pernah dibaca, jadi tetap jalan saat dibuka lewat file://
function codeArt(img) {
  const W = img.clientWidth, H = img.clientHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const layer = () => {
    const canvas = document.createElement("canvas");
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);
    return ctx;
  };
  const paint = (ctx, mode, color) => {
    ctx.globalCompositeOperation = mode;
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, W, H);
  };
  // foto bernuansa lilac: terang-gelapnya tetap
  const tinted = layer();
  tinted.drawImage(img, 0, 0, W, H);
  paint(tinted, "color", "#9486B8");

  const text = layer();
  const size = Math.max(9, W / 100);
  text.font = `700 ${size}px ui-monospace, Consolas, monospace`;
  const code = [liquid, travel, leap, moveCat, openLightbox].join(" ").replace(/\s+/g, " ");
  const perLine = Math.ceil(W / text.measureText("x").width);
  for (let y = size, at = 0; y < H + size; y += size * 1.2, at += perLine) {
    text.fillText(code.slice(at % (code.length - perLine)).slice(0, perLine), 0, y);
  }
  text.globalCompositeOperation = "source-in";
  text.drawImage(tinted.canvas, 0, 0, W, H);
  paint(text, "source-atop", "rgb(190 173 250 / 0.22)"); // huruf di bagian gelap tetap terbaca samar

  // latar = foto digelapkan, paling gelap ungu tua; huruf ditambahkan di atasnya, paling terang cream
  paint(tinted, "multiply", "#4A3F6B");
  paint(tinted, "lighten", "#1F1733");
  tinted.globalCompositeOperation = "lighter";
  tinted.drawImage(text.canvas, 0, 0, W, H);
  paint(tinted, "multiply", "#FFF3DA");
  return tinted.canvas;
}

async function startLightboxEffect() {
  stopLightboxEffect();
  if (reduceMotion) return;
  const { src } = lbImg;
  await lbImg.decode().catch(() => {});
  if (lbImg.src !== src || !lbImg.naturalWidth || !lightbox.classList.contains("open")) return; // sudah ditutup / diganti
  stopLightboxEffect(); // foto yang sama dibuka dua kali dengan cepat
  lbReveal = liquid(lbPhoto, codeArt(lbImg), lbImg.clientWidth / lbImg.clientHeight);
  if (motionOn) lbSweep = sweepReveal(lbReveal).delay(0.5); // setelah foto selesai membesar
}

function stopLightboxEffect() {
  lbSweep?.kill();
  lbReveal = null;
  lbPhoto.querySelector("canvas")?.remove();
}

function openLightbox(photo) {
  const img = photo.querySelector("img");
  const caption = photo.closest("figure").querySelector("figcaption");

  lbImg.src = img.currentSrc || img.src;
  lbImg.alt = img.alt;
  lbCaption.textContent = caption ? caption.textContent : "";

  lastFocus = document.activeElement;
  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
  lockScroll(true);
  lbClose.focus();
  startLightboxEffect();
}

function closeLightbox() {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  stopLightboxEffect();
  lockScroll(false);
  if (lastFocus) lastFocus.focus();
}

document.querySelectorAll(".photo").forEach((photo) => {
  // supaya bisa diakses dengan keyboard
  photo.tabIndex = 0;
  photo.setAttribute("role", "button");
  photo.setAttribute("aria-label", "Perbesar foto");

  photo.addEventListener("click", () => {
    if (!photo.classList.contains("missing")) openLightbox(photo);
  });

  photo.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && !photo.classList.contains("missing")) {
      e.preventDefault();
      openLightbox(photo);
    }
  });
});

lbClose.addEventListener("click", closeLightbox);

// klik area gelap di luar foto = tutup
lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) closeLightbox();
});

// tombol Esc = tutup lightbox atau menu
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (lightbox.classList.contains("open")) closeLightbox();
  else if (menu.classList.contains("open")) setMenu(false);
});

// =========================================================
// PET KUCING: pindah ke section yang sedang dibaca, lalu
// melakukan kegiatan berbeda di tiap section
// =========================================================
const cat = document.getElementById("cat");
const catPerches = [
  { host: ".hero-portrait", trigger: "#beranda", act: "sleep" },
  { host: "#tentang",    act: "sit",   side: "right" },
  { host: "#keahlian",   act: "play",  side: "left" },
  { host: "#perjalanan", act: "walk",  side: "right" }, // jalan hanya di sisi kanan (mondar-mandir ke kiri)
  { host: "#foto",       act: "photo", side: "right" }, // memotret
  { host: "#proyek",     act: "code",  side: "left" },  // mengetik di laptop
  { host: "#kontak",     act: "wave",  side: "right" }, // melambai
  { host: ".footer-row", trigger: ".site-footer", act: "sleep", side: "right" }, // tidur di atas garis copyright
].map((p) => ({ ...p, el: document.querySelector(p.host), trig: document.querySelector(p.trigger || p.host) }));

let catAt = -1;         // -1 = belum di tempat mana pun (masih menyapa di pembuka)
let catGreeting = true; // selama menyapa, kucing diatur bagian OPENING
let catAnims = []; // semua animasi lompat / mendarat yang sedang jalan
const catSvg = cat.querySelector("svg");

// animasikan bagian tubuh kucing (selector) selama lompatan
function catPart(selector, keyframes, options) {
  cat.querySelectorAll(selector).forEach((el) => catAnims.push(el.animate(keyframes, options)));
}

// lintasan lompat: satu parabola utuh (seperti benda dilempar) yang dicuplik rapat, jadi tidak patah.
// dx, dy = titik awal relatif terhadap titik mendarat (0, 0); crouch = bagian waktu untuk ancang-ancang
function jumpFrames(dx, dy, crouch, lift) {
  // puncak: lift px di atas titik tertinggi; tanpa ancang-ancang (datang dari luar layar) langsung jatuh
  const peak = crouch || dy > 0 ? Math.min(dy, 0) - lift : dy;
  const up = Math.sqrt(dy - peak), down = Math.sqrt(-peak);
  const top = up / (up + down);                           // kapan puncak tercapai (0..1)
  const lean = Math.min(1, Math.abs(dx) / 160) * (dx > 0 ? -1 : 1);
  const frames = [
    { transform: `translate(${dx}px, ${dy}px)`, easing: "ease-in-out" },
    { transform: `translate(${dx}px, ${dy}px) rotate(0deg) scale(1.15, 0.76)`, offset: crouch },
  ];
  const STEPS = 30;
  for (let k = 1; k <= STEPS; k++) {
    const u = k / STEPS;
    const speed = (u - top) / (u < top ? top : 1 - top);  // -1 lepas landas, 0 di puncak, 1 mendarat
    const y = peak + (u < top ? dy - peak : -peak) * speed * speed;
    const stretch = 1 + 0.16 * Math.abs(speed) * Math.min(1, k / 4); // makin cepat makin memanjang
    const tilt = speed * 20 * lean * Math.sin(Math.PI * u);          // badan mengikuti arah gerak
    frames.push({
      transform: `translate(${dx * (1 - u)}px, ${y}px) rotate(${tilt}deg) scale(${1 / stretch}, ${stretch})`,
      offset: crouch + (1 - crouch) * u,
    });
  }
  return frames;
}

// lompat dari (dx, dy) ke posisi kucing sekarang (0, 0); ready = ms ancang-ancang
function leap(dx, dy, ready, lift = 70) {
  cat.dataset.act = "jump";
  const duration = ready + 470 + Math.min(Math.hypot(dx, dy), 900) * 0.4; // jarak dekat = lompatan singkat
  const crouch = ready / duration;
  const at = (u) => crouch + (1 - crouch) * u;
  const air = { duration, easing: "linear" };
  const jump = cat.animate(jumpFrames(dx, dy, crouch, lift), air);
  catAnims.push(jump);
  const swing = (...pairs) => pairs.map(([offset, deg]) => ({ offset, rotate: `${deg}deg`, easing: "ease-in-out" }));
  catPart(".leg-front", swing([0, 0], [crouch, 10], [at(0.18), -58], [at(0.55), -26], [at(0.85), -40], [1, -6]), air);
  catPart(".leg-back", swing([0, 0], [crouch, -10], [at(0.16), 54], [at(0.55), 22], [at(0.85), 36], [1, 6]), air);
  // ekor & kepala terlambat mengikuti badan
  catPart(".pose-stand .tail", swing([0, 0], [crouch, 6], [at(0.28), -30], [at(0.62), -4], [at(0.9), 20], [1, 14]), air);
  catPart(".pose-stand .tail-tip", swing([0, 0], [at(0.08), 10], [at(0.4), -34], [at(0.75), 4], [1, 30]), air);
  catPart(".pose-stand .head", swing([0, 0], [crouch, 7], [at(0.25), -7], [at(0.9), 8], [1, 9]), air);
  return jump;
}

// mendarat empuk: badan mengempis, memantul sedikit, lalu tenang; pose berganti di saat yang sama
function land(act) {
  catAnims.forEach((a) => a.cancel());
  cat.classList.remove("face-left");
  cat.dataset.act = act;
  catAnims = [cat.animate(
    [
      { transform: "scale(0.87, 1.15)", easing: "ease-out" },
      { transform: "scale(1.15, 0.8)", offset: 0.24, easing: "ease-in-out" },
      { transform: "scale(0.97, 1.05)", offset: 0.58, easing: "ease-in-out" },
      { transform: "scale(1, 1)" },
    ],
    { duration: 460 }
  )];
  // tanpa keyframe akhir: ekor & kepala menyusul berhenti, menyambung ke animasi pose barunya
  const settle = { duration: 620, easing: "cubic-bezier(0.3, 0, 0.3, 1)" };
  catPart(".tail", [{ rotate: "16deg" }, { rotate: "-9deg", offset: 0.45 }, {}], settle);
  catPart(".tail-tip", [{ rotate: "30deg" }, { rotate: "-18deg", offset: 0.6 }, {}], { ...settle, duration: 760 });
  catPart(".head", [{ rotate: "9deg" }, { rotate: "-3deg", offset: 0.55 }, {}], settle);
}

function moveCat(i) {
  if (i === catAt) return;
  catAt = i;
  const p = catPerches[i];
  // tempat tujuan sudah selesai bergeser dari samping; buang sisa geseran frame lalu supaya ukurannya tepat
  p.el.closest(".slab, .site-footer")?.style.removeProperty("transform");
  const first = catSvg.getBoundingClientRect(); // posisi sekarang, termasuk jika sedang jalan / melompat
  catAnims.forEach((a) => a.cancel());
  catAnims = [];
  cat.classList.remove("is-flying");
  cat.style.cssText = "";
  p.el.append(cat);
  cat.classList.remove("side-left", "side-right");
  if (p.side) cat.classList.add("side-" + p.side);

  if (reduceMotion) {
    cat.dataset.act = p.act; // tanpa animasi: langsung pindah
    return;
  }

  const last = cat.getBoundingClientRect();
  // jarak diukur dari tengah-bawah (telapak kaki), titik tumpu semua animasi badan
  const dx = first.left + first.width / 2 - last.left - last.width / 2;
  // mulai dari posisi terakhir; kalau posisi itu sudah di luar layar, mulai tepat di tepi layar
  // pada sisi yang sama (dari bawah saat naik, dari atas saat turun) supaya lompatannya terlihat utuh
  const startTop = Math.max(-last.height - 10, Math.min(window.innerHeight + 10, first.bottom - last.height));
  const dy = startTop - last.top;
  // selama melayang kucing pindah ke <body> di layer paling atas: hero & footer memakai
  // overflow:hidden, jadi kucing yang masih di dalamnya terpotong saat berada di luar batasnya
  cat.style.cssText =
    `left:${last.left + window.scrollX}px; top:${last.top + window.scrollY}px; right:auto; bottom:auto; translate:none;`;
  cat.classList.add("is-flying");
  document.body.append(cat);
  cat.getBoundingClientRect(); // catat pose lama dulu, supaya pergantian pose berjalan sebagai transisi CSS
  cat.classList.toggle("face-left", dx > 90); // lompatan hampir tegak: tidak perlu berbalik

  // ancang-ancang 140 ms hanya jika titik awalnya terlihat di layar
  const ready = startTop > -last.height / 2 && startTop < window.innerHeight - last.height / 2 ? 140 : 0;
  leap(dx, dy, ready).onfinish = () => {
    cat.classList.remove("is-flying");
    cat.style.cssText = "";
    p.el.append(cat); // kembali ke tempat duduknya
    cat.getBoundingClientRect();
    land(p.act);
  };
}

// posisi tiap section disimpan, jadi saat scroll tidak perlu mengukur layout tiap frame.
// diukur ulang saat tinggi halaman berubah (gambar dimuat, pin galeri GSAP, resize)
const catTops = [];    // tepi atas pemicu (section) tiap tempat
const catAnchors = []; // tepi atas tempat kucing duduk (foto beranda, section, garis footer)
let catTick = false;

// posisi di halaman dari layout saja: transform (parallax & animasi pembukaan foto) tidak ikut terhitung
function pageTop(el) {
  let y = 0;
  for (; el; el = el.offsetParent) y += el.offsetTop;
  return y;
}

function measurePerches() {
  catPerches.forEach((p, k) => {
    catTops[k] = pageTop(p.trig);
    catAnchors[k] = pageTop(p.el);
  });
  queuePerch();
}

// pilih section terakhir yang tepi atasnya sudah melewati 60% tinggi layar
function pickPerch() {
  catTick = false;
  if (catGreeting) return;
  const line = window.scrollY + window.innerHeight * 0.6;
  let i = 0;
  catTops.forEach((top, k) => {
    if (k && top < line) i = k;
  });
  // footer pendek: dianggap aktif saat halaman sudah mentok bawah
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) i = catPerches.length - 1;
  // scroll ke atas: kucing menunggu di tempatnya sampai tempat tujuan terlihat di layar,
  // lalu melompat naik dari posisi terakhirnya (kalau langsung pindah, ia lompat keluar layar)
  const seen = catAnchors[i] - window.scrollY > window.innerHeight * 0.1 || window.scrollY < 10;
  if (i < catAt && !seen) i = catAt;
  moveCat(i);
}

function queuePerch() {
  if (!catTick) requestAnimationFrame(pickPerch);
  catTick = true;
}

window.addEventListener("scroll", queuePerch, { passive: true });
new ResizeObserver(measurePerches).observe(document.body);

// kucing & beranda di luar layar: animasinya dijeda (lihat .is-off di CSS)
const offscreen = new IntersectionObserver(
  (entries) => entries.forEach((e) => e.target.classList.toggle("is-off", !e.isIntersecting)),
  { rootMargin: "100px" }
);
offscreen.observe(cat);
offscreen.observe(hero);

// =========================================================
// SUARA KUCING: tekan kucing -> salah satu dari 9 suara (sound/cat-sound-N.mp3)
// 1-6 meong, 7-9 dengkur (potongan satu rekaman purring). Semua sudah dipotong
// dan disamakan kerasnya; dengkur sengaja sedikit lebih pelan.
// =========================================================
const CAT_SOUND_COUNT = 9;
// elemen <audio>; diunduh (total ~190 KB) begitu halaman selesai dimuat, selagi kucing
// masih menyapa di pembuka, supaya tekanan pertama pada kucing tidak telat
// (tidak lebih awal: elemen media menahan event load)
const catSounds = [];
addEventListener("load", () => {
  for (let k = 0; k < CAT_SOUND_COUNT; k++) {
    catSounds[k] ??= new Audio(`sound/cat-sound-${k + 1}.mp3`);
    catSounds[k].preload = "auto";
  }
});

// urutan acak, tapi semua suara keluar sekali sebelum ada yang terulang
let catSoundBag = [];
let catSoundLast = -1;
function nextCatSound() {
  if (!catSoundBag.length) {
    catSoundBag = Array.from({ length: CAT_SOUND_COUNT }, (_, k) => k).sort(() => Math.random() - 0.5);
    if (catSoundBag[catSoundBag.length - 1] === catSoundLast) catSoundBag.reverse(); // jangan sama dengan yang barusan
  }
  return (catSoundLast = catSoundBag.pop());
}

let catSoundPlaying = null;
function playCatSound() {
  const i = nextCatSound();
  const audio = (catSounds[i] ??= new Audio(`sound/cat-sound-${i + 1}.mp3`));
  if (catSoundPlaying) catSoundPlaying.pause(); // suara sebelumnya berhenti, tidak bertumpuk
  catSoundPlaying = audio;
  audio.currentTime = 0;
  audio.play().catch(() => {}); // gagal putar (mis. format tidak didukung) tidak boleh merusak halaman
  cat.dataset.sound = i + 1;

  if (reduceMotion) return;
  // lompat kecil + gelombang suara di dekat mulut, selama suaranya berbunyi
  const ms = (audio.duration || 1) * 1000;
  catSvg.animate(
    [{ transform: "none" }, { transform: "translateY(-8%) scale(0.96, 1.06)" }, { transform: "none" }],
    { duration: 320, easing: "ease-out" }
  );
  cat.querySelectorAll(".sound-waves").forEach((w) =>
    w.animate(
      [{ opacity: 0, transform: "translateX(0)" }, { opacity: 1, offset: 0.2 }, { opacity: 0, transform: "translateX(4px)" }],
      { duration: Math.max(500, ms), easing: "ease-out" }
    )
  );
}

cat.addEventListener("click", playCatSound);
cat.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault(); // spasi tidak ikut menggulir halaman
    playCatSound();
  }
});

// =========================================================
// OPENING: SALAM DARI KUCING
// mengintip dari tepi kiri -> melompat ke tengah -> melambai + balon salam -> melompat ke bawah,
// lapisan pembuka ikut turun -> kucing melompat naik ke atas foto (moveCat) dan tidur di sana.
// "Lewati" langsung ke lompatan ke bawah, dari posisi kucing saat itu.
// =========================================================
const opening = document.getElementById("opening");
// halaman di belakang tidak bisa di-scroll / di-tab selama pembuka tampil
const pageParts = document.querySelectorAll(".site-header, main, .site-footer, .to-top");
const pause = (ms) => new Promise((ok) => setTimeout(ok, ms));
const played = (anim) => new Promise((ok) => (anim.onfinish = ok)); // dibatalkan = tidak pernah lanjut
let leaving = false;

async function greet() {
  opening.querySelector(".opening-bubble").after(cat);
  if (reduceMotion) {
    cat.dataset.act = "wave"; // langsung di tengah
  } else {
    const { left, width } = cat.getBoundingClientRect();
    const peek = -(left + width * 0.38); // kepala & dada terlihat di tepi layar
    const enter = cat.animate(
      [{ transform: `translateX(${-left - width * 1.1}px)` }, { transform: `translateX(${peek}px)` }],
      { delay: 300, duration: 700, easing: "ease-out", fill: "both" }
    );
    catAnims = [enter];
    cat.dataset.act = "walk";
    await played(enter);
    cat.dataset.act = "jump"; // berdiri diam sejenak
    await pause(550);
    if (leaving) return;
    await played(leap(peek, 0, 180, innerHeight * 0.16));
    land("wave");
  }
  opening.classList.add("is-greeting"); // balon salam muncul
  await pause(3000); // waktu membaca: tetap sama walau animasi dikurangi
  closeOpening();
}

async function closeOpening() {
  if (leaving) return;
  leaving = true;
  opening.classList.remove("is-greeting");
  if (!reduceMotion) {
    const { e: x, f: y } = new DOMMatrix(getComputedStyle(cat).transform);
    const drop = innerHeight - cat.offsetTop + 20; // sampai seluruh badan di bawah layar
    catAnims.forEach((a) => a.cancel());
    catAnims = [];
    cat.style.translate = `${x}px ${drop}px`;
    leap(0, y - drop, 160, 90);
    await pause(450); // kucing di puncak lompatan: lapisan turun menyusulnya
  }
  opening.classList.add("closing");
  pageParts.forEach((el) => (el.inert = false));
  lockScroll(false);
  playIntro(); // animasi nama & foto di beranda
  if (!reduceMotion) await pause(1500); // foto sudah naik & diam: tempat mendaratnya pasti
  catGreeting = false;
  pickPerch(); // ke atas foto, atau ke section lain kalau pengunjung sudah scroll
  opening.hidden = true;
}

document.getElementById("opening-skip").addEventListener("click", closeOpening);
history.scrollRestoration = "manual"; // selalu mulai dari atas
window.scrollTo(0, 0);
pageParts.forEach((el) => (el.inert = true));
lockScroll(true);
opening.focus();
greet();
