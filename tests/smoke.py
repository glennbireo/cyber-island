"""Checks links, badges and a certificate PDF. Run from the project folder."""
import functools, threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

SITE = Path(__file__).resolve().parent.parent / "site"


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


server = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(SITE)))
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_port}/"

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_context(accept_downloads=True).new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(url, wait_until="domcontentloaded")

    # every game link leads to a section that exists
    links = page.eval_on_selector_all(".links a", "a => a.map(x => x.getAttribute('href').slice(1))")
    assert len(links) == 16, links
    for link in links:
        island, game = link.split("-", 1)
        assert f'id="{game}"' in (SITE / f"{island}.html").read_text(encoding="utf-8"), link

    # win Tuk's last game, then make the certificate
    page.evaluate("localStorage.setItem('tuk-shields', JSON.stringify(['chat','names','vault','trick','secret']))")
    page.reload(wait_until="domcontentloaded")
    page.click('.links a[href="#tuk-switches"]')
    game = page.frame_locator('iframe[src="tuk.html"]')
    for i in range(6):
        game.locator("#sw button").nth(i).click()
    page.wait_for_selector("#cd[open]", timeout=15000)
    page.fill("#nm", "Ari")
    page.wait_for_selector("#cp:not([disabled])", timeout=15000)
    with page.expect_download() as download:
        page.click("#cp")
    assert Path(download.value.path()).read_bytes().startswith(b"%PDF")
    assert not errors, errors
    browser.close()

print("All checks passed")
