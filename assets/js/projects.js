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

/** Keep only http(s) or same-site relative URLs, so a typo like "javascript:..." in
 * projects.json can never become a clickable script link. Returns "" otherwise. */
export function safeUrl(value) {
  const url = String(value ?? "").trim();
  if (/^https?:\/\//i.test(url)) return url;
  if (url && !/^[a-z][a-z0-9+.-]*:/i.test(url) && !url.startsWith("//")) return url;
  return "";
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

/** Initials used as a placeholder when a project has no image. */
export function initials(title) {
  const words = String(title).split(/[^A-Za-z0-9]+/).filter(Boolean);
  return words.slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "?";
}

/** HTML for one project (or hackathon) card. All user-provided strings are escaped. */
export function projectCard(p) {
  const tags = (p.tags ?? []).map((t) => `<li>${escapeHtml(t)}</li>`).join("");
  const repo = safeUrl(p.repo);
  const demo = safeUrl(p.demo);
  const image = safeUrl(p.image);
  const links = [
    repo && `<a href="${escapeHtml(repo)}" target="_blank" rel="noopener">Code ↗</a>`,
    demo && `<a href="${escapeHtml(demo)}" target="_blank" rel="noopener">Live demo ↗</a>`,
  ].filter(Boolean).join("");
  const media = image
    ? `<div class="card-media"><img src="${escapeHtml(image)}" alt="Preview of ${escapeHtml(p.title)}" loading="lazy" width="800" height="500"></div>`
    : `<div class="card-media placeholder" aria-hidden="true">${escapeHtml(initials(p.title))}</div>`;
  const badgeClass = p.label === "Motorsport" ? "badge motorsport" : "badge";
  const label = p.label ?? (p.featured ? "Featured" : "");
  return `<article class="card${p.featured ? " featured" : ""}">
  ${label ? `<span class="${badgeClass}">${escapeHtml(label)}</span>` : ""}
  ${media}
  <div class="card-body">
    <h3>${escapeHtml(p.title)}</h3>
    ${p.event ? `<p class="event">${escapeHtml(p.event)}</p>` : ""}
    <p class="desc">${escapeHtml(p.description)}</p>
    <ul class="tags">${tags}</ul>
    <div class="links">${links}</div>
  </div>
</article>`;
}

/** HTML for the certifications list; a friendly placeholder while the list is empty. */
export function certificationsHtml(certs = []) {
  if (!certs.length) {
    return `<div class="cert-empty"><strong><span class="pulse"></span>In progress</strong>
  I'm working on my first certifications. They will appear here as soon as I earn them.</div>`;
  }
  return certs
    .map((c) => {
      const meta = [c.issuer, c.date].filter(Boolean).map(escapeHtml).join(" · ");
      const url = safeUrl(c.url);
      const title = url
        ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener">${escapeHtml(c.title)} ↗</a>`
        : escapeHtml(c.title);
      return `<article class="cert"><span class="cert-icon" aria-hidden="true">📜</span>
  <div><h3>${title}</h3><p>${meta}</p></div></article>`;
    })
    .join("");
}
