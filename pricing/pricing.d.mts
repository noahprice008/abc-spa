type Id = "rise" | "climb" | "summit";
type Copy = Record<Id, { name: string; tag: string; line: string; bullets: string[] }>;
/** Each pair is [monthly plan, build fee]. */
export const CURRENCIES: Record<string, { symbol: string } & Record<Id, [number, number]>>;
export const PACKAGE_COPY: Copy;
export const PACKAGE_COPY_HE: Copy;
export const INCLUDED: string;
export const INCLUDED_HE: string;
export const OWN_TOOL: string;
export const OWN_TOOL_HE: string;
