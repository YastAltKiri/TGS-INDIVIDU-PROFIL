"""Tes pet kucing: pindah ke section yang dibaca + kegiatan yang benar.

Jalankan dari folder proyek:
    python tests/test_cat.py
"""
import pathlib
import sys

from playwright.sync_api import sync_playwright

URL = (pathlib.Path(__file__).resolve().parent.parent / "index.html").as_uri()
# (selector induk kucing, kegiatan) sesuai urutan catPerches di script.js
EXPECT = [
    ("#tentang", "sit"), ("#keahlian", "play"), ("#perjalanan", "walk"),
    ("#foto", "photo"), ("#proyek", "code"), ("#kontak", "wave"),
]
failures = []


def check(cond, msg):
    print(("  ok    " if cond else "  GAGAL ") + msg)
    if not cond:
        failures.append(msg)


def cat_state(pg):
    return pg.evaluate("""() => {
        const c = document.getElementById('cat');
        return { parent: c.parentElement.id || c.parentElement.className, act: c.dataset.act };
    }""")


with sync_playwright() as p:
    b = p.chromium.launch()
    for w, h in [(1440, 900), (390, 844)]:
        print(f"[{w}x{h}]")
        pg = b.new_page(viewport={"width": w, "height": h})
        errors = []
        pg.on("pageerror", lambda e: errors.append(str(e)))
        pg.goto(URL, wait_until="networkidle")
        pg.evaluate("void closeOpening()")  # aman juga kalau salam sudah selesai sendiri
        pg.wait_for_timeout(3500)  # turun dari pembuka, lalu melompat ke atas foto

        s = cat_state(pg)
        check(s["parent"] == "hero-portrait" and s["act"] == "sleep", f"awal tidur di foto beranda {s}")

        def put_top(sel, frac):
            # letakkan tepi atas section di posisi frac tinggi layar
            pg.evaluate(f"""() => {{
                const t = document.querySelector('{sel}').getBoundingClientRect().top + scrollY;
                window.scrollTo(0, t - innerHeight * {frac});
            }}""")

        for sel, act in EXPECT:
            put_top(sel, 0.3)
            pg.wait_for_timeout(1400)  # lompat 0.8s + scroll halus
            s = cat_state(pg)
            check(s["parent"] == sel[1:] and s["act"] == act, f"{sel} -> {act} {s}")

        pg.evaluate("window.scrollTo(0, document.documentElement.scrollHeight)")
        pg.wait_for_timeout(150)
        fly = pg.evaluate("""() => {
            const c = document.getElementById('cat');
            return { parent: c.parentElement.tagName, z: getComputedStyle(c).zIndex,
                     top: c.getBoundingClientRect().top,
                     footer: document.querySelector('.site-footer').getBoundingClientRect().top };
        }""")
        # sebelumnya kucing sudah di dalam footer (overflow:hidden) dan terpotong selama di luar footer
        check(fly["parent"] == "BODY" and fly["z"] == "70", f"melayang di layer paling atas {fly}")
        pg.wait_for_timeout(1250)
        s = cat_state(pg)
        check("footer-row" in s["parent"] and s["act"] == "sleep", f"footer -> sleep {s}")

        # --- scroll NAIK: kembali ke kontak dulu ---
        put_top("#kontak", 0.3)
        pg.wait_for_timeout(1400)
        # tengah section proyek (tepi atas proyek di luar layar): kucing menunggu di kontak
        pg.evaluate("""() => {
            const r = document.querySelector('#proyek').getBoundingClientRect();
            window.scrollTo(0, r.top + scrollY + r.height / 2 - innerHeight / 2);
        }""")
        pg.wait_for_timeout(600)
        s = cat_state(pg)
        check(s["parent"] == "kontak", f"naik: menunggu selama tempat tujuan belum terlihat {s}")
        # tepi atas proyek terlihat: kucing melompat naik DARI BAWAH
        put_top("#proyek", 0.3)
        pg.wait_for_timeout(120)
        mid = pg.evaluate("document.getElementById('cat').getBoundingClientRect().top")
        pg.wait_for_timeout(1300)
        end = pg.evaluate("document.getElementById('cat').getBoundingClientRect().top")
        s = cat_state(pg)
        check(s["parent"] == "proyek" and s["act"] == "code", f"naik: pindah ke proyek {s}")
        check(mid > end, f"naik: lompatan datang dari bawah (awal {mid:.0f} > akhir {end:.0f})")

        pg.evaluate("window.scrollTo(0, 0)")
        pg.wait_for_timeout(1600)
        s = cat_state(pg)
        check(s["parent"] == "hero-portrait" and s["act"] == "sleep", f"kembali ke atas -> tidur lagi {s}")
        # --- suara kucing: 9 file audio bisa dimuat dengan durasi wajar ---
        durs = pg.evaluate("""async () => Promise.all(
            Array.from({ length: CAT_SOUND_COUNT }, (_, k) => new Promise((ok) => {
                const a = new Audio(`sound/cat-sound-${k + 1}.mp3`);
                a.onloadedmetadata = () => ok(a.duration);
                a.onerror = () => ok(-1);
            })))""")
        check(len(durs) == 9, f"ada 9 suara ({len(durs)})")
        check(all(0.5 < d < 3 for d in durs), f"semua termuat, 0.5-3 detik {[round(d, 2) for d in durs]}")

        # tekan 9x (klik mouse + keyboard): kesembilan suara keluar tanpa ada yang terulang
        heard = []
        pg.locator("#cat .pose-sleep").click()
        heard.append(pg.evaluate("document.getElementById('cat').dataset.sound"))
        for _ in range(8):
            pg.locator("#cat").press("Enter")
            heard.append(pg.evaluate("document.getElementById('cat').dataset.sound"))
        check(sorted(heard, key=int) == [str(k) for k in range(1, 10)], f"9 tekan = 9 suara berbeda {heard}")
        check(not errors, f"tanpa error JS {errors}")
        pg.close()
    b.close()

print("\nSEMUA LULUS" if not failures else f"\n{len(failures)} GAGAL")
sys.exit(1 if failures else 0)
