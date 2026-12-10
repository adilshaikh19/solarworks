/** "sales_manager" -> "Sales manager" */
export function humanize(value: string): string {
  const spaced = value.replace(/_/g, " ");
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

export function timeAgo(date: string, now = Date.now()): string {
  const seconds = Math.max(1, Math.floor((now - new Date(date).getTime()) / 1000));
  const steps: [number, string][] = [[60, "s"], [60, "m"], [24, "h"], [30, "d"], [12, "mo"]];
  let value = seconds;
  for (const [size, unit] of steps) {
    if (value < size) return `${value}${unit} ago`;
    value = Math.floor(value / size);
  }
  return `${value}y ago`;
}

export const toOptions = (values: readonly string[]) => values.map((value) => ({ value, label: humanize(value) }));
