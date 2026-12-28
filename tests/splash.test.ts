import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  SPLASH,
  hostIsElevexFamily,
  splashBootScript,
  splashCss,
} from "../src/lib/splash-settings.ts";

describe("installed-app splash settings", () => {
  it("keeps the approved colours, timing, and enabled flag in one block", () => {
    assert.equal(SPLASH.enabled, true);
    assert.equal(SPLASH.background, "#070d1a");
    assert.equal(SPLASH.backgroundAlt, "#0a0f1e");
    assert.equal(SPLASH.durationMs, 900);
  });

  it("treats ELEVEX family hosts as cross-link sources", () => {
    assert.equal(hostIsElevexFamily("elevex.digital"), true);
    assert.equal(hostIsElevexFamily("apps.elevex.digital"), true);
    assert.equal(hostIsElevexFamily("spa.elevex.digital"), true);
    assert.equal(hostIsElevexFamily("consult.elevex.digital"), true);
    assert.equal(hostIsElevexFamily("travelsafetywatch.com"), true);
    assert.equal(hostIsElevexFamily("www.magenalert.com"), true);
    assert.equal(hostIsElevexFamily("travelplay.fun"), true);
    assert.equal(hostIsElevexFamily("getscenzy.com"), true);
    assert.equal(hostIsElevexFamily("example.com"), false);
  });

  it("embeds reduced-motion, fallback timeout, and standalone checks", () => {
    const css = splashCss();
    const js = splashBootScript();
    assert.match(css, /prefers-reduced-motion/);
    assert.match(css, /#070d1a/);
    assert.doesNotMatch(css, /^html\{background-color/);
    assert.match(js, /display-mode: standalone/);
    assert.match(js, new RegExp(SPLASH.sessionKey));
    assert.match(js, /document\.referrer/);
    assert.match(js, /desktopFine/);
  });
});
