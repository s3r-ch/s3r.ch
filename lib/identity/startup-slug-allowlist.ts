/** Server-evaluated startup organization slug pack; never a NEXT_PUBLIC setting. */
export const DEFAULT_STARTUP_ORGANIZATION_SLUGS = Object.freeze(["example", "hyperme.sh"]);

const SETTING = "S3RCH_STARTUP_ORGANIZATION_SLUGS_PATH";

const slug = (value: unknown): value is string =>
  typeof value === "string" && /^[a-z][a-z0-9.-]*$/.test(value) && value.length <= 63;

function invalid(reason: string): Error {
  return new Error(`Invalid ${SETTING}: ${reason}`);
}

function parseStartupOrganizationSlugList(value: unknown): readonly string[] {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    throw invalid('expected a JSON object of the form {"slugs": [...]}');
  }
  const entries = (value as { slugs?: unknown }).slugs;
  if (!Array.isArray(entries)) throw invalid("slugs must be an array");
  const pack = new Set<string>();
  for (const entry of entries) {
    if (!slug(entry) || pack.has(entry)) throw invalid("slugs contains an invalid or duplicate slug");
    pack.add(entry);
  }
  // Producers list organizations in ascending slug order.
  return Object.freeze([...new Set([...DEFAULT_STARTUP_ORGANIZATION_SLUGS, ...pack])]
    .sort((left, right) => left.localeCompare(right)));
}

/** Returns the default slugs merged with any slugs the configured pack adds. */
export function readStartupOrganizationSlugs(env: Record<string, string | undefined>,
  readText: (path: string) => string): readonly string[] {
  const path = env.S3RCH_STARTUP_ORGANIZATION_SLUGS_PATH;
  if (path === undefined) return DEFAULT_STARTUP_ORGANIZATION_SLUGS;
  if (typeof path !== "string" || !path.startsWith("/") || path.includes("\0")) {
    throw invalid("expected an absolute path");
  }
  let text: string;
  try { text = readText(path); }
  catch { throw invalid("cannot read the file"); }
  let parsed: unknown;
  try { parsed = JSON.parse(text); }
  catch { throw invalid("file is not valid JSON"); }
  return parseStartupOrganizationSlugList(parsed);
}
