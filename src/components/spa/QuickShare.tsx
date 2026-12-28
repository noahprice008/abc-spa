import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Check, Copy, Link2, Mail, Share2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { sharePayload, shareTargets } from "@/lib/share";
import { cn } from "@/lib/utils";

function pageShare() {
  const title = document.title || "SpaFlow";
  const description =
    document.querySelector('meta[name="description"]')?.getAttribute("content") ||
    document.querySelector('meta[property="og:description"]')?.getAttribute("content") ||
    title;
  return sharePayload({ href: window.location.href, title, description });
}

async function copyLink(url: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(url);
    return true;
  } catch {
    try {
      const field = document.createElement("textarea");
      field.value = url;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.left = "-9999px";
      document.body.appendChild(field);
      field.select();
      const ok = document.execCommand("copy");
      field.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

const EN_LABELS = {
  share: "Share this page",
  copied: "Link copied",
  copy: "Copy link",
  email: "Email",
};

const HE_LABELS = {
  share: "שיתוף הדף",
  copied: "הקישור הועתק",
  copy: "העתקת קישור",
  email: "אימייל",
};

function labels() {
  if (typeof document === "undefined") return EN_LABELS;
  const he =
    document.documentElement.lang === "he" ||
    document.documentElement.dir === "rtl" ||
    Boolean(document.querySelector("[dir='rtl']")) ||
    window.location.pathname.startsWith("/he");
  return he ? HE_LABELS : EN_LABELS;
}

const triggerClass =
  "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground";

export function QuickShare({
  inMenu = false,
  className,
}: {
  inMenu?: boolean;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState(false);
  const copiedTimer = useRef<number>(0);
  const menuId = useId();
  const [copy, setCopy] = useState(EN_LABELS);

  useEffect(() => {
    setCopy(labels());
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setPhone(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => {
      mq.removeEventListener("change", update);
      window.clearTimeout(copiedTimer.current);
    };
  }, []);

  const markCopied = () => {
    setCopied(true);
    window.clearTimeout(copiedTimer.current);
    copiedTimer.current = window.setTimeout(() => setCopied(false), 1800);
  };

  const onPhoneShare = async () => {
    const payload = pageShare();
    if (navigator.share) {
      try {
        await navigator.share({ title: payload.title, text: payload.text, url: payload.url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    if (await copyLink(payload.url)) markCopied();
  };

  if (inMenu || phone) {
    return (
      <button
        type="button"
        aria-label={copied ? copy.copied : copy.share}
        onClick={() => void onPhoneShare()}
        className={cn(triggerClass, className)}
      >
        {copied ? (
          <Check className="h-5 w-5" aria-hidden="true" />
        ) : (
          <Share2 className="h-5 w-5" aria-hidden="true" />
        )}
      </button>
    );
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={copied ? copy.copied : copy.share}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={menuId}
          className={cn(triggerClass, className)}
        >
          {copied ? (
            <Check className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Share2 className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent id={menuId} align="end" sideOffset={8} className="z-50 min-w-44">
        <ShareItem
          label={copied ? copy.copied : copy.copy}
          onSelect={async () => {
            const payload = pageShare();
            if (await copyLink(payload.url)) markCopied();
          }}
        >
          {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        </ShareItem>
        <ShareLink label="WhatsApp" hrefKey="whatsapp" />
        <ShareLink label={copy.email} hrefKey="email" />
        <ShareLink label="Facebook" hrefKey="facebook" />
        <ShareLink label="X" hrefKey="x" />
        <ShareLink label="LinkedIn" hrefKey="linkedin" />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ShareItem({
  label,
  onSelect,
  children,
}: {
  label: string;
  onSelect: () => void | Promise<void>;
  children: ReactNode;
}) {
  return (
    <DropdownMenuItem
      className="min-h-10 cursor-pointer rounded-lg px-2.5 text-sm font-medium"
      onSelect={(event) => {
        event.preventDefault();
        void onSelect();
      }}
    >
      {children}
      {label}
    </DropdownMenuItem>
  );
}

function ShareLink({
  label,
  hrefKey,
}: {
  label: string;
  hrefKey: keyof ReturnType<typeof shareTargets>;
}) {
  const [href, setHref] = useState("#");
  useEffect(() => {
    const payload = pageShare();
    setHref(shareTargets(payload.url, payload.title, payload.text)[hrefKey]);
  }, [hrefKey]);
  const external = hrefKey !== "email";
  return (
    <DropdownMenuItem
      asChild
      className="min-h-10 cursor-pointer rounded-lg px-2.5 text-sm font-medium"
    >
      <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {hrefKey === "email" ? <Mail aria-hidden="true" /> : <Link2 aria-hidden="true" />}
        {label}
      </a>
    </DropdownMenuItem>
  );
}
