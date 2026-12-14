// =========================================================
// PENGATURAN DASAR
// =========================================================

// true jika pengguna meminta animasi dikurangi (pengaturan sistem)
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// library dari CDN (GSAP, ScrollTrigger, Lenis). Kalau gagal dimuat,
// halaman tetap jalan: semua konten tampil tanpa animasi scroll.
const hasGsap = typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined";
const motionOn = hasGsap && !reduceMotion;

// animasi pembukaan hero; diisi di bagian GSAP, dijalankan setelah minigame selesai
let playIntro = () => {};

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
    if (lenis) {
      lenis.scrollTo(target, { duration: 1.4 });
    } else {
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    }
  });
});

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

  // ---- 1. pembukaan hero: huruf nama naik dari balik garis ----
  // paused: menunggu minigame blackjack selesai (lihat bagian OPENING di bawah)
  const intro = gsap.timeline({ paused: true, defaults: { ease, duration: 1.4 } });
  playIntro = () => intro.play();
  intro
    .from(".hero-name .line > span", { yPercent: 110, stagger: 0.12 })
    .from(".hero-portrait .avatar", { clipPath: "inset(100% 0 0 0 round 999px 999px 20px 20px)", duration: 1.6 }, 0.2)
    .from(".hero-portrait .avatar img", { scale: 1.3, duration: 2 }, 0.2)
    .from(".signature", { opacity: 0, x: -40, rotate: -25, duration: 1.2 }, 0.9)
    .from(".hello", { opacity: 0, y: 30 }, 0.4)
    .from(".hero-text > *", { opacity: 0, y: 30, stagger: 0.08 }, 0.6);

  // ---- 2. hero ikut scroll: nama naik, foto bergeser pelan (parallax) ----
  gsap.to(".hero-name", {
    yPercent: -25, ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
  });
  gsap.to(".hero-portrait", {
    yPercent: 18, ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
  });

  // ---- 3. judul section: muncul dengan "tirai" dari bawah ----
  gsap.utils.toArray("main h2").forEach((h2) => {
    gsap.from(h2, {
      clipPath: "inset(0 0 100% 0)", y: 60, duration: 1.2, ease,
      scrollTrigger: { trigger: h2, start: "top 95%" }, // 95%: judul yang baru masuk layar langsung muncul
    });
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

  // ---- 5. elemen lain: naik & muncul saat masuk layar ----
  const rise = (targets, trigger, stagger = 0.08) =>
    gsap.from(targets, {
      opacity: 0, y: 50, duration: 1.1, ease, stagger,
      scrollTrigger: { trigger, start: "top 85%" },
    });

  rise(".about-text, .bio-list li", ".about-grid", 0.06);
  gsap.utils.toArray(".skill-row").forEach((row) => rise(row, row));
  rise(".learning", ".learning");
  gsap.utils.toArray(".timeline-item").forEach((item) => rise(item, item));
  rise(".contact-list li", ".contact-list", 0.1);
  rise(".topic-line", ".topic-line");

  // garis timeline "tergambar" mengikuti scroll
  gsap.fromTo(".timeline", { "--line": 0 }, {
    "--line": 1, ease: "none",
    scrollTrigger: { trigger: ".timeline", start: "top 70%", end: "bottom 60%", scrub: true },
  });

  // ---- 6. galeri horizontal (layar lebar saja) ----
  const mm = gsap.matchMedia();
  mm.add("(min-width: 900px)", () => {
    const section = document.getElementById("foto");
    const gallery = document.getElementById("gallery");
    section.classList.add("h-scroll");

    const distance = () => gallery.scrollWidth - window.innerWidth;
    gsap.to(gallery, {
      x: () => -distance(), ease: "none",
      scrollTrigger: {
        trigger: section.querySelector(".gallery-pin"),
        start: "top top",
        end: () => "+=" + distance(),
        pin: true, scrub: 1, invalidateOnRefresh: true,
      },
    });

    return () => section.classList.remove("h-scroll"); // dibersihkan saat layar mengecil
  });
  mm.add("(max-width: 899px)", () => {
    gsap.utils.toArray(".gallery figure").forEach((fig) => rise(fig, fig));
  });

  // ---- 7. kartu proyek: kartu lama mengecil saat kartu baru menumpuknya ----
  // (sama dengan syarat CSS kartu menempel; di layar kecil kartu tersusun biasa)
  mm.add("(min-width: 900px) and (min-height: 700px)", () => {
    const cards = gsap.utils.toArray(".card");
    cards.forEach((card, i) => {
      const next = cards[i + 1];
      if (!next) return;
      // fromTo + brightness(1) eksplisit: tween dari "none" membuat kartu jadi gelap keruh
      gsap.fromTo(card, { scale: 1, filter: "brightness(1)" }, {
        scale: 0.92, filter: "brightness(0.85)", ease: "none", immediateRender: false,
        scrollTrigger: { trigger: next, start: "top bottom", end: "top 30%", scrub: true },
      });
    });
  });

  // ---- 8. tanda tangan footer naik ----
  gsap.from(".footer-sign", {
    yPercent: 40, opacity: 0, duration: 1.4, ease,
    scrollTrigger: { trigger: ".site-footer", start: "top 90%" },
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
let lastFocus = null;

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
}

function closeLightbox() {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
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
// OPENING: MINIGAME BLACKJACK
// Aturan: dapatkan nilai sedekat mungkin ke 21 tanpa lewat.
// A = 1 atau 11, J/Q/K = 10. Bandar mengambil kartu sampai nilainya >= 17.
// Menang, kalah, atau seri -> lapisan tergulung ke atas -> biodata tampil.
// =========================================================
const SUITS = ["♠", "♥", "♦", "♣"];
const RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];

// dek 52 kartu yang sudah dikocok (Fisher-Yates)
function newDeck() {
  const deck = [];
  SUITS.forEach((s) => RANKS.forEach((r) => deck.push({ r, s })));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// nilai satu tangan; As dihitung 11, lalu turun jadi 1 jika total lewat 21
function handValue(hand) {
  let total = 0;
  let aces = 0;
  hand.forEach(({ r }) => {
    if (r === "A") { total += 11; aces++; }
    else total += ["J", "Q", "K"].includes(r) ? 10 : Number(r);
  });
  while (total > 21 && aces > 0) { total -= 10; aces--; }
  return total;
}

// hasil dari sudut pandang pemain: "menang" | "kalah" | "seri"
function decide(player, dealer) {
  if (player > 21) return "kalah";
  if (dealer > 21 || player > dealer) return "menang";
  return player < dealer ? "kalah" : "seri";
}

const opening = document.getElementById("opening");
const bj = {
  hit: document.getElementById("bj-hit"),
  stand: document.getElementById("bj-stand"),
  skip: document.getElementById("bj-skip"),
  result: document.getElementById("bj-result"),
  playerCards: document.getElementById("player-cards"),
  dealerCards: document.getElementById("dealer-cards"),
  playerScore: document.getElementById("player-score"),
  dealerScore: document.getElementById("dealer-score"),
};
let deck, player, dealer, dealerHidden, finished;
const wait = (ms) => new Promise((ok) => setTimeout(ok, reduceMotion ? 0 : ms));

// bunyi kartu (sound/card.mp3) tiap kartu dibagikan/dibuka; pembagian awal sebelum ada klik
// biasanya diblokir browser (autoplay) -> diam saja, tidak error.
// Semua <audio> dibuat setelah "load": elemen media yang dibuat lebih awal menahan event load.
let cardSound;
addEventListener("load", () => (cardSound = new Audio("sound/card.mp3")));
function playCardSound() {
  if (!cardSound) return;
  cardSound.currentTime = 0;
  cardSound.play().catch(() => {});
}

// gambar kartu baru saja (kartu lama tidak digambar ulang, supaya animasinya tidak terulang)
function renderHand(el, hand, hideSecond) {
  hand.forEach((c, i) => {
    let node = el.children[i];
    const hidden = hideSecond && i === 1;
    if (!node) {
      node = document.createElement("div");
      el.append(node);
    } else if (node.classList.contains("back") && !hidden) {
      node.classList.add("flip"); // kartu tertutup dibuka
    } else {
      return;
    }
    playCardSound();
    node.className = node.className.includes("flip") ? "pcard flip" : "pcard";
    if (hidden) {
      node.classList.add("back");
      node.setAttribute("aria-label", "kartu tertutup");
      node.innerHTML = "";
    } else {
      if (c.s === "♥" || c.s === "♦") node.classList.add("red");
      node.setAttribute("aria-label", `${c.r} ${c.s}`);
      node.innerHTML = `<span class="pcard-rank">${c.r}</span><span class="pcard-suit">${c.s}</span>`;
    }
    node.setAttribute("role", "img");
  });
}

function render() {
  renderHand(bj.playerCards, player, false);
  renderHand(bj.dealerCards, dealer, dealerHidden);
  bj.playerScore.textContent = handValue(player);
  bj.dealerScore.textContent = dealerHidden ? "" : handValue(dealer);
}

async function finish(message) {
  finished = true;
  bj.hit.disabled = bj.stand.disabled = true;
  bj.result.textContent = message;
  // waktu membaca hasil: tetap 1.8 detik walau animasi dikurangi (ini bukan animasi)
  await new Promise((ok) => setTimeout(ok, 1800));
  closeOpening();
}

const MESSAGES = { menang: "Kamu menang! Selamat datang.", kalah: "Bandar menang. Tetap selamat datang!", seri: "Seri! Selamat datang." };

// bandar membuka kartu, lalu mengambil kartu sampai >= 17
async function dealerTurn() {
  bj.hit.disabled = bj.stand.disabled = true;
  dealerHidden = false;
  render();
  while (handValue(dealer) < 17) {
    await wait(650);
    dealer.push(deck.pop());
    render();
  }
  await wait(400);
  finish(MESSAGES[decide(handValue(player), handValue(dealer))]);
}

function startGame() {
  deck = newDeck();
  player = [deck.pop(), deck.pop()];
  dealer = [deck.pop(), deck.pop()];
  dealerHidden = true;
  finished = false;
  render();

  // blackjack langsung (21 dari 2 kartu)
  if (handValue(player) === 21) {
    dealerHidden = false;
    render();
    finish(handValue(dealer) === 21 ? MESSAGES.seri : "Blackjack! Kamu menang!");
  }
}

bj.hit.addEventListener("click", () => {
  if (finished) return;
  player.push(deck.pop());
  render();
  const total = handValue(player);
  if (total > 21) {
    dealerHidden = false;
    render();
    finish("Lewat 21. Bandar menang, tetap selamat datang!");
  } else if (total === 21) {
    dealerTurn(); // 21: otomatis berhenti
  }
});

bj.stand.addEventListener("click", () => {
  if (!finished) dealerTurn();
});

bj.skip.addEventListener("click", () => {
  finished = true;
  closeOpening();
});

// halaman di belakang tidak bisa di-scroll / di-tab selama minigame terbuka
const pageParts = document.querySelectorAll(".site-header, main, .site-footer, .to-top");

function closeOpening() {
  if (opening.classList.contains("closing")) return;
  opening.classList.add("closing"); // tergulung ke atas (CSS clip-path)
  pageParts.forEach((el) => (el.inert = false));
  lockScroll(false);
  playIntro(); // animasi nama & foto di beranda
  setTimeout(() => (opening.hidden = true), reduceMotion ? 0 : 1000);
}

history.scrollRestoration = "manual"; // selalu mulai dari atas
window.scrollTo(0, 0);
pageParts.forEach((el) => (el.inert = true));
lockScroll(true);
startGame();
bj.hit.focus();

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

let catAt = 0;
let catAnim = null; // animasi lompat / mendarat yang sedang jalan

function moveCat(i) {
  if (i === catAt) return;
  catAt = i;
  const p = catPerches[i];
  const first = cat.getBoundingClientRect(); // posisi sekarang, termasuk jika sedang melompat
  if (catAnim) catAnim.cancel();
  cat.classList.remove("is-flying");
  cat.style.cssText = "";
  p.el.append(cat);
  cat.classList.remove("side-left", "side-right", "face-left");
  if (p.side) cat.classList.add("side-" + p.side);

  if (reduceMotion) {
    cat.dataset.act = p.act; // tanpa animasi: langsung pindah
    return;
  }

  const last = cat.getBoundingClientRect();
  const dx = first.left - last.left;
  // mulai dari posisi terakhir; kalau posisi itu sudah di luar layar, mulai tepat di tepi layar
  // pada sisi yang sama (dari bawah saat naik, dari atas saat turun) supaya lompatannya terlihat utuh
  const vh = window.innerHeight;
  const startTop = Math.max(-first.height - 10, Math.min(vh + 10, first.top));
  const dy = startTop - last.top;
  // puncak lengkungan: lebih awal saat turun, lebih akhir saat naik
  const at = 0.12 + (dy < 0 ? 0.3 : 0.7) * 0.78;
  const peak = Math.min(dy, 0) - 70;
  const from = `translate(${dx}px, ${dy}px)`;
  cat.dataset.act = "jump";
  cat.classList.toggle("face-left", dx > 0);
  // selama melayang kucing pindah ke <body> di layer paling atas: hero & footer memakai
  // overflow:hidden, jadi kucing yang masih di dalamnya terpotong saat berada di luar batasnya
  cat.style.cssText =
    `left:${last.left + window.scrollX}px; top:${last.top + window.scrollY}px; right:auto; bottom:auto; translate:none;`;
  cat.classList.add("is-flying");
  document.body.append(cat);
  catAnim = cat.animate(
    [
      { transform: `${from} scale(1, 1)`, easing: "ease-in" },
      { transform: `${from} scale(1.14, 0.82)`, offset: 0.12, easing: "ease-out" },   // ancang-ancang
      { transform: `translate(${dx * (1 - at)}px, ${peak}px) scale(0.92, 1.1)`, offset: at, easing: "ease-in" }, // melayang
      { transform: "translate(0, 0) scale(1.16, 0.8)", offset: 0.9, easing: "ease-out" }, // mendarat
      { transform: "translate(0, 0) scale(1, 1)" },
    ],
    { duration: 520 + Math.min(Math.hypot(dx, dy), 700) * 0.45 } // jarak dekat = lompatan singkat
  );
  catAnim.onfinish = () => {
    cat.classList.remove("is-flying", "face-left");
    cat.style.cssText = "";
    p.el.append(cat); // kembali ke tempat duduknya
    cat.dataset.act = p.act;
    // pantulan kecil menutupi pergantian pose (berdiri -> duduk/tidur)
    catAnim = cat.animate(
      [{ transform: "scale(1.08, 0.92)" }, { transform: "scale(1, 1)" }],
      { duration: 240, easing: "ease-out" }
    );
    catAnim.onfinish = () => (catAnim = null);
  };
}

// posisi tiap section disimpan, jadi saat scroll tidak perlu mengukur layout tiap frame.
// diukur ulang saat tinggi halaman berubah (gambar dimuat, pin galeri GSAP, resize)
const catTops = [];    // tepi atas pemicu (section) tiap tempat
const catAnchors = []; // tepi atas tempat kucing duduk (foto beranda, section, garis footer)
let catTick = false;

function measurePerches() {
  catPerches.forEach((p, k) => {
    catTops[k] = p.trig.getBoundingClientRect().top + window.scrollY;
    catAnchors[k] = p.el.getBoundingClientRect().top + window.scrollY;
  });
  queuePerch();
}

// pilih section terakhir yang tepi atasnya sudah melewati 60% tinggi layar
function pickPerch() {
  catTick = false;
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

// kucing di luar layar: animasinya dijeda (lihat .cat.is-off di CSS)
new IntersectionObserver(([e]) => cat.classList.toggle("is-off", !e.isIntersecting), { rootMargin: "100px" }).observe(cat);

// =========================================================
// SUARA KUCING: tekan kucing -> salah satu dari 9 suara (sound/cat-sound-N.mp3)
// 1-6 meong, 7-9 dengkur (potongan satu rekaman purring). Semua sudah dipotong
// dan disamakan kerasnya; dengkur sengaja sedikit lebih pelan.
// =========================================================
const CAT_SOUND_COUNT = 9;
// elemen <audio>; diunduh (total ~190 KB) begitu halaman selesai dimuat, selagi minigame
// pembuka masih dimainkan, supaya tekanan pertama pada kucing tidak telat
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
  cat.querySelector("svg").animate(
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
