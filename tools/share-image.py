"""Images made from the generated site: the share image of each language (site/assets/share-pt.png and share-en.png,
1200 x 630, from site/share/<lang>/, written by build.mjs with the real bands of the map) and the icons from
site/favicon.svg (site/favicon.ico, 32 px, and site/assets/apple-touch-icon.png, 180 px).

Run after node build.mjs, when the map changes:  .venv/bin/python tools/share-image.py
"""
import functools, http.server, pathlib, struct, threading
from playwright.sync_api import sync_playwright

SITE = pathlib.Path(__file__).resolve().parent.parent / 'site'


def ico(png: bytes, size: int) -> bytes:
    # An ICO file holding one PNG image.
    return struct.pack('<HHH', 0, 1, 1) + struct.pack('<BBBBHHII', size, size, 0, 0, 1, 32, len(png), 22) + png


def main():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    handler = functools.partial(Quiet, directory=str(SITE))
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{server.server_port}/'
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={'width': 1200, 'height': 630})
        for lang in ('pt', 'en'):
            page.goto(base + f'share/{lang}/')
            page.evaluate('document.fonts.ready')
            page.screenshot(path=str(SITE / 'assets' / f'share-{lang}.png'))
            print(f'site/assets/share-{lang}.png')
        svg = (SITE / 'favicon.svg').read_text()
        for size, out in ((180, SITE / 'assets' / 'apple-touch-icon.png'), (32, None)):
            page.set_viewport_size({'width': size, 'height': size})
            page.set_content(f'<style>html,body{{margin:0;background:transparent}}svg{{display:block;width:{size}px;height:{size}px}}</style>{svg}')
            png = page.screenshot(omit_background=True)
            if out:
                out.write_bytes(png); print('site/assets/apple-touch-icon.png')
            else:
                (SITE / 'favicon.ico').write_bytes(ico(png, size)); print('site/favicon.ico')
        browser.close()
    server.shutdown()


if __name__ == '__main__':
    main()
