"""Draws the app icons and the share pictures from public/logo.svg and public/hero.

Run after make-tour-shots.py: python3 scripts/make-brand-images.py
"""
import asyncio, base64, io, os
from PIL import Image
from playwright.async_api import async_playwright

PUB = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "public"))
b64 = lambda f: base64.b64encode(open(f"{PUB}/{f}", "rb").read()).decode()
MARK = open(f"{PUB}/logo.svg").read().replace('width="64" height="64"', 'width="100%" height="100%"', 1)
FONT = "".join(
    f"@font-face{{font-family:R;font-weight:300 900;unicode-range:{r};src:url(data:font/woff2;base64,{b64(f'fonts/rubik-{n}.woff2')})}}"
    for n, r in (("latin", "U+0-24F,U+2000-206F"), ("hebrew", "U+590-5FF"))
)


def icon(size, pad, bg):
    return f'<style>*{{margin:0}}body{{background:{bg}}}div{{width:{size - 2 * pad}px;height:{size - 2 * pad}px;padding:{pad}px}}</style><div>{MARK}</div>'


def og(he):
    lead, rest = ("שיבוצים והזמנות.", "מותאם לספא.") if he else ("Scheduling and booking.", "Built for spas.")
    body = "שעות הצוות, הזמנות הלקוחות והיומן שלכם, הכול במקום אחד." if he else "Your team’s hours, your guests’ bookings and your calendar, all in one place."
    by = "מבית ELEVEX" if he else "by ELEVEX"
    s = "-he" if he else ""
    return f"""<style>{FONT}*{{box-sizing:border-box;margin:0}}main{{position:relative;font-family:R;width:1200px;height:630px;overflow:hidden;background:linear-gradient(160deg,#F6FCFF,#CDEBFA);color:#0B2447}}
.t{{position:absolute;inset-inline-start:56px;top:52px;width:560px}}.l{{display:flex;align-items:center;gap:14px}}.l i{{width:78px;height:78px}}.w{{font-size:46px;font-weight:600;letter-spacing:-.02em;line-height:1;direction:ltr}}.w b,h1 b{{color:#0A63BC;font-weight:600}}
h1{{font-size:62px;line-height:1.1;font-weight:600;letter-spacing:{'0' if he else '-.025em'};margin-top:58px}}h1 b{{display:block}}p{{font-size:28px;line-height:1.4;color:#41587A;margin-top:22px;width:500px}}
.d{{position:absolute;background:#0B2447;box-shadow:0 30px 60px -18px #0b244799}}img{{display:block;width:100%}}</style>
<main dir="{'rtl' if he else 'ltr'}"><div class=d style="inset-inline-start:640px;top:112px;width:760px;border-radius:26px;padding:12px"><img style="border-radius:16px" src="data:image/webp;base64,{b64(f'hero/desk{s}.webp')}"></div>
<div class=d style="inset-inline-start:925px;top:190px;width:250px;border-radius:36px;padding:9px"><img style="border-radius:28px" src="data:image/webp;base64,{b64(f'hero/phone{s}.webp')}"></div>
<div class=t><div class=l><i>{MARK}</i><div><div class=w>Spa<b>Flow</b></div><div style="font-size:20px;font-weight:500;color:#41587A;margin-top:6px">{by}</div></div></div><h1>{lead} <b>{rest}</b></h1><p>{body}</p></div></main>"""


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"))

        async def shot(html, w, h, clear=False):
            pg = await b.new_page(viewport={"width": w, "height": h})
            await pg.set_content(html)
            await pg.wait_for_timeout(300)
            im = Image.open(io.BytesIO(await pg.screenshot(omit_background=clear)))
            await pg.close()
            return im

        for name, size, pad, bg in (
            ("favicon-32.png", 32, 0, "transparent"), ("favicon.png", 64, 0, "transparent"), ("logo.png", 512, 0, "transparent"),
            ("apple-touch-icon.png", 180, 24, "#fff"), ("icon-192.png", 192, 22, "#fff"), ("icon-512.png", 512, 58, "#fff"), ("icon-maskable-512.png", 512, 104, "#EAF6FD"),
        ):
            (await shot(icon(size, pad, bg), size, size, bg == "transparent")).save(f"{PUB}/{name}")
        (await shot(icon(64, 0, "transparent"), 64, 64, True)).save(f"{PUB}/favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
        for he in (False, True):
            (await shot(og(he), 1200, 630)).convert("RGB").save(f"{PUB}/og-image{'-he' if he else ''}.jpg", quality=88)


asyncio.run(main())
