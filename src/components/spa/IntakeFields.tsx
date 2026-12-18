import type { ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export function Field({
  label,
  hint,
  required,
  children,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm font-medium">
        {label}
        {required && <span className="text-destructive"> *</span>}
      </Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function TextField({
  label,
  value,
  onChange,
  hint,
  required,
  type = "text",
  placeholder,
  autoComplete,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  required?: boolean;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
}) {
  return (
    <Field label={label} hint={hint} required={required}>
      <Input
        type={type}
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)}
        className="h-11"
      />
    </Field>
  );
}

export function AreaField({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
}) {
  return (
    <Field label={label} hint={hint}>
      <Textarea value={value} onChange={(e) => onChange(e.target.value)} rows={4} />
    </Field>
  );
}

/** Tap chips. One choice (single) or many. */
export function Chips<T extends string>({
  label,
  hint,
  options,
  value,
  onChange,
  multiple,
  labels,
}: {
  label: string;
  hint?: string;
  options: readonly T[];
  value: T | T[] | string;
  onChange: (v: never) => void;
  multiple?: boolean;
  labels?: Partial<Record<T, string>>;
}) {
  const selected = (o: T) => (Array.isArray(value) ? value.includes(o) : value === o);
  const toggle = (o: T) => {
    if (multiple) {
      const list = Array.isArray(value) ? value : [];
      (onChange as (v: T[]) => void)(list.includes(o) ? list.filter((x) => x !== o) : [...list, o]);
    } else {
      (onChange as (v: T) => void)(o);
    }
  };
  return (
    <Field label={label} hint={hint}>
      <div className="flex flex-wrap gap-2" role={multiple ? "group" : "radiogroup"}>
        {options.map((o) => (
          <button
            key={o}
            type="button"
            aria-pressed={selected(o)}
            onClick={() => toggle(o)}
            className={cn(
              "min-h-10 rounded-full border px-4 py-2 text-sm transition-colors",
              selected(o)
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background hover:bg-secondary",
            )}
          >
            {labels?.[o] ?? o}
          </button>
        ))}
      </div>
    </Field>
  );
}
