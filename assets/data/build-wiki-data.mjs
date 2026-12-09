import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Edit wiki-entries.json. This script validates that source and rebuilds the browser bundle.
// --check validates without modifying files, including whether the bundle is up to date.
const directory = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(directory, "../..");
const source = path.join(directory, "wiki-entries.json");
const target = path.join(root, "assets/js/wiki-data.js");
const checkOnly = process.argv.includes("--check");
const data = JSON.parse(fs.readFileSync(source, "utf8"));
const problems = [];
const expect = (condition, message) => { if (!condition) problems.push(message); };
const statuses = ["IM SPIEL"];
const imageStatuses = ["FINAL", "ENTWURF", "PLACEHOLDER"];
const roles = ["player_build", "base_storage", "not_buildable", "world_module", "world_reference", "game_ui", "item"];
const nonempty = value => typeof value === "string" && Boolean(value.trim());
// Player-facing text: no dashes, no internal art or grid wording (Stand v134-21, Sebastian 3.12.2026).
const forbidden = [/[\u2013\u2014]/, /Raster/i, /\b2D\b/, /von oben/i, /Adminbasis|Admin-Base/i, /\bOFFEN\b|\bGEPLANT\b|\bKONZEPT\b/];
function imageFile(value, label) {
  const imagePath = path.resolve(root, value);
  const relative = path.relative(root, imagePath);
  const valid = !relative.startsWith("..") && !path.isAbsolute(relative)
    && fs.existsSync(imagePath) && fs.statSync(imagePath).isFile();
  expect(valid, `${label}: image must exist inside this project.`);
}

expect(data.meta && Array.isArray(data.entries), "meta and entries are required.");
if (problems.length) throw new Error(problems.join("\n"));
const ids = new Set();
const visualIds = new Set();
const names = new Set();
for (const entry of data.entries) {
  const key = entry.id || "<missing id>";
  expect(typeof entry.id === "string" && /^[a-z0-9][a-z0-9_]*$/.test(entry.id), `${key}: invalid id.`);
  expect(!ids.has(entry.id), `${key}: duplicate id.`);
  ids.add(entry.id);
  expect(nonempty(entry.name), `${key}: name is required.`);
  expect(!names.has(entry.name), `${key}: duplicate name ${entry.name}.`);
  names.add(entry.name);
  expect(nonempty(entry.description), `${key}: description is required.`);
  expect(Object.hasOwn(data.meta.categories, entry.category), `${key}: unknown category.`);
  expect(Object.hasOwn(data.meta.subcategories, entry.subcategory), `${key}: unknown subcategory.`);
  expect(typeof entry.visual_id === "string" && /^[a-z0-9][a-z0-9_]*$/.test(entry.visual_id), `${key}: invalid visual_id.`);
  expect(!visualIds.has(entry.visual_id), `${key}: duplicate visual_id.`);
  visualIds.add(entry.visual_id);
  expect(statuses.includes(entry.status), `${key}: invalid implementation status.`);
  expect(imageStatuses.includes(entry.image_status), `${key}: invalid image status.`);
  expect(Array.isArray(entry.stats) && entry.stats.every(row => nonempty(row.label) && nonempty(row.value)), `${key}: stats need nonempty labels and values.`);
  expect(Array.isArray(entry.tags) && entry.tags.every(nonempty), `${key}: tags must be nonempty strings.`);
  const visible = [entry.name, entry.description, entry.usage, entry.stats_title, ...entry.tags, ...(entry.stats || []).flatMap(row => [row.label, row.value])].join("\n");
  for (const pattern of forbidden) expect(!pattern.test(visible), `${key}: visible text matches ${pattern}.`);
  if (entry.image) imageFile(entry.image, key);
}
for (const entry of data.entries) {
  const view = entry.presentation;
  expect(view && view.availability === "available", `${entry.id}: every entry describes something in the game.`);
  expect(view && roles.includes(view.role), `${entry.id}: invalid role.`);
  for (const id of (view && view.related_entries) || []) expect(ids.has(id) && id !== entry.id, `${entry.id}: invalid related entry ${id}.`);
  if (view && view.variant) expect(Object.hasOwn(data.meta.variants || {}, view.variant), `${entry.id}: invalid variant filter.`);
}
for (const [category, filters] of Object.entries(data.meta.filters || {})) {
  expect(category === "all" || Object.hasOwn(data.meta.categories, category), `${category}: unknown filter category.`);
  for (const filter of filters) expect(filter.id === "all" || Object.hasOwn(data.meta.subcategories, filter.id), `${category}: unknown filter ${filter.id}.`);
}
if (problems.length) throw new Error(`Wiki validation failed:\n${problems.join("\n")}`);
const output = "/* Generated from assets/data/wiki-entries.json. Edit that JSON and run assets/data/build-wiki-data.mjs. */\nwindow.WIKI_DATA = " + JSON.stringify(data) + ";\n";
if (checkOnly) {
  if (!fs.existsSync(target) || fs.readFileSync(target, "utf8") !== output) throw new Error("wiki-data.js is outdated. Run this script without --check.");
} else {
  fs.writeFileSync(target, output, "utf8");
}
console.log(`Wiki ${checkOnly ? "checked" : "built"}: ${data.entries.length} entries, ${data.entries.filter(entry => entry.image).length} image references, 0 validation errors.`);
