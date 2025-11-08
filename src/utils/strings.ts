export const stripDiacritics = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export const toSlugId = (s: string) =>
  stripDiacritics(String(s))
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .trim();

export const toTitleCase = (s: string) =>
  String(s)
    .replace(/[-_]/g, " ")
    .replace(/\b[a-z]/g, (m) => m.toUpperCase());

export const normalizeToApiSlug = (s: string) =>
  stripDiacritics(String(s)).toLowerCase().replace(/-/g, " ").trim();

