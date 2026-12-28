/** Public home URL used when the current page is private or personal. */
export const SHARE_HOME = "https://spa.elevex.digital/";

const PRIVATE_PATH = /^\/(?:start|choose|paid|signin|customer|therapist|admin)(?:\/|$)/i;

const STRIP_PARAMS = new Set([
  "fbclid",
  "gclid",
  "gbraid",
  "wbraid",
  "msclkid",
  "dclid",
  "mc_cid",
  "mc_eid",
  "igshid",
  "igsh",
  "si",
  "ref",
  "ref_src",
  "ref_url",
  "_ga",
  "_gl",
  "yclid",
  "twclid",
  "li_fat_id",
  "vero_id",
  "wickedid",
  "token",
  "access_token",
  "id_token",
  "refresh_token",
  "code",
  "session",
  "sid",
  "auth",
  "email",
  "phone",
  "name",
  "r",
  "k",
  "p",
  "role",
  "test",
  "cancelled",
]);

export function isPrivateSharePath(pathname: string): boolean {
  return PRIVATE_PATH.test(pathname);
}

function homeFor(origin: string, pathname: string): string {
  try {
    const url = new URL(origin);
    if (pathname === "/he" || pathname.startsWith("/he/")) return `${url.origin}/he`;
    return `${url.origin}/`;
  } catch {
    return SHARE_HOME;
  }
}

/** Clean public URL: drop tracking, tokens, and personal query values. */
export function cleanShareUrl(raw: string, origin = "https://spa.elevex.digital"): string {
  let url: URL;
  try {
    url = new URL(raw, origin);
  } catch {
    return SHARE_HOME;
  }
  if (isPrivateSharePath(url.pathname)) return homeFor(url.origin, url.pathname);

  const keep = new URLSearchParams();
  url.searchParams.forEach((value, key) => {
    const lower = key.toLowerCase();
    if (lower.startsWith("utm_")) return;
    if (STRIP_PARAMS.has(lower)) return;
    if (/token|secret|password|email|phone/i.test(lower)) return;
    keep.append(key, value);
  });

  const path = url.pathname === "" ? "/" : url.pathname;
  const query = keep.toString();
  const hash = url.hash && !/token|email|phone/i.test(url.hash) ? url.hash : "";
  return `${url.origin}${path}${query ? `?${query}` : ""}${hash}`;
}

export function sharePayload(input: { href: string; title: string; description: string }) {
  const url = cleanShareUrl(input.href);
  return {
    url,
    title: input.title,
    text: input.description,
  };
}

export function shareTargets(url: string, title: string, text: string) {
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  const encodedText = encodeURIComponent(`${title} ${url}`);
  return {
    whatsapp: `https://wa.me/?text=${encodedText}`,
    email: `mailto:?subject=${encodedTitle}&body=${encodeURIComponent(`${text}\n\n${url}`)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    x: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
  };
}
