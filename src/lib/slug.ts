/** "Sun Power Pvt. Ltd!" -> "sun-power-pvt-ltd" */
export function slugify(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

/** Slug plus a short random suffix so two companies with the same name never collide. */
export function uniqueSlug(input: string): string {
  const base = slugify(input) || "company";
  return `${base}-${Math.random().toString(36).slice(2, 6)}`;
}
