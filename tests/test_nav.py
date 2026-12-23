"""Tes navigasi (menu mobile + menu desktop).

Jalankan dari folder proyek:
    python tests/test_nav.py
Butuh: pip install playwright && python -m playwright install chromium
"""
import pathlib
import sys

from playwright.sync_api import sync_playwright

URL = (pathlib.Path(__file__).resolve().parent.parent / "index.html").as_uri()
SECTIONS = ["tentang", "keahlian", "perjalanan", "foto", "proyek", "kontak"]
failures = []


def check(cond, msg):
    print(("  ok    " if cond else "  GAGAL ") + msg)
    if not cond:
        failures.append(msg)


def section_top(pg, sid):
    return pg.evaluate(f"document.getElementById('{sid}').getBoundingClientRect().top")


def is_open(pg):
    return pg.evaluate("document.getElementById('menu').classList.contains('open')")


def open_page(b, w, h, **kw):
    pg = b.new_page(viewport={"width": w, "height": h}, **kw)
    pg.errors = []
    pg.on("pageerror", lambda e: pg.errors.append(str(e)))
    pg.goto(URL, wait_until="networkidle")
    pg.wait_for_timeout(500)
    pg.evaluate("void closeOpening()")  # aman juga kalau salam sudah selesai sendiri
    pg.wait_for_timeout(1500)
    return pg


with sync_playwright() as p:
    b = p.chromium.launch()

    for motion in ["no-preference", "reduce"]:
        print(f"\n[HP 390x844, animasi: {motion}]")
        pg = open_page(b, 390, 844, has_touch=True, is_mobile=True, reduced_motion=motion)

        for sid in SECTIONS:
            pg.locator(".nav-toggle").tap()
            pg.wait_for_timeout(800)
            check(is_open(pg), f"menu terbuka (sebelum ke #{sid})")
            pg.locator(f'#menu a[href="#{sid}"]').tap()
            pg.wait_for_timeout(2200)
            top = section_top(pg, sid)
            check(not is_open(pg) and abs(top) < 5, f"link #{sid}: menu tertutup & section di atas layar (top={top:.0f})")

        # tutup dengan tombol & Esc; halaman tidak bergeser selama menu terbuka
        y = pg.evaluate("scrollY")
        pg.locator(".nav-toggle").tap(); pg.wait_for_timeout(600)
        pg.mouse.wheel(0, 800); pg.wait_for_timeout(600)
        check(pg.evaluate("scrollY") == y, "halaman terkunci selama menu terbuka")
        pg.locator(".nav-toggle").tap(); pg.wait_for_timeout(800)
        check(not is_open(pg), "tombol Menu menutup menu")
        pg.locator(".nav-toggle").tap(); pg.wait_for_timeout(600)
        pg.keyboard.press("Escape"); pg.wait_for_timeout(800)
        check(not is_open(pg), "Esc menutup menu")
        check(pg.locator(".nav-toggle").get_attribute("aria-expanded") == "false", "aria-expanded kembali false")
        check(not pg.errors, f"tanpa error JS {pg.errors}")
        pg.close()

    print("\n[Desktop 1440x900]")
    pg = open_page(b, 1440, 900)
    check(not pg.locator(".nav-toggle").is_visible(), "tombol Menu tersembunyi di desktop")
    for sid in SECTIONS:
        pg.evaluate("scrollTo(0,0)")  # header terlihat lagi di atas
        pg.wait_for_timeout(600)
        pg.locator(f'.nav a[href="#{sid}"]').click()
        pg.wait_for_timeout(2200)
        top = section_top(pg, sid)
        check(abs(top) < 5, f"link #{sid} sampai (top={top:.0f})")
    check(not pg.errors, f"tanpa error JS {pg.errors}")
    b.close()

print(f"\n{'SEMUA LULUS' if not failures else str(len(failures)) + ' GAGAL'}")
sys.exit(1 if failures else 0)
