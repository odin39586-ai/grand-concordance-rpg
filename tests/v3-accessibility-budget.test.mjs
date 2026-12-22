import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";

const read = path => readFileSync(new URL("../"+path, import.meta.url), "utf8");
const bytes = path => statSync(new URL("../"+path, import.meta.url)).size;

test("the main document exposes a language, viewport, skip link and main landmark", () => {
  const html = read("index.html");
  assert.match(html, /<html\s+lang=["']en["']/i);
  assert.match(html, /name=["']viewport["']/i);
  assert.match(html, /class=["']gc-skip-link["'][^>]*href=["']#main-content["']/i);
  assert.match(html, /<main\b[^>]*id=["']main-content["']/i);
});

test("keyboard focus and reduced-motion preferences have explicit CSS support", () => {
  const css = read("styles.css");
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion\s*:\s*reduce/);
  assert.match(css, /@media\s*\(max-width\s*:/);
});

test("core first-load source files remain inside the agreed uncompressed budgets", () => {
  const budgets = [
    ["index.html", 80 * 1024],
    ["styles.css", 180 * 1024],
    ["game.js", 500 * 1024],
    ["world2d.js", 220 * 1024]
  ];
  for (const [path, limit] of budgets) {
    assert.ok(bytes(path) <= limit, path+" exceeds its uncompressed source budget of "+limit+" bytes");
  }
});

test("the interactive 3D preview is keyboard focusable and documents camera controls", () => {
  const html = read("index.html");
  const world3d = read("world3d.js");
  const onboarding = read("game.js");
  assert.match(html, /id=["']gc3d-canvas["'][^>]*aria-describedby=["']gc3d-controls-description["'][^>]*tabindex=["']0["']/i);
  assert.match(html, /id=["']gc3d-controls-description["'][\s\S]*?arrow keys to rotate, \+ \/ − to zoom/i);
  assert.match(world3d, /canvas\.addEventListener\(['"]keydown['"]/);
  assert.match(world3d, /camera\.lowerBetaLimit/);
  assert.match(world3d, /camera\.upperBetaLimit/);
  assert.match(world3d, /camera\.lowerRadiusLimit/);
  assert.match(world3d, /camera\.upperRadiusLimit/);
  assert.match(onboarding, /id=["']gc-onboarding-3d-canvas["'][^>]*aria-describedby=["']gc-onboarding-3d-controls["'][^>]*tabindex=["']0["']/i);
  assert.match(onboarding, /id=["']gc-onboarding-3d-controls["'][\s\S]*?arrow keys to rotate and plus or minus to zoom/i);
  assert.match(world3d, /canvas\.addEventListener\(['"]keydown['"]/);
});

test("the focused 3D canvas keeps a visible keyboard focus indicator", () => {
  const css = read("styles.css");
  assert.match(css, /#gc3d-canvas:focus-visible\s*\{[^}]*outline:\s*3px solid/i);
});
