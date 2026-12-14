"""Tes minigame blackjack pembuka.

Jalankan dari folder proyek:
    python tests/test_blackjack.py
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


def hand(*ranks):
    return [{"r": r, "s": "♠"} for r in ranks]


with sync_playwright() as p:
    b = p.chromium.launch()

    # ---- 1. logika: nilai tangan & keputusan ----
    print("\n[logika]")
    pg = b.new_page()
    pg.goto(URL)
    cases = [(("A", "K"), 21), (("A", "A", "9"), 21), (("K", "Q", "5"), 25),
             (("A", "5", "K"), 16), (("A", "A"), 12), (("2", "3"), 5), (("A", "6"), 17)]
    for ranks, want in cases:
        got = pg.evaluate("h => handValue(h)", hand(*ranks))
        check(got == want, f"handValue{ranks} = {got} (harus {want})")
    for args, want in [((22, 18), "kalah"), ((20, 22), "menang"), ((19, 18), "menang"),
                       ((17, 19), "kalah"), ((18, 18), "seri"), ((22, 22), "kalah")]:
        got = pg.evaluate("a => decide(a[0], a[1])", list(args))
        check(got == want, f"decide{args} = {got} (harus {want})")
    deck = pg.evaluate("newDeck().map(c => c.r + c.s)")
    check(len(deck) == 52 and len(set(deck)) == 52, "dek berisi 52 kartu unik")
    pg.close()

    # ---- 2. alur main sampai selesai, di HP & desktop, dengan & tanpa animasi ----
    for w, h in [(390, 844), (1440, 900)]:
        for motion in ["no-preference", "reduce"]:
            print(f"\n[main {w}x{h}, animasi: {motion}]")
            pg = b.new_page(viewport={"width": w, "height": h}, reduced_motion=motion)
            errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.goto(URL, wait_until="networkidle")
            pg.wait_for_timeout(600)
            check(pg.locator("#opening").is_visible(), "minigame tampil saat halaman dibuka")
            check(pg.locator("#player-cards .pcard").count() >= 2, "pemain dapat 2 kartu")
            check(pg.locator("#dealer-cards .pcard.back").count() == 1 or pg.locator("#bj-result").inner_text() != "",
                  "satu kartu bandar tertutup")
            check(pg.evaluate("document.querySelector('main').inert"), "halaman belakang tidak bisa disentuh (inert)")
            pg.mouse.wheel(0, 1500); pg.wait_for_timeout(400)
            check(pg.evaluate("scrollY") == 0, "halaman tidak ter-scroll selama main")

            # main: ambil kartu sekali kalau nilai < 12, lalu cukup
            if pg.locator("#bj-result").inner_text() == "":
                if int(pg.locator("#player-score").inner_text()) < 12:
                    pg.locator("#bj-hit").click(); pg.wait_for_timeout(300)
                if pg.locator("#bj-stand").is_enabled():
                    pg.locator("#bj-stand").click()
            pg.wait_for_selector("#bj-result:not(:empty)", timeout=10000)
            result = pg.locator("#bj-result").inner_text()
            check(result != "", f"hasil tampil: \"{result}\"")
            check(pg.locator("#bj-hit").is_disabled(), "tombol dimatikan setelah selesai")
            check(pg.locator("#dealer-cards .pcard.back").count() == 0, "kartu bandar terbuka semua")
            pg.wait_for_selector("#opening", state="hidden", timeout=6000)
            check(True, "minigame tertutup otomatis")
            pg.wait_for_timeout(2500)
            check(not pg.evaluate("document.querySelector('main').inert"), "halaman bisa disentuh lagi")
            op = pg.evaluate("getComputedStyle(document.querySelector('.hero-text > *')).opacity")
            check(op == "1", f"biodata (beranda) tampil, opacity={op}")
            pg.mouse.wheel(0, 1500); pg.wait_for_timeout(1500)
            check(pg.evaluate("scrollY") > 0, "halaman bisa di-scroll lagi")
            check(not errs, f"tanpa error JS {errs}")
            pg.close()

    # ---- 3. tombol Lewati ----
    print("\n[Lewati]")
    pg = b.new_page(viewport={"width": 390, "height": 844})
    sounds = []  # resource timing tidak mencatat file media, jadi pantau permintaan jaringan
    pg.on("request", lambda r: r.url.endswith(".mp3") and sounds.append(r.url.split("/")[-1]))
    pg.goto(URL, wait_until="networkidle"); pg.wait_for_timeout(400)
    # suara kartu & kucing sudah diunduh selagi minigame masih terbuka
    check(pg.locator("#opening").is_visible() and "card.mp3" in sounds, "suara kartu diunduh selagi minigame terbuka")
    check(all(f"cat-sound-{k}.mp3" in sounds for k in range(1, 10)), f"9 suara kucing diunduh sebelum minigame selesai {sorted(sounds)}")
    pg.keyboard.press("Tab")  # fokus awal di "Ambil kartu" -> Tab ke "Cukup"
    pg.locator("#bj-skip").click()
    pg.wait_for_selector("#opening", state="hidden", timeout=3000)
    check(True, "Lewati menutup minigame")
    pg.close()
    b.close()

print(f"\n{'SEMUA LULUS' if not failures else str(len(failures)) + ' GAGAL'}")
sys.exit(1 if failures else 0)
