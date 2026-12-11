// Pure helpers (no DOM access) so they can be unit-tested with `node --test`.

/** Escape text for safe insertion into HTML. */
export function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/** Unique tags sorted by how many projects use them (ties alphabetical). */
export function collectTags(projects) {
  const counts = new Map();
  for (const p of projects) for (const t of p.tags ?? []) counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([tag]) => tag);
}

/** Projects having the tag ("All" = no filter); featured projects first, order otherwise kept. */
export function filterProjects(projects, tag = "All") {
  const selected = tag === "All" ? projects : projects.filter((p) => (p.tags ?? []).includes(tag));
  return [...selected].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
}

/** HTML for one project card. All user-provided strings are escaped. */
export function projectCard(p) {
  const tags = (p.tags ?? []).map((t) => `<li>${escapeHtml(t)}</li>`).join("");
  const links = [
    p.repo && `<a href="${escapeHtml(p.repo)}" target="_blank" rel="noopener">Code ↗</a>`,
    p.demo && `<a href="${escapeHtml(p.demo)}" target="_blank" rel="noopener">Live demo ↗</a>`,
  ].filter(Boolean).join("");
  return `<article class="card${p.featured ? " featured" : ""}">
  ${p.featured ? '<span class="badge">Featured</span>' : ""}
  <h3>${escapeHtml(p.title)}</h3>
  <p>${escapeHtml(p.description)}</p>
  <ul class="tags">${tags}</ul>
  <div class="links">${links}</div>
</article>`;
}
