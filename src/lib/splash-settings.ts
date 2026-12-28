/**
 * Shared ELEVEX crystal-X splash. Client remixes change this one block:
 * colours, timing, logo, and the enabled flag. The first-paint script in
 * `__root.tsx` is generated from these values so the overlay never waits on React.
 */
export const SPLASH = {
  enabled: true,
  background: "#070d1a",
  backgroundAlt: "#0a0f1e",
  durationMs: 900,
  fadeMs: 180,
  sessionKey: "elevex-x-splash",
  /** Longest CSS wait if the hide timer never runs. */
  fallbackMs: 1400,
  logoWidthPx: 190,
  logoMaxVw: 46,
} as const;

/** Hosts whose outbound links must open this site with no splash and no blank flash. */
export const SPLASH_SKIP_HOSTS = [
  "elevex.digital",
  "travelsafetywatch.com",
  "magenalert.com",
  "travelplay.fun",
  "getscenzy.com",
] as const;

export const SPLASH_LOGO_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 326 287" width="326" height="287"><defs><linearGradient id="sltl" x1="0.5" y1="0.5" x2="0" y2="0"><stop offset="0" stop-color="#4ade80"/><stop offset="1" stop-color="#bbf7d0"/></linearGradient><linearGradient id="sdtl" x1="0.5" y1="0.5" x2="0" y2="0"><stop offset="0" stop-color="#15803d"/><stop offset="1" stop-color="#16a34a"/></linearGradient><linearGradient id="sltr" x1="0.5" y1="0.5" x2="1" y2="0"><stop offset="0" stop-color="#facc15"/><stop offset="1" stop-color="#fef08a"/></linearGradient><linearGradient id="sdtr" x1="0.5" y1="0.5" x2="1" y2="0"><stop offset="0" stop-color="#ea580c"/><stop offset="1" stop-color="#f97316"/></linearGradient><linearGradient id="slbl" x1="0.5" y1="0.5" x2="0" y2="1"><stop offset="0" stop-color="#22d3ee"/><stop offset="1" stop-color="#a5f3fc"/></linearGradient><linearGradient id="sdbl" x1="0.5" y1="0.5" x2="0" y2="1"><stop offset="0" stop-color="#4338ca"/><stop offset="1" stop-color="#2563eb"/></linearGradient><linearGradient id="slbr" x1="0.5" y1="0.5" x2="1" y2="1"><stop offset="0" stop-color="#e879f9"/><stop offset="1" stop-color="#f5d0fe"/></linearGradient><linearGradient id="sdbr" x1="0.5" y1="0.5" x2="1" y2="1"><stop offset="0" stop-color="#be123c"/><stop offset="1" stop-color="#e11d48"/></linearGradient></defs><path d="M111.00,143.50 L163.00,143.50 L52.00,0.00 L0.00,0.00Z" fill="url(#sltl)"/><path d="M163.00,76.27 L104.00,0.00 L52.00,0.00 L163.00,143.50Z" fill="url(#sdtl)"/><path d="M222.00,0.00 L163.00,76.27 L163.00,143.50 L274.00,0.00Z" fill="url(#sltr)"/><path d="M274.00,0.00 L163.00,143.50 L215.00,143.50 L326.00,0.00Z" fill="url(#sdtr)"/><path d="M52.00,287.00 L163.00,143.50 L111.00,143.50 L0.00,287.00Z" fill="url(#slbl)"/><path d="M104.00,287.00 L163.00,210.73 L163.00,143.50 L52.00,287.00Z" fill="url(#sdbl)"/><path d="M274.00,287.00 L163.00,143.50 L163.00,210.73 L222.00,287.00Z" fill="url(#slbr)"/><path d="M326.00,287.00 L215.00,143.50 L163.00,143.50 L274.00,287.00Z" fill="url(#sdbr)"/></svg>';

export function hostIsElevexFamily(hostname: string): boolean {
  const host = hostname.trim().toLowerCase().replace(/\.$/, "");
  if (!host) return false;
  return SPLASH_SKIP_HOSTS.some((allowed) => host === allowed || host.endsWith(`.${allowed}`));
}

