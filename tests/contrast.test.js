import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const css = readFileSync(new URL("../src/styles/global.css", import.meta.url), "utf8");

function token(name) {
  const match = css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`));
  assert.ok(match, `Missing colour token --${name}`);
  return match[1];
}

function channel(hex) {
  const value = Number.parseInt(hex, 16) / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function luminance(hex) {
  const rgb = hex.slice(1);
  const r = channel(rgb.slice(0, 2));
  const g = channel(rgb.slice(2, 4));
  const b = channel(rgb.slice(4, 6));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const lighter = Math.max(luminance(a), luminance(b));
  const darker = Math.min(luminance(a), luminance(b));
  return (lighter + 0.05) / (darker + 0.05);
}

test("interface colours clear WCAG AA", () => {
  const pairs = [
    ["ink", "paper", 7],
    ["ink-soft", "paper", 7],
    ["muted", "paper", 4.5],
    ["moss", "paper", 4.5],
    ["on-seal", "seal", 4.5],
    ["on-seal", "seal-dark", 4.5],
    ["paper", "moss", 4.5],
    ["footer-text", "moss-deep", 7],
    ["footer-muted", "moss-deep", 4.5],
    ["seal-dark", "paper", 4.5],
  ];
  for (const [foreground, background, minimum] of pairs) {
    const ratio = contrast(token(foreground), token(background));
    assert.ok(ratio >= minimum, `${foreground} on ${background} is ${ratio.toFixed(2)}, need ${minimum}`);
  }
  assert.ok(contrast(token("seal"), token("paper")) >= 3, "seal on paper should stay readable for large numerals");
});
