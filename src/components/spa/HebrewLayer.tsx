import { useEffect } from "react";
import { useI18n } from "@/lib/i18n";
import { translateDemo } from "@/lib/demo-translate";
import type { Locale } from "@/lib/i18n";

const ATTRS = ["placeholder", "aria-label", "title", "alt"] as const;
const SKIP = "script,style,noscript,textarea,[contenteditable=true],[data-no-he]";
const SKIP_ATTR = "script,style,noscript,[data-no-he]";

type Rec = { src: string; out: string };
const textRecs = new WeakMap<Text, Rec>();
const attrRecs = new WeakMap<Element, Record<string, Rec>>();

let LC: Locale = "en";

function doText(n: Text) {
  const v = n.nodeValue ?? "";
  const rec = textRecs.get(n);
  if (rec && rec.out === v) return;
  if (!/[A-Za-z]/.test(v)) return;
  const p = n.parentElement;
  if (!p || p.closest(SKIP)) return;
  const out = translateDemo(LC, v);
  if (out !== v) {
    textRecs.set(n, { src: v, out });
    n.nodeValue = out;
  }
}

function doAttrs(el: Element) {
  if (el.closest(SKIP_ATTR)) return;
  for (const a of ATTRS) {
    const v = el.getAttribute(a);
    if (!v || !/[A-Za-z]/.test(v)) continue;
    const recs = attrRecs.get(el) ?? {};
    if (recs[a]?.out === v) continue;
    const out = translateDemo(LC, v);
    if (out !== v) {
      recs[a] = { src: v, out };
      attrRecs.set(el, recs);
      el.setAttribute(a, out);
    }
  }
}

function walk(root: Node) {
  if (root.nodeType === Node.TEXT_NODE) return doText(root as Text);
  if (root.nodeType !== Node.ELEMENT_NODE) return;
  const el = root as Element;
  doAttrs(el);
  el.querySelectorAll("[placeholder],[aria-label],[title],[alt]").forEach(doAttrs);
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) doText(w.currentNode as Text);
}

function restore(root: Node) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const n = w.currentNode as Text;
    const rec = textRecs.get(n);
    if (rec && rec.out === n.nodeValue) n.nodeValue = rec.src;
  }
  (root as Element).querySelectorAll?.("*").forEach((el) => {
    const recs = attrRecs.get(el);
    if (!recs) return;
    for (const [a, r] of Object.entries(recs))
      if (el.getAttribute(a) === r.out) el.setAttribute(a, r.src);
  });
}

/**
 * On the Israeli site, shows every screen of the demo app in Hebrew. The app screens are written
 * in English, so this swaps their text for Hebrew as it appears (and on every change), using the
 * dictionary in he-dictionary.ts. It does nothing on the international site or when a guest picks
 * another language.
 */
export function HebrewLayer() {
  const { locale, market } = useI18n();
  const on = market === "il" && locale !== "en";

  useEffect(() => {
    if (!on) return;
    LC = locale;
    const retitle = () => {
      const t = translateDemo(locale, document.title);
      if (t !== document.title) document.title = t;
    };
    walk(document.body);
    retitle();
    const obs = new MutationObserver((records) => {
      obs.disconnect();
      for (const r of records) {
        if (r.type === "characterData") walk(r.target);
        else if (r.type === "attributes") doAttrs(r.target as Element);
        else r.addedNodes.forEach(walk);
      }
      retitle();
      attach();
    });
    const attach = () =>
      obs.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: [...ATTRS],
      });
    attach();
    return () => {
      obs.disconnect();
      restore(document.body);
    };
  }, [on, locale]);

  return null;
}
