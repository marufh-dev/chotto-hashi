// Privacy minimization helpers: the admin panel must never receive users'
// private content by default. Only harmless operational data (counts,
// template, status, dates) plus masked identifiers for ban actions.
export function maskEmail(email?: string | null): string {
  if (!email) return "";
  const [local, domain] = email.split("@");
  if (!domain) return "***";
  const head = Array.from(local).slice(0, 2).join("");
  return `${head}***@${domain}`;
}
/** Initials only, e.g. "Dummy Tester" -> "D*** T***". */
export function maskName(name?: string | null): string {
  if (!name) return "";
  return name.trim().split(/\s+/).filter(Boolean)
    .map(w => `${Array.from(w)[0] ?? ""}***`).join(" ");
}
