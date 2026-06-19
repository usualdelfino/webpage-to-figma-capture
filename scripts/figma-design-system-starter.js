/*
 * Figma Plugin API template for use_figma.
 *
 * Paste/adapt this code into a use_figma call after loading figma-use.
 * Replace tokenData with JSON produced by scripts/normalize-tokens.mjs.
 */
(async function () {
  const tokenData = {
    source: {},
    colors: { primitives: [], semantics: [] },
    radii: [],
    typography: [],
    shadows: [],
    borders: [],
  };

  const origin = { x: 0, y: 0 };

  function solid(hex) {
    const clean = String(hex || "#000000").replace("#", "").slice(0, 6).padEnd(6, "0");
    const number = Number.parseInt(clean, 16);
    return {
      type: "SOLID",
      color: {
        r: ((number >> 16) & 255) / 255,
        g: ((number >> 8) & 255) / 255,
        b: (number & 255) / 255,
      },
    };
  }

  async function createText(value, x, y, size = 12, color = "#111827", style = "Regular") {
    await figma.loadFontAsync({ family: "Inter", style });
    const text = figma.createText();
    text.characters = String(value);
    text.fontName = { family: "Inter", style };
    text.fontSize = size;
    text.lineHeight = { unit: "PIXELS", value: Math.round(size * 1.45) };
    text.fills = [solid(color)];
    text.x = x;
    text.y = y;
    return text;
  }

  function createFrame(name, x, y, width, height) {
    const frame = figma.createFrame();
    frame.name = name;
    frame.x = x;
    frame.y = y;
    frame.resize(width, height);
    frame.fills = [solid("#FFFFFF")];
    frame.strokes = [solid("#E5E7EB")];
    frame.cornerRadius = 8;
    return frame;
  }

  async function createColorTable(x, y) {
    const frame = createFrame("Design system / Color tokens", x, y, 520, 520);
    await createText("Color tokens", x + 24, y + 22, 20, "#111827", "Semi Bold");
    const colors = [
      ...(tokenData.colors?.semantics || []).map((item) => ({ ...item, group: "semantic" })),
      ...(tokenData.colors?.primitives || []).slice(0, 24).map((item) => ({ ...item, group: "primitive" })),
    ];

    let rowY = y + 68;
    for (const item of colors.slice(0, 32)) {
      const swatch = figma.createRectangle();
      swatch.name = `Swatch / ${item.name}`;
      swatch.resize(28, 28);
      swatch.x = x + 24;
      swatch.y = rowY;
      swatch.cornerRadius = 6;
      swatch.fills = [solid(item.value)];
      frame.appendChild(swatch);
      const name = await createText(`${item.name}`, x + 64, rowY + 1, 11, "#111827");
      const value = await createText(`${item.value}  ${item.group}`, x + 260, rowY + 1, 11, "#6B7280");
      frame.appendChild(name);
      frame.appendChild(value);
      rowY += 36;
    }
    return frame;
  }

  async function createTokenList(name, items, x, y) {
    const frame = createFrame(`Design system / ${name}`, x, y, 420, 320);
    await createText(name, x + 24, y + 22, 18, "#111827", "Semi Bold");
    let rowY = y + 64;
    for (const item of (items || []).slice(0, 12)) {
      const line = await createText(`${item.name}: ${item.value}`, x + 24, rowY, 11, "#374151");
      frame.appendChild(line);
      rowY += 24;
    }
    return frame;
  }

  async function createButtonStarters(x, y) {
    const frame = createFrame("Components / Button starters", x, y, 520, 260);
    await createText("Button starters", x + 24, y + 22, 20, "#111827", "Semi Bold");
    const variants = [
      { name: "Primary / Default", bg: tokenData.colors?.semantics?.find((item) => item.name === "action/primary/background")?.value || "#2563EB", fg: "#FFFFFF" },
      { name: "Secondary / Default", bg: "#F3F4F6", fg: "#111827" },
      { name: "Primary / Disabled", bg: "#D1D5DB", fg: "#6B7280" },
    ];

    let xPos = x + 24;
    for (const variant of variants) {
      const component = figma.createComponent();
      component.name = `Button / ${variant.name}`;
      component.resize(144, 40);
      component.x = xPos;
      component.y = y + 76;
      component.cornerRadius = 8;
      component.fills = [solid(variant.bg)];

      const label = await createText(variant.name.split(" / ")[0], component.x + 32, component.y + 11, 12, variant.fg, "Semi Bold");
      component.appendChild(label);
      frame.appendChild(component);
      xPos += 160;
    }
    return frame;
  }

  await createText("Webpage capture design system starter", origin.x, origin.y - 64, 26, "#111827", "Semi Bold");
  await createText(`Source: ${tokenData.source?.url || "unknown"}`, origin.x, origin.y - 30, 12, "#6B7280");
  await createColorTable(origin.x, origin.y);
  await createTokenList("Radius tokens", tokenData.radii, origin.x + 560, origin.y);
  await createTokenList("Typography tokens", tokenData.typography, origin.x + 560, origin.y + 360);
  await createTokenList("Shadow tokens", tokenData.shadows, origin.x + 1020, origin.y);
  await createButtonStarters(origin.x, origin.y + 560);

  figma.notify("Created design system starter from token data.");
})();
