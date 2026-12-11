import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { collectTags, escapeHtml, filterProjects, projectCard } from "../assets/js/projects.js";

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

test("projects.json is valid and complete", () => {
  const data = JSON.parse(readFileSync(new URL("../data/projects.json", import.meta.url)));
  assert.ok(data.projects.length > 0);
  for (const p of data.projects) {
    for (const key of ["title", "description", "tags", "repo"]) assert.ok(p[key], `${p.title}: missing ${key}`);
    assert.match(p.repo, /^https:\/\/github\.com\/NoT-Guerra\//);
  }
  assert.ok(Object.keys(data.skills).length > 0);
});
