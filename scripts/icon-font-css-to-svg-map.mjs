#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

function usage() {
  console.error("Usage: node icon-font-css-to-svg-map.mjs --css icons.css --svg-font icons.svg [--out icon-map.json]");
  process.exit(1);
}

function parseArgs(argv) {
  const result = {};
  for (let i = 0; i < argv.length; i += 1) {
    const key = argv[i];
    const value = argv[i + 1];
    if (!key.startsWith("--") || value == null || value.startsWith("--")) usage();
    result[key.slice(2)] = value;
    i += 1;
  }
  if (!result.css || !result["svg-font"]) usage();
  return result;
}

function decodeEntity(value) {
  return String(value)
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, decimal) => String.fromCodePoint(Number.parseInt(decimal, 10)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function cssContentToCodepoint(content) {
  const trimmed = content.replace(/^["']|["']$/g, "");
  const escaped = trimmed.match(/\\([0-9a-f]{1,6})\s?/i);
  if (escaped) return Number.parseInt(escaped[1], 16);
  const decoded = decodeEntity(trimmed);
  return decoded.codePointAt(0);
}

function attrs(tag) {
  const output = {};
  for (const match of tag.matchAll(/([a-zA-Z:-]+)\s*=\s*"([^"]*)"/g)) {
    output[match[1]] = decodeEntity(match[2]);
  }
  return output;
}

function iconNameFromSelector(selector) {
  const classes = Array.from(selector.matchAll(/\.([_a-zA-Z][\w-]*)/g)).map((match) => match[1]);
  const styleClass = /^(ki|ki-duotone|ki-outline|ki-solid|ki-filled|fa|fas|far|fab|icon|svg|before|after)$/i;
  return (
    classes.find((name) => !/^path\d+$/i.test(name) && !styleClass.test(name)) ||
    classes[0] ||
    selector.trim()
  );
}

function parseCssIcons(css) {
  const icons = [];
  for (const match of css.matchAll(/([^{}]+)\{([^{}]*content\s*:\s*["'][^"']+["'][^{}]*)\}/g)) {
    const selector = match[1].trim();
    const body = match[2];
    const contentMatch = body.match(/content\s*:\s*(["'][^"']+["'])/);
    if (!contentMatch) continue;
    const codepoint = cssContentToCodepoint(contentMatch[1]);
    if (!Number.isFinite(codepoint)) continue;
    icons.push({
      name: iconNameFromSelector(selector),
      selector,
      unicode: `U+${codepoint.toString(16).toUpperCase().padStart(4, "0")}`,
      codepoint,
    });
  }
  return icons;
}

function parseSvgFont(svg) {
  const face = svg.match(/<font-face\b[^>]*>/i);
  const faceAttrs = face ? attrs(face[0]) : {};
  const fontTag = svg.match(/<font\b[^>]*>/i);
  const fontAttrs = fontTag ? attrs(fontTag[0]) : {};
  const unitsPerEm = Number.parseFloat(faceAttrs["units-per-em"] || "1024");
  const defaultAdvance = Number.parseFloat(fontAttrs["horiz-adv-x"] || unitsPerEm || 1024);
  const glyphs = new Map();

  for (const match of svg.matchAll(/<glyph\b[^>]*>/gi)) {
    const glyphAttrs = attrs(match[0]);
    if (!glyphAttrs.unicode || !glyphAttrs.d) continue;
    const codepoint = glyphAttrs.unicode.codePointAt(0);
    glyphs.set(codepoint, {
      unicode: `U+${codepoint.toString(16).toUpperCase().padStart(4, "0")}`,
      path: glyphAttrs.d,
      horizAdvX: Number.parseFloat(glyphAttrs["horiz-adv-x"] || defaultAdvance),
      unitsPerEm,
    });
  }

  return { unitsPerEm, defaultAdvance, glyphs };
}

const args = parseArgs(process.argv.slice(2));
const css = fs.readFileSync(args.css, "utf8");
const svg = fs.readFileSync(args["svg-font"], "utf8");
const cssIcons = parseCssIcons(css);
const font = parseSvgFont(svg);
const icons = cssIcons.map((icon) => {
  const glyph = font.glyphs.get(icon.codepoint);
  return {
    name: icon.name,
    selector: icon.selector,
    unicode: icon.unicode,
    matched: Boolean(glyph),
    svg: glyph
      ? {
          viewBox: `0 0 ${Math.round(glyph.horizAdvX)} ${Math.round(glyph.unitsPerEm)}`,
          path: glyph.path,
          transform: `scale(1,-1) translate(0,-${Math.round(glyph.unitsPerEm)})`,
        }
      : null,
  };
});

const output = {
  generatedAt: new Date().toISOString(),
  css: path.resolve(args.css),
  svgFont: path.resolve(args["svg-font"]),
  unitsPerEm: font.unitsPerEm,
  icons,
  summary: {
    cssIconCount: cssIcons.length,
    matchedCount: icons.filter((icon) => icon.matched).length,
    unmatchedCount: icons.filter((icon) => !icon.matched).length,
  },
};

const outPath = args.out || path.join(path.dirname(args.css), "icon-font-svg-map.json");
fs.writeFileSync(outPath, `${JSON.stringify(output, null, 2)}\n`);
console.log(`Wrote ${outPath}`);
