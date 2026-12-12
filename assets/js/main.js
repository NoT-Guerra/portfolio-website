import { certificationsHtml, collectTags, escapeHtml, filterProjects, projectCard } from "./projects.js";

const grid = document.getElementById("project-grid");
const filters = document.getElementById("filters");
const skills = document.getElementById("skills-list");
const hackathons = document.getElementById("hackathon-grid");
const certs = document.getElementById("cert-list");

async function loadData() {
  const res = await fetch("data/projects.json");
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

function renderProjects(projects, tag) {
  grid.innerHTML = filterProjects(projects, tag).map(projectCard).join("");
  for (const btn of filters.querySelectorAll("button")) {
    btn.setAttribute("aria-pressed", String(btn.dataset.tag === tag));
  }
}

function renderFilters(projects) {
  const tags = ["All", ...collectTags(projects).slice(0, 8)];
  filters.innerHTML = tags
    .map((t) => `<button type="button" data-tag="${escapeHtml(t)}">${escapeHtml(t)}</button>`)
    .join("");
  filters.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-tag]");
    if (btn) renderProjects(projects, btn.dataset.tag);
  });
}

function renderSkills(groups) {
  skills.innerHTML = Object.entries(groups)
    .map(([group, items]) => `<div class="skill-group"><h3>${escapeHtml(group)}</h3>
      <ul>${items.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ul></div>`)
    .join("");
}

function setupTheme() {
  document.getElementById("theme-toggle").addEventListener("click", () => {
    const root = document.documentElement;
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    localStorage.setItem("theme", root.dataset.theme);
  });
}

function setupMenu() {
  const toggle = document.querySelector(".nav-toggle");
  const links = document.getElementById("nav-links");
  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  links.addEventListener("click", (e) => {
    if (e.target.closest("a")) {
      links.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }
  });
}

function setupReveal() {
  // Fade sections in as they scroll into view (respects reduced-motion via CSS)
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) if (entry.isIntersecting) entry.target.classList.add("visible");
  }, { threshold: 0.1 });
  document.querySelectorAll(".section").forEach((s) => observer.observe(s));
}

document.getElementById("year").textContent = new Date().getFullYear();
setupTheme();
setupMenu();
setupReveal();

loadData()
  .then(({ projects, skills: groups, hackathons: events = [], certifications = [] }) => {
    renderFilters(projects);
    renderProjects(projects, "All");
    renderSkills(groups);
    hackathons.innerHTML = events.map(projectCard).join("");
    if (!events.length) document.getElementById("hackathons").hidden = true;
    certs.innerHTML = certificationsHtml(certifications);
  })
  .catch((err) => {
    grid.innerHTML = `<p>Could not load projects (${escapeHtml(err.message)}). See
      <a href="https://github.com/NoT-Guerra?tab=repositories">GitHub</a>.</p>`;
  });
