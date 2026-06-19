#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

function usage() {
  console.error("Usage: node normalize-tokens.mjs <browser-audit.json> [out.json]");
  process.exit(1);
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function writeJson(filePath, value) {
  fs.writeFileSync(filePath, `${JSON.stringify(value, null, 2)}\n`);
}

function parseRgb(value) {
  const match = String(value).match(/rgba?\(([^)]+)\)/i);
  if (!match) return null;
  const parts = match[1].split(",").map((part) => part.trim());
  const [r, g, b] = parts.map((part) => Number.parseFloat(part));
  const alpha = parts[3] == null ? 1 : Number.parseFloat(parts[3]);
  if (![r, g, b, alpha].every(Number.isFinite) || alpha === 0) return null;
  return {
    r: Math.max(0, Math.min(255, Math.round(r))),
    g: Math.max(0, Math.min(255, Math.round(g))),
    b: Math.max(0, Math.min(255, Math.round(b))),
    a: Math.max(0, Math.min(1, alpha)),
  };
}

function toHex(color) {
  const channel = (number) => number.toString(16).padStart(2, "0");
  return `#${channel(color.r)}${channel(color.g)}${channel(color.b)}`.toUpperCase();
}

function luminance(color) {
  const srgb = [color.r, color.g, color.b].map((value) => {
    const v = value / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
}

function classifyColor(hex, property) {
  if (/border/i.test(property)) return "border";
  if (/background/i.test(property)) return "surface";
  return "text";
}

function normalizeColors(colors = []) {
  const grouped = new Map();
  for (const item of colors) {
    const [property, raw] = String(item.value).split(/:(.+)/);
    const parsed = parseRgb(raw);
    if (!parsed) continue;
    const hex = toHex(parsed);
    const existing = grouped.get(hex) || {
      value: hex,
      count: 0,
      luminance: Number(luminance(parsed).toFixed(4)),
      uses: new Set(),
      samples: [],
    };
    existing.count += item.count || 0;
    existing.uses.add(classifyColor(hex, property));
    for (const sample of item.samples || []) {
      if (existing.samples.length < 8) existing.samples.push(sample);
    }
    grouped.set(hex, existing);
  }

  return Array.from(grouped.values())
    .map((item, index) => ({
      name: `color/${String(index + 1).padStart(2, "0")}`,
      value: item.value,
      count: item.count,
      luminance: item.luminance,
      suggestedUses: Array.from(item.uses).sort(),
      samples: item.samples,
    }))
    .sort((a, b) => b.count - a.count || a.luminance - b.luminance);
}

function normalizeSimple(values = [], prefix, limit = 40) {
  return values.slice(0, limit).map((item, index) => ({
    name: `${prefix}/${String(index + 1).padStart(2, "0")}`,
    value: item.value,
    count: item.count || 0,
    samples: item.samples || [],
  }));
}

function buildSemanticColorSuggestions(colors) {
  const byUse = {
    text: colors.filter((item) => item.suggestedUses.includes("text")),
    surface: colors.filter((item) => item.suggestedUses.includes("surface")),
    border: colors.filter((item) => item.suggestedUses.includes("border")),
  };
  return [
    { name: "text/primary", value: byUse.text[0]?.value || colors[0]?.value || "#000000" },
    { name: "text/secondary", value: byUse.text[1]?.value || byUse.text[0]?.value || "#666666" },
    { name: "surface/default", value: byUse.surface[0]?.value || "#FFFFFF" },
    { name: "surface/subtle", value: byUse.surface[1]?.value || byUse.surface[0]?.value || "#F5F5F5" },
    { name: "border/default", value: byUse.border[0]?.value || "#E5E7EB" },
    { name: "action/primary/background", value: colors.find((item) => item.luminance > 0.05 && item.luminance < 0.65)?.value || colors[0]?.value || "#2563EB" },
  ];
}

const [inputPath, outputPath] = process.argv.slice(2);
if (!inputPath) usage();

const audit = readJson(inputPath);
const colors = normalizeColors(audit.tokens?.colors || []);
const output = {
  generatedAt: new Date().toISOString(),
  source: audit.page || {},
  colors: {
    primitives: colors,
    semantics: buildSemanticColorSuggestions(colors),
  },
  radii: normalizeSimple(audit.tokens?.radii || [], "radius"),
  typography: normalizeSimple(audit.tokens?.fonts || [], "type"),
  shadows: normalizeSimple(audit.tokens?.shadows || [], "shadow"),
  borders: normalizeSimple(audit.tokens?.borders || [], "border"),
};

const finalOutput = outputPath || path.join(path.dirname(inputPath), "design-token-candidates.json");
writeJson(finalOutput, output);
console.log(`Wrote ${finalOutput}`);
