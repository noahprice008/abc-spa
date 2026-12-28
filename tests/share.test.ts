import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  SHARE_HOME,
  cleanShareUrl,
  isPrivateSharePath,
  sharePayload,
  shareTargets,
} from "../src/lib/share.ts";

describe("quick share URLs", () => {
  it("strips tracking parameters and keeps the public page", () => {
    assert.equal(
      cleanShareUrl(
        "https://spa.elevex.digital/?utm_source=spaflow&utm_medium=site&fbclid=abc&gclid=xyz",
      ),
      "https://spa.elevex.digital/",
    );
    assert.equal(
      cleanShareUrl("https://spa.elevex.digital/treatments?utm_campaign=header&fbclid=abc"),
      "https://spa.elevex.digital/treatments",
    );
  });

  it("shares the home page from intake, form, login, and account routes", () => {
    assert.equal(isPrivateSharePath("/start"), true);
    assert.equal(cleanShareUrl("https://spa.elevex.digital/start?r=abc&k=secret"), SHARE_HOME);
    assert.equal(cleanShareUrl("https://spa.elevex.digital/choose?p=token"), SHARE_HOME);
    assert.equal(cleanShareUrl("https://spa.elevex.digital/paid?token=paypal"), SHARE_HOME);
    assert.equal(cleanShareUrl("https://spa.elevex.digital/signin?role=admin"), SHARE_HOME);
    assert.equal(cleanShareUrl("https://spa.elevex.digital/customer"), SHARE_HOME);
    assert.equal(cleanShareUrl("https://spa.elevex.digital/admin"), SHARE_HOME);
  });

  it("uses the existing page title and description", () => {
    const payload = sharePayload({
      href: "https://spa.elevex.digital/?utm_campaign=header",
      title: "SpaFlow by ELEVEX | Scheduling and Booking. Built for Spas",
      description: "Scheduling and booking, built for spas.",
    });
    assert.equal(payload.url, "https://spa.elevex.digital/");
    assert.match(payload.title, /SpaFlow/);
    const targets = shareTargets(payload.url, payload.title, payload.text);
    assert.match(targets.whatsapp, /wa\.me/);
    assert.match(targets.facebook, new RegExp(encodeURIComponent(payload.url)));
    assert.match(targets.x, /twitter\.com\/intent\/tweet/);
    assert.match(targets.linkedin, /linkedin\.com/);
    assert.equal(targets.email.startsWith("mailto:"), true);
  });
});
