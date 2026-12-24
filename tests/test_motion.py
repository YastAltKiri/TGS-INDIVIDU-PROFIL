"""Tes animasi: pemicu scroll di bawah galeri, geseran section, glitch judul, tumpukan kartu,
efek foto <-> kode, ikon terbang di beranda, dan mode tanpa animasi.

Jalankan dari folder proyek:
    python tests/test_motion.py
"""
import pathlib
import sys

from playwright.sync_api import sync_playwright

URL = (pathlib.Path(__file__).resolve().parent.parent / "index.html").as_uri()
failures = []


def check(cond, msg):
    print(("  ok    " if cond else "  GAGAL ") + msg)
    if not cond:
        failures.append(msg)


def open_page(b, w, h, block_libs=False, **kw):
    pg = b.new_page(viewport={"width": w, "height": h}, **kw)
    pg.errors = []
    pg.on("pageerror", lambda e: pg.errors.append(str(e)))
    pg.outside = []  # permintaan ke server lain
    pg.on("request", lambda r: r.url.startswith("http") and pg.outside.append(r.url))
    if block_libs:
        pg.route("**/vendor/*", lambda r: r.abort())
    pg.goto(URL, wait_until="load")
    pg.wait_for_timeout(500)
    pg.evaluate("void closeOpening()")  # aman juga kalau salam sudah selesai sendiri
    return pg


# berapa piksel kanvas efek hero yang terisi (-1 = kanvas tidak ada)
PAINTED = """() => {
    const c = document.querySelector('.avatar canvas');
    if (!c) return -1;
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    let n = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i] > 128) n++;
    return n;
}"""

# jarak (dalam % tinggi layar) antara tepi atas elemen dan tepi atas layar saat pemicunya menyala
START_AT = """(sel) => {
    const el = document.querySelector(sel);
    const st = ScrollTrigger.getAll().find((t) => t.trigger === el && t.vars.once);
    return Math.round((pageTop(el) - st.start) / innerHeight * 100);
}"""


def check_starts(pg, when):
    for sel in ["#proyek h2", "#kontak h2", "#kontak .section-desc"]:
        at = pg.evaluate(START_AT, sel)
        check(70 <= at <= 100, f"{when}: {sel} mulai saat ada di {at}% layar (bukan ribuan px lebih awal)")


# elemen isi yang tidak terlihat (opacity 0) di seluruh halaman
HIDDEN = """() => [...document.querySelectorAll('main h1, main h2, main h3, main p, main li, main img, .card, .site-footer p')]
    .filter((e) => { for (let x = e; x; x = x.parentElement) if (getComputedStyle(x).opacity < 0.9) return true; })
    .map((e) => e.className || e.tagName)"""

