"""Retakes the tour and hero pictures from the running demo, in English and Hebrew.

Run the built site on port 4173, then: python3 scripts/make-tour-shots.py
It writes public/tour/tablet, public/hero, and the tap points in src/lib/tour-tablet.ts.
Needs: pip install playwright pillow
"""
import asyncio, io, json, os
from PIL import Image
from playwright.async_api import async_playwright

# The .il. name makes the site answer as the Israeli one, the same way the live address does.
HOST = {"en": "http://localhost:4173", "he": "http://spa.il.localhost:4173"}
ROOT = os.path.join(os.path.dirname(__file__), "..")
HIDE = """header.sticky{top:0!important}div.sticky.top-0.z-50,[role=note],[data-sonner-toaster],.scroll-progress,
button.fixed,div.border-t:has(a[href*="prices"]){display:none!important}*{animation:none!important;transition:none!important;caret-color:transparent}"""
TAB = '[role=tab][id$="-trigger-%s"]'
PANEL = "[role=tabpanel][data-state=active]"


async def main():
    taps = {}
    async with async_playwright() as p:
        browser = await p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"))

        async def open_as(lang, i, w, h, scale=1):
            ctx = await browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=scale, timezone_id="Asia/Jerusalem" if lang == "he" else "America/New_York")
            await ctx.route("**/*", lambda r: r.continue_() if r.request.url.startswith(HOST[lang]) else r.abort())
            pg = await ctx.new_page()
            await pg.clock.set_fixed_time("2026-12-29T10:20:00+02:00" if lang == "he" else "2026-12-29T10:20:00")
            await pg.goto(HOST[lang])
            await pg.wait_for_timeout(900)
            await pg.locator("#try li button").nth(i).click()
            await pg.wait_for_timeout(900)
            await pg.add_style_tag(content=HIDE)
            return pg

        def save(png, path, q=82):
            os.makedirs(os.path.dirname(path), exist_ok=True)
            Image.open(io.BytesIO(png)).convert("RGB").save(path, quality=q, method=6)

        async def snap(pg, lang, sid, loc=None):
            await pg.mouse.move(2, 2)
            await pg.wait_for_timeout(250)
            tap = None
            if loc is not None:
                await loc.evaluate("e=>e.scrollIntoView({block:'nearest',inline:'nearest'})")
                await pg.wait_for_timeout(120)
                b = await loc.bounding_box()
                x, y = (b["x"] + b["width"] / 2) / 834 * 100, (b["y"] + b["height"] / 2) / 1112 * 100
                assert 0 < x < 100 and 0 < y < 100, (lang, sid, x, y)
                tap = {"x": round(x, 1), "y": round(y, 1)}
            taps.setdefault(sid, {})[lang] = tap
            d = "he/" if lang == "he" else ""
            save(await pg.screenshot(), f"{ROOT}/public/tour/tablet/{d}{sid}.webp")
            if loc is not None:
                await loc.click()
                await pg.wait_for_timeout(450)

        for lang in ("en", "he"):
            g = await open_as(lang, 2, 834, 1112)
            pan = g.locator(PANEL)
            await snap(g, lang, "g1", pan.locator("button").first)
            await snap(g, lang, "g2", g.locator("td button:not([disabled])").nth(2))
            await snap(g, lang, "g3", pan.locator("button.bg-available-soft").first)
            await snap(g, lang, "g4", pan.locator("div.space-y-3 > button").nth(1))
            await snap(g, lang, "g5", pan.locator("button.bg-primary").first)
            await snap(g, lang, "g5w", g.locator("[role=dialog] button.bg-primary").last)
            await g.wait_for_timeout(2500)
            await g.locator(TAB % "dashboard").click()
            await g.wait_for_timeout(500)
            await snap(g, lang, "g6", pan.locator("button").first)
            await snap(g, lang, "g7")

            t = await open_as(lang, 1, 834, 1112)
            pan = t.locator(PANEL)
            await snap(t, lang, "t1", pan.locator("td button.bg-unavailable-soft").nth(9))
            await snap(t, lang, "t2", pan.locator("button").nth(4))
            await snap(t, lang, "t3", pan.locator("div.ms-auto button").first)
            await t.evaluate("scrollTo(0,150)")
            await snap(t, lang, "t4", t.locator(TAB % "schedule"))
            await t.evaluate("scrollTo(0,0)")
            await snap(t, lang, "t5", t.locator(TAB % "earnings"))
            await snap(t, lang, "t6")

            m = await open_as(lang, 0, 834, 1112)
            for sid, tab in (("m1", "submissions"), ("m2", "calendar"), ("m3", "book"), ("m4", "therapists"), ("m5", "treatments"), ("m6", "settings")):
                await snap(m, lang, sid, m.locator(TAB % tab))
            await snap(m, lang, "m7")

            sfx = "-he" if lang == "he" else ""
            d = await open_as(lang, 0, 1120, 800)
            await d.locator(TAB % "submissions").click()
            await d.wait_for_timeout(400)
            save(await d.screenshot(), f"{ROOT}/public/hero/desk{sfx}.webp")
            f = await open_as(lang, 2, 390, 640, 1.5)
            pan = f.locator(PANEL)
            await pan.locator("button").first.click()
            await f.locator("td button:not([disabled])").nth(2).click()
            await f.wait_for_timeout(400)
            await f.add_style_tag(content="header.sticky{position:relative!important}")
            await pan.evaluate("e=>scrollTo(0,e.getBoundingClientRect().top+scrollY-20)")
            await f.mouse.move(2, 2)
            await f.wait_for_timeout(200)
            save(await f.screenshot(), f"{ROOT}/public/hero/phone{sfx}.webp")
    out = "/** Where the finger taps on the portrait-tablet screens (percent of the screen). Null: no tap.\n * Written by scripts/make-tour-shots.py together with the pictures. */\nexport const TABLET_TAPS: Record<\n  string,\n  { en: { x: number; y: number } | null; he: { x: number; y: number } | null }\n> = {\n"
    fmt = lambda v: "null" if v is None else f'{{ x: {v["x"]}, y: {v["y"]} }}'
    for k, v in taps.items():
        out += f"  {k}: {{ en: {fmt(v['en'])}, he: {fmt(v['he'])} }},\n"
    open(f"{ROOT}/src/lib/tour-tablet.ts", "w").write(out + "};\n")


asyncio.run(main())
