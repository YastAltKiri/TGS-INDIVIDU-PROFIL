"""Tes salam pembuka: kucing masuk dari samping, menyapa di tengah, lalu pindah ke atas foto.

Jalankan dari folder proyek:
    python tests/test_opening.py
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


# x = jarak tengah kucing dari tengah layar; perch = jarak telapak kucing dari puncak foto
STATE = """() => {
    const c = document.getElementById('cat'), r = c.getBoundingClientRect();
    const photo = document.querySelector('.hero-portrait').getBoundingClientRect();
    return { act: c.dataset.act, parent: c.parentElement.id || c.parentElement.className,
             x: Math.round(r.left + r.width / 2 - innerWidth / 2),
             perch: Math.round(r.bottom - photo.top), side: Math.round(r.left + r.width / 2 - photo.left - photo.width / 2) };
}"""


def check_home(pg):
    pg.wait_for_selector("#opening", state="hidden", timeout=15000)
    pg.wait_for_function("document.getElementById('cat').parentElement.className === 'hero-portrait'", timeout=5000)
    pg.wait_for_timeout(700)
    s = pg.evaluate(STATE)
    check(s["act"] == "sleep" and abs(s["perch"] - 6) <= 2 and abs(s["side"]) <= 2, f"kucing tidur di puncak foto {s}")
    check(not pg.evaluate("document.querySelector('main').inert"), "halaman bisa disentuh lagi")
    op = pg.evaluate("getComputedStyle(document.querySelector('.hero-text > *')).opacity")
    check(op == "1", f"biodata (beranda) tampil, opacity={op}")
    pg.mouse.wheel(0, 1500)
    pg.wait_for_timeout(1500)
    check(pg.evaluate("scrollY") > 0, "halaman bisa di-scroll lagi")
    check(not pg.errors, f"tanpa error JS {pg.errors}")


def new_page(b, w, h, motion="no-preference", block_libs=False):
    pg = b.new_page(viewport={"width": w, "height": h}, reduced_motion=motion)
    pg.errors = []
    pg.on("pageerror", lambda e: pg.errors.append(str(e)))
    if block_libs:
        pg.route("**/vendor/*", lambda r: r.abort())
    return pg


with sync_playwright() as p:
    b = p.chromium.launch()
    for w, h, motion, cdn in [(390, 844, "no-preference", True), (1440, 900, "no-preference", True),
                              (390, 844, "reduce", True), (1440, 900, "no-preference", False)]:
        print(f"\n[{w}x{h}, animasi: {motion}, library: {cdn}]")
        pg = new_page(b, w, h, motion, block_libs=not cdn)
        sounds = []  # resource timing tidak mencatat file media, jadi pantau permintaan jaringan
        pg.on("request", lambda r: r.url.endswith(".mp3") and sounds.append(r.url.split("/")[-1]))
        pg.goto(URL, wait_until="domcontentloaded")
        s = pg.evaluate(STATE)
        if motion == "reduce":
            check(s["act"] == "wave" and abs(s["x"]) <= 2, f"tanpa animasi: langsung menyapa di tengah {s}")
        else:
            check(s["parent"] == "opening" and s["x"] < -w * 0.3, f"kucing masuk dari samping kiri {s}")
        check(pg.evaluate("document.querySelector('main').inert"), "halaman belakang tidak bisa disentuh (inert)")
        pg.mouse.wheel(0, 1500)
        pg.wait_for_selector("#opening.is-greeting", timeout=6000)
        pg.wait_for_timeout(700)
        s = pg.evaluate(STATE)
        check(s["act"] == "wave" and abs(s["x"]) <= 2, f"melambai di tengah layar {s}")
        r = pg.locator(".opening-bubble").bounding_box()
        check(r["x"] >= 0 and r["x"] + r["width"] <= w
              and pg.evaluate("getComputedStyle(document.querySelector('.opening-bubble')).opacity") == "1", "balon salam terbaca & muat di layar")
        check(pg.evaluate("scrollY") == 0, "halaman tidak ter-scroll selama pembuka")
        check(all(f"cat-sound-{k}.mp3" in sounds for k in range(1, 10)), "9 suara kucing diunduh selama pembuka")
        check_home(pg)
        pg.close()

    # Lewati bisa ditekan kapan saja: saat mengintip, saat melompat ke tengah, saat menyapa
    for when in [400, 1800, 3500]:
        print(f"\n[Lewati setelah {when} ms]")
        pg = new_page(b, 1440, 900)
        pg.goto(URL, wait_until="domcontentloaded")
        pg.wait_for_timeout(when)
        pg.locator("#opening-skip").click()
        pg.wait_for_selector("#opening", state="hidden", timeout=3000)
        check_home(pg)
        pg.close()

    # scroll sebelum kucing sampai di foto: ia langsung menyusul ke section yang dibaca
    print("\n[scroll segera setelah Lewati]")
    pg = new_page(b, 1440, 900)
    pg.goto(URL, wait_until="load")
    pg.locator("#opening-skip").click()
    pg.wait_for_function("!document.querySelector('main').inert")
    pg.evaluate("window.scrollTo(0, pageTop(document.querySelector('#tentang')) - innerHeight * 0.3)")
    pg.wait_for_timeout(3500)
    s = pg.evaluate(STATE)
    check(s["parent"] == "tentang" and s["act"] == "sit", f"kucing menyusul ke Tentang {s}")
    check(not pg.errors, f"tanpa error JS {pg.errors}")
    b.close()

print(f"\n{'SEMUA LULUS' if not failures else str(len(failures)) + ' GAGAL'}")
sys.exit(1 if failures else 0)