export function splashCss(): string {
  const { background, backgroundAlt, durationMs, fadeMs, fallbackMs, logoWidthPx, logoMaxVw } =
    SPLASH;
  const svg = encodeURIComponent(SPLASH_LOGO_SVG);
  const spinMs = Math.max(1, durationMs - fadeMs);
  const holdPct = Math.round(((durationMs - fadeMs) / fallbackMs) * 100);
  return [
    `html[data-splash]{background-color:${backgroundAlt}}`,
    `html[data-splash]::before{content:"";position:fixed;inset:0;z-index:2147483646;background:radial-gradient(60% 45% at 50% 46%,rgba(37,99,235,.30),rgba(37,99,235,0) 70%),${background};animation:xsp-hold ${fallbackMs}ms linear forwards}`,
    `html[data-splash]::after{content:"";position:fixed;left:50%;top:50%;z-index:2147483647;width:min(${logoMaxVw}vw,${logoWidthPx}px);aspect-ratio:326/287;background:url("data:image/svg+xml,${svg}") center/contain no-repeat;filter:drop-shadow(0 0 22px rgba(80,160,255,.45));transform:translate(-50%,-50%) perspective(700px) rotateY(0);animation:xsp ${spinMs}ms cubic-bezier(.3,.1,.2,1) both,xsp-hold ${fallbackMs}ms linear forwards}`,
    `@keyframes xsp{from{transform:translate(-50%,-50%) perspective(700px) rotateY(-360deg) scale(.86)}to{transform:translate(-50%,-50%) perspective(700px) rotateY(0) scale(1)}}`,
    `@keyframes xsp-hold{0%,${holdPct}%{opacity:1}100%{opacity:0;visibility:hidden}}`,
    `html[data-splash=out]::before,html[data-splash=out]::after{opacity:0;visibility:hidden;transition:opacity ${fadeMs}ms ease,visibility ${fadeMs}ms ease;animation:none}`,
    `@media (prefers-reduced-motion:reduce){html[data-splash]::before,html[data-splash]::after{animation:xsp-hold ${fallbackMs}ms linear forwards!important}html[data-splash]::after{transform:translate(-50%,-50%)}}`,
  ].join("");
}

/** First-paint gate: installed phone/tablet only, once per launch, never from a family cross-link. */
export function splashBootScript(): string {
  const { enabled, durationMs, fadeMs, fallbackMs, sessionKey } = SPLASH;
  const hosts = JSON.stringify(SPLASH_SKIP_HOSTS);
  return `(function(){try{
var C=${JSON.stringify({ enabled, durationMs, fadeMs, fallbackMs, sessionKey })};
if(!C.enabled)return;
var d=document.documentElement;
var standalone=false;
try{standalone=matchMedia("(display-mode: standalone)").matches||matchMedia("(display-mode: fullscreen)").matches||matchMedia("(display-mode: minimal-ui)").matches||navigator.standalone===true}catch(e){}
if(!standalone)return;
var ua=navigator.userAgent||"";
var phone=/Android|iPhone|iPod|Mobile|Tablet|Silk|Kindle/i.test(ua);
var ipad=navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1;
var coarse=false;try{coarse=matchMedia("(pointer: coarse)").matches}catch(e){}
var desktopFine=false;try{desktopFine=matchMedia("(pointer: fine)").matches&&matchMedia("(hover: hover)").matches&&!phone&&!ipad}catch(e){}
if(desktopFine)return;
if(!(phone||ipad||coarse))return;
if(Math.min(screen.width||0,screen.height||0)>1366&&!phone&&!ipad)return;
var skip=false;
try{
  var ref=document.referrer;
  if(ref){
    var host=new URL(ref).hostname.toLowerCase();
    var list=${hosts};
    for(var i=0;i<list.length;i++){if(host===list[i]||host.slice(-(list[i].length+1))==="."+list[i]){skip=true;break}}
  }
}catch(e){}
if(skip){try{sessionStorage.setItem(C.sessionKey,"1")}catch(e){}return}
try{if(sessionStorage.getItem(C.sessionKey))return;sessionStorage.setItem(C.sessionKey,"1")}catch(e){}
d.setAttribute("data-splash","");
var t=Date.now(),done=0;
function hide(){if(done)return;done=1;var wait=Math.max(0,C.durationMs-(Date.now()-t));setTimeout(function(){d.setAttribute("data-splash","out");setTimeout(function(){d.removeAttribute("data-splash")},C.fadeMs+20)},wait)}
setTimeout(hide,C.durationMs);
setTimeout(hide,C.fallbackMs);
}catch(x){}})();`;
}