with sync_playwright() as p:
    # izin ini hanya supaya tes boleh membaca piksel kanvas dari file://; situsnya sendiri tidak pernah membacanya
    b = p.chromium.launch(args=["--allow-file-access-from-files"])

    print("\n[pemicu scroll & kartu, 1440x900]")
    pg = open_page(b, 1440, 900)
    pg.wait_for_timeout(1500)
    check_starts(pg, "awal")
    pg.set_viewport_size({"width": 800, "height": 900}); pg.wait_for_timeout(900)
    check(not pg.evaluate("document.getElementById('foto').classList.contains('h-scroll')"), "800px: galeri kembali vertikal")
    check_starts(pg, "800px")
    pg.set_viewport_size({"width": 1440, "height": 900}); pg.wait_for_timeout(900)
    check_starts(pg, "kembali ke 1440px")

    # section masuk dari samping dengan sudut siku, lalu tiba persis di tempatnya dengan sudut membulat semula
    slab = "(at) => { lenis.scrollTo(pageTop(document.querySelector('#keahlian')) - innerHeight * at, { immediate: true }); }"
    state = """() => { const e = document.querySelector('#keahlian'), c = getComputedStyle(e);
        return { x: Math.round(e.getBoundingClientRect().left), transform: c.transform, radius: c.borderTopLeftRadius }; }"""
    radius = "56px"  # --radius-slab di layar 1440px
    pg.evaluate(slab, 0.85); pg.wait_for_timeout(300)
    mid = pg.evaluate(state)
    check(abs(mid["x"]) > 50 and mid["radius"] == "0px", f"section di tengah geseran: menyamping & bersudut siku {mid}")
    pg.evaluate(slab, 0.05); pg.wait_for_timeout(300)
    end = pg.evaluate(state)
    check(end == {"x": 0, "transform": "none", "radius": radius}, f"section yang sudah tiba: tanpa sisa geseran, sudut {radius} {end}")

    # judul: glitch benar-benar jalan, lalu kembali jadi teks biasa tanpa sisa. Diulang sebentar saat disentuh mouse
    title = """() => { const e = document.querySelector('#keahlian h2');
        return [e.textContent, e.children.length, getComputedStyle(e).opacity]; }"""
    pg.wait_for_timeout(2500)
    check(pg.evaluate(title) == ["Keahlian", 0, "1"], f"judul setelah dibuka: teks asli, tanpa sisa glitch {pg.evaluate(title)}")
    pg.locator("#keahlian h2").hover(position={"x": 60, "y": 30})
    pg.wait_for_timeout(150)
    slices = pg.locator("#keahlian h2 .glitch[aria-hidden=true]").count()
    check(slices == 5, f"judul di-hover: glitch jalan ({slices} irisan, tersembunyi dari pembaca layar)")
    pg.wait_for_timeout(1000)
    check(pg.evaluate(title) == ["Keahlian", 0, "1"], "judul setelah hover: kembali teks biasa")

    # galeri: tanpa transform di induknya, jadi pin menempel tepat di pojok layar (juga setelah lompatan jauh)
    pg.evaluate("lenis.scrollTo(ScrollTrigger.getAll().find((t) => t.pin).start + 800, { immediate: true })")
    pg.wait_for_timeout(300)
    pin = pg.evaluate("""() => { const r = document.querySelector('.gallery-pin').getBoundingClientRect();
        return [Math.round(r.left), Math.round(r.top), getComputedStyle(document.querySelector('#foto')).transform]; }""")
    check(pin == [0, 0, "none"], f"galeri menempel tepat di layar {pin}")

    # kartu pertama tidak boleh melorot dari balik tumpukan saat tumpukan dilepas
    pg.evaluate("lenis.scrollTo(pageTop(document.querySelector('#kontak')) - innerHeight * 0.55, { immediate: true })")
    pg.wait_for_timeout(1500)
    tops = pg.evaluate("[...document.querySelectorAll('.card')].map((c) => Math.round(c.getBoundingClientRect().top))")
    check(max(tops) - min(tops) < 100, f"tepi atas ke-4 kartu tetap bertumpuk saat dilepas {tops}")
    check(not pg.errors, f"tanpa error JS {pg.errors}")
    pg.close()

    # elemen yang masuk dari samping tidak boleh melebarkan halaman (browser HP akan mengecilkan tampilannya)
    pg = open_page(b, 390, 844, has_touch=True, is_mobile=True)
    pg.evaluate("lenis.scrollTo(document.documentElement.scrollHeight, { duration: 2 })")
    pg.wait_for_timeout(2500)
    check(pg.evaluate("innerWidth") == 390, f"HP: halaman tidak lebih lebar dari layar ({pg.evaluate('innerWidth')}px)")
    pg.close()

    print("\n[jendela kereta di Perjalanan]")
    for w, h in [(1440, 900), (390, 844)]:
        pg = open_page(b, w, h)
        pg.wait_for_timeout(2500)
        for k, want in enumerate([0, 0.25, 0.65, 0.85, 1]):
            pg.evaluate("(k) => lenis.scrollTo(pageTop(document.querySelectorAll('.timeline-item')[k]) - innerHeight / 2 + 1, { immediate: true })", k)
            pg.wait_for_timeout(250)
            got = float(pg.evaluate("trip.style.getPropertyValue('--trip')") or 0)
            check(abs(got - want) < 0.02, f"{w}px: cerita {k + 1} di tengah layar = pemandangan {k + 1} ({got:.2f})")
        view = pg.evaluate("""() => { const t = trip.getBoundingClientRect(), i = [...trip.querySelectorAll('img')];
            return { terlihat: t.top >= 0 && t.bottom <= innerHeight, gambar: i.every((e) => e.naturalWidth > 0),
                     mentok: i.every((e) => Math.abs(e.getBoundingClientRect().right - trip.clientWidth - trip.clientLeft - t.left) < 2) }; }""")
        check(all(view.values()), f"{w}px: jendela ikut sampai akhir, semua lapisan termuat & berhenti di ujungnya {view}")
        check(pg.outside == [], f"{w}px: tidak ada permintaan ke server lain {pg.outside}")
        check(not pg.errors, f"tanpa error JS {pg.errors}")
        pg.close()

    print("\n[studio Keahlian, laptop proyek, email]")
    on = """() => ['.station', '.skill-row'].map((s) => [...document.querySelectorAll(s)].map((e) => +e.classList.contains('on')).join(''))"""
    for w, h in [(1440, 900), (900, 800), (390, 844)]:
        pg = open_page(b, w, h)
        pg.wait_for_timeout(2000)
        seen = []
        for y in range(0, 1500, 50):  # turun pelan dari studio mulai terlihat sampai lewat
            pg.evaluate("(y) => lenis.scrollTo(pageTop(studio) - innerHeight * 0.7 + y, { immediate: true })", y)
            pg.wait_for_timeout(40)
            now = pg.evaluate(on)
            if now not in seen: seen.append(now)
        want = [[s, s] for s in ("1000", "0100", "0010", "0001")]
        check(seen == want, f"{w}px: pos & keahlian menyala berurutan bersama {seen}")
        if w == 1440:
            pg.evaluate("lenis.scrollTo(pageTop(studio) - 100, { immediate: true })"); pg.wait_for_timeout(1500)
            pg.locator(".skill-row").nth(1).hover(); pg.wait_for_timeout(100)
            check(pg.evaluate(on) == want[1], "mouse memilih keahlian: posnya menyala")
            pg.mouse.move(5, 5); pg.wait_for_timeout(100)
            check(pg.evaluate(on) != want[1], "mouse pergi: kembali mengikuti scroll")
        pg.evaluate("lenis.scrollTo(pageTop(document.querySelector('.card')) - 100, { immediate: true })"); pg.wait_for_timeout(2600)
        check(pg.evaluate("document.querySelector('.laptop').style.getPropertyValue('--lid')") == "1", f"{w}px: laptop terbuka penuh")
        pair = pg.evaluate("""() => { const [l, h] = ['.laptop', '.phone'].map((s) => document.querySelector(s).getBoundingClientRect()), c = document.querySelector('.card-thumb').getBoundingClientRect();
            const t = getComputedStyle(document.querySelector('.card-thumb')), base = parseFloat(t.gridTemplateRows.split(' ')[1]);
            return Math.abs(h.bottom - base - l.bottom) < 2 && h.left > l.right && h.right < c.right && h.top > c.top && h.bottom < c.bottom && [...document.querySelectorAll('.card-thumb img')].length === 8 && document.querySelector('.phone img').naturalWidth === 390; }""")
        check(pair, f"{w}px: HP berdiri di samping laptop, di dalam kartunya")
        fit = pg.evaluate("""() => { const a = document.querySelector('.contact-email a'), r = document.createRange();
            r.selectNodeContents(a); return r.getBoundingClientRect().width / a.clientWidth; }""")
        check(0.88 < fit <= 1, f"{w}px: email memenuhi satu baris tanpa meluber ({fit:.2f})")
        check(not pg.errors, f"tanpa error JS {pg.errors}")
        pg.close()
    ctx = b.new_context(permissions=["clipboard-read", "clipboard-write"])
    pg = ctx.new_page()
    pg.goto(URL); pg.evaluate("void closeOpening()"); pg.wait_for_timeout(1500)
    pg.locator(".copy").click()
    pg.wait_for_function("document.querySelector('.copy').textContent === 'Email tersalin'", timeout=3000)
    check(pg.evaluate("navigator.clipboard.readText()") == "riastdwisanditya@gmail.com", "tombol salin mengisi papan klip")
    ctx.close()

    print("\n[loading antar section yang jauh]")
    for w, h in [(1440, 900), (390, 844)]:
        pg = open_page(b, w, h)
        pg.wait_for_timeout(3000)
        closed = "document.getElementById('gate').classList.contains('closed')"
        go = "(id) => document.querySelector(`#menu a[href='#${id}']`).click()"
        pg.evaluate(go, "tentang"); pg.wait_for_timeout(200)
        check(not pg.evaluate(closed), f"{w}px: tujuan dekat = scroll biasa tanpa loading")
        pg.wait_for_timeout(1500)
        for sid in ["kontak", "beranda"]:  # turun jauh, lalu kembali ke atas lewat logo
            pg.evaluate("document.querySelector('.logo').click()" if sid == "beranda" else go, sid)
            pg.wait_for_timeout(800)
            mid = pg.evaluate("""() => { const [a, z] = [...document.querySelectorAll('.gate-panel')].map((e) => e.getBoundingClientRect());
                return { tertutup: a.left <= 0 && z.right >= innerWidth && a.right >= z.left, nama: document.querySelector('.gate-name').textContent }; }""")
            # dikirim dari dalam halaman: roda sungguhan bisa baru diproses setelah panel terbuka jika komputernya sibuk
            blocked = pg.evaluate("!document.body.dispatchEvent(new WheelEvent('wheel', { deltaY: 600, bubbles: true, cancelable: true }))")
            check(blocked, f"{w}px: roda mouse tidak memutus perjalanan")
            check(mid == {"tertutup": True, "nama": sid}, f"{w}px: layar tertutup dari dua sisi {mid}")
            pg.wait_for_function(f"!{closed}", timeout=3000)
            top = pg.evaluate("(id) => Math.round(document.getElementById(id).getBoundingClientRect().top)", sid)
            check(abs(top) < 5 and pg.locator(".gate-percent").text_content() == "100%", f"{w}px: terbuka tepat di #{sid} (top={top})")
            pg.wait_for_timeout(900)
            check(not pg.locator("#gate").is_visible(), f"{w}px: panel hilang sesudahnya")
        check(not pg.errors, f"tanpa error JS {pg.errors}")
        pg.close()

    print("\n[ikon terbang di beranda]")
    pg = open_page(b, 1440, 900)
    pg.wait_for_timeout(800)
    states = "() => [...new Set([...document.querySelectorAll('.hero-icon')].map((i) => i.getAnimations().map((a) => a.playState).join()))].join()"
    spot = "() => document.querySelector('.hero-icon').getBoundingClientRect().left"
    x0 = pg.evaluate(spot); pg.wait_for_timeout(1000); x1 = pg.evaluate(spot)
    check(pg.evaluate(states) == "running" and x0 != x1, f"semua ikon terbang ({x0:.0f}px -> {x1:.0f}px)")
    pg.evaluate("lenis.scrollTo(3000, { immediate: true })"); pg.wait_for_timeout(500)
    check(pg.evaluate(states) == "paused", "berhenti saat beranda di luar layar")
    check(not pg.errors, f"tanpa error JS {pg.errors}")
    pg.close()

    print("\n[efek foto <-> kode]")
    pg = open_page(b, 1440, 900)
    pg.wait_for_timeout(7000)  # pembukaan + putar otomatis selesai
    check(pg.evaluate(PAINTED) == 0, "setelah pembukaan, kanvas bersih lagi")
    first = pg.evaluate("(() => { const c = getComputedStyle(document.querySelector('#tentang')); return [c.transform, c.borderTopLeftRadius]; })()")
    check(first == ["none", "56px"], f"section pertama sudah rapi setelah pembukaan {first}")
    box = pg.locator(".avatar").bounding_box()
    for k in range(20):
        pg.mouse.move(box["x"] + box["width"] * (0.2 + k * 0.03), box["y"] + box["height"] * 0.4)
        pg.wait_for_timeout(20)
    drawn = pg.evaluate(PAINTED)
    check(drawn > 2000, f"kursor membuka gambar kode ({drawn} piksel)")
    pg.wait_for_timeout(2500)
    check(pg.evaluate(PAINTED) == 0, "gambar kode menyusut habis setelah kursor berhenti")
    check(not pg.errors, f"tanpa error JS {pg.errors}")
    pg.close()

    print("\n[efek foto <-> kode di galeri yang diperbesar]")
    painted_lb = PAINTED.replace(".avatar canvas", ".lightbox-photo canvas")
    for w, h in [(1440, 900), (390, 844)]:
        pg = open_page(b, w, h)
        pg.wait_for_timeout(2500)
        for n in [0, 2]:  # foto mendatar & foto lain, dibuka bergantian
            pg.evaluate("(n) => openLightbox(document.querySelectorAll('.photo')[n])", n)
            pg.wait_for_timeout(1700)
            check(pg.evaluate(painted_lb) > 2000, f"{w}px foto {n + 1}: efek main sendiri sekali")
            same = pg.evaluate("""() => { const [i, c] = ['img', 'canvas'].map((t) => document.querySelector('.lightbox-photo ' + t).getBoundingClientRect());
                return Math.abs(i.width - c.width) < 1 && Math.abs(i.height - c.height) < 1 && document.querySelectorAll('.lightbox-photo canvas').length === 1; }""")
            check(same, f"{w}px foto {n + 1}: satu kanvas, pas seukuran foto")
            pg.wait_for_timeout(3500)
            check(pg.evaluate(painted_lb) == 0, f"{w}px foto {n + 1}: bersih lagi")
            box = pg.locator("#lightbox-img").bounding_box()
            for k in range(15):
                pg.mouse.move(box["x"] + box["width"] * (0.3 + k * 0.02), box["y"] + box["height"] * 0.5)
                pg.wait_for_timeout(20)
            check(pg.evaluate(painted_lb) > 2000, f"{w}px foto {n + 1}: kursor membuka gambar kode")
            pg.keyboard.press("Escape")
            check(pg.evaluate(painted_lb) == -1, f"{w}px foto {n + 1}: dibuang saat ditutup")
        check(not pg.errors, f"tanpa error JS {pg.errors}")
        pg.close()

    print("\n[animasi dikurangi]")
    pg = open_page(b, 1440, 900, reduced_motion="reduce")
    pg.wait_for_timeout(800)
    box = pg.locator(".avatar").bounding_box()
    pg.mouse.move(box["x"] + 100, box["y"] + 200); pg.mouse.move(box["x"] + 200, box["y"] + 250)
    pg.wait_for_timeout(300)
    check(pg.evaluate(PAINTED) == -1, "tidak ada kanvas efek")
    icons = pg.evaluate("[...document.querySelectorAll('.hero-icon')].map((i) => [i.getAnimations().length, i.getBoundingClientRect().left > 0])")
    check(all(i == [0, True] for i in icons), f"{len(icons)} ikon beranda diam di posisinya")
    check(pg.evaluate("lenis === null && ScrollTrigger.getAll().length === 0"), "tanpa Lenis & pemicu GSAP")
    check(pg.evaluate(HIDDEN) == [], f"semua isi terlihat {pg.evaluate(HIDDEN)}")
    slabs = pg.evaluate("[...document.querySelectorAll('.slab')].map((e) => [getComputedStyle(e).transform, getComputedStyle(e).borderTopLeftRadius].join(' '))")
    check(set(slabs) == {"none 56px"}, f"section diam dengan sudut membulat {set(slabs)}")
    pg.evaluate("openLightbox(document.querySelector('.photo'))"); pg.wait_for_timeout(500)
    check(pg.evaluate(painted_lb) == -1, "galeri diperbesar: foto biasa tanpa efek")
    check(not pg.errors, f"tanpa error JS {pg.errors}")
    pg.close()

    print("\n[library gagal dimuat]")
    pg = open_page(b, 1440, 900, block_libs=True)
    pg.wait_for_timeout(1500)
    check(pg.evaluate(HIDDEN) == [], f"semua isi terlihat {pg.evaluate(HIDDEN)}")
    check(not pg.errors, f"tanpa error JS {pg.errors}")
    pg.close()
    b.close()

print(f"\n{'SEMUA LULUS' if not failures else str(len(failures)) + ' GAGAL'}")
sys.exit(1 if failures else 0)
