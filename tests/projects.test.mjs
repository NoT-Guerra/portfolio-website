import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

import { createHash } from "node:crypto";

import { certificationsHtml, collectTags, escapeHtml, filterProjects, initials, projectCard, safeUrl } from "../assets/js/projects.js";

const sample = [
  { title: "A", description: "a", tags: ["Python", "ML"] },
  { title: "B", description: "b", tags: ["Java"], featured: true },
  { title: "C", description: "c", tags: ["Python"] },
];

test("escapeHtml neutralizes markup", () => {
  assert.equal(escapeHtml(`<img src=x onerror="alert(1)">`), "&lt;img src=x onerror=&quot;alert(1)&quot;&gt;");
});

test("collectTags sorts by frequency then name", () => {
  assert.deepEqual(collectTags(sample), ["Python", "Java", "ML"]);
});

test("filterProjects puts featured first and filters by tag", () => {
  assert.deepEqual(filterProjects(sample).map((p) => p.title), ["B", "A", "C"]);
  assert.deepEqual(filterProjects(sample, "Python").map((p) => p.title), ["A", "C"]);
  assert.deepEqual(filterProjects(sample, "Rust"), []);
});

test("projectCard escapes content and renders links", () => {
  const html = projectCard({ title: "<b>x</b>", description: "d", tags: ["T"], repo: "https://github.com/x", featured: true });
  assert.ok(html.includes("&lt;b&gt;x&lt;/b&gt;"));
  assert.ok(html.includes('href="https://github.com/x"'));
  assert.ok(html.includes("Featured"));
  assert.ok(!html.includes("Live demo"));
});

test("projectCard renders an image or an initials placeholder", () => {
  const withImage = projectCard({ title: "A", description: "d", image: "assets/img/a.jpg", label: "Motorsport" });
  assert.ok(withImage.includes('src="assets/img/a.jpg"'));
  assert.ok(withImage.includes('loading="lazy"'));
  assert.ok(withImage.includes("badge motorsport"));
  const without = projectCard({ title: "Meal Planner", description: "d" });
  assert.ok(without.includes("placeholder"));
  assert.ok(without.includes(">MP<"));
  assert.ok(!without.includes("badge"));
});

test("initials takes the first letters of the first two words", () => {
  assert.equal(initials("Race Strategy Simulator"), "RS");
  assert.equal(initials("daily-cli"), "DC");
  assert.equal(initials(""), "?");
});

test("certificationsHtml shows a placeholder when empty and escapes entries", () => {
  assert.ok(certificationsHtml([]).includes("In progress"));
  const html = certificationsHtml([{ title: "<x>", issuer: "Org", date: "2027", url: "https://example.com" }]);
  assert.ok(html.includes("&lt;x&gt;"));
  assert.ok(html.includes("Org · 2027"));
  assert.ok(html.includes('href="https://example.com"'));
});

test("projects.json is valid and complete", () => {
  const data = JSON.parse(readFileSync(new URL("../data/projects.json", import.meta.url)));
  assert.ok(data.projects.length > 0);
  for (const p of data.projects) {
    for (const key of ["title", "description", "tags"]) assert.ok(p[key], `${p.title}: missing ${key}`);
    // repo is optional: projects whose repository is still private have no "Code" link
    if (p.repo) assert.match(p.repo, /^https:\/\/github\.com\/NoT-Guerra\//);
  }
  for (const p of [...data.projects, ...data.hackathons]) {
    if (p.image) assert.ok(existsSync(new URL(`../${p.image}`, import.meta.url)), `${p.title}: missing image ${p.image}`);
  }
  for (const h of data.hackathons) assert.ok(h.title && h.event && h.description, "hackathon fields");
  assert.ok(Array.isArray(data.certifications));
  for (const c of data.certifications) assert.ok(c.title && c.issuer, "certification needs title and issuer");
  assert.ok(Object.keys(data.skills).length > 0);
});

test("safeUrl keeps http(s) and relative links, drops script URLs", () => {
  assert.equal(safeUrl("https://github.com/x"), "https://github.com/x");
  assert.equal(safeUrl("assets/img/a.jpg"), "assets/img/a.jpg");
  assert.equal(safeUrl("javascript:alert(1)"), "");
  assert.equal(safeUrl(" JavaScript:alert(1)"), "");
  assert.equal(safeUrl("data:text/html,x"), "");
  assert.equal(safeUrl("//evil.example"), "");
  assert.equal(safeUrl(undefined), "");
  const html = projectCard({ title: "t", description: "d", repo: "javascript:alert(1)" });
  assert.ok(!html.includes("javascript:"));
});

test("Content-Security-Policy hash matches the inline theme script", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const inline = html.match(/<script>([\s\S]*?)<\/script>/)[1];
  const hash = createHash("sha256").update(inline).digest("base64");
  assert.ok(html.includes(`'sha256-${hash}'`), "update the CSP hash in index.html");
});
