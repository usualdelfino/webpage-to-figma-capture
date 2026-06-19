/*
 * Figma Plugin API template for use_figma.
 *
 * Paste/adapt this code into a use_figma call after loading figma-use.
 * Fill config.frames with captured node IDs, names, and metadata.
 */
(async function () {
  const config = {
    title: "Webpage capture",
    startX: 0,
    startY: 0,
    gap: 96,
    frames: [
      // { nodeId: "1:2", name: "Capture / Desktop 1440", meta: ["URL: https://example.com", "Viewport: 1440 x 900"] },
    ],
  };

  function solid(hex) {
    const clean = hex.replace("#", "");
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

  async function textNode(value, x, y, size = 13, color = "#111827") {
    await figma.loadFontAsync({ family: "Inter", style: "Regular" });
    const text = figma.createText();
    text.characters = value;
    text.fontName = { family: "Inter", style: "Regular" };
    text.fontSize = size;
    text.lineHeight = { unit: "PIXELS", value: Math.round(size * 1.45) };
    text.fills = [solid(color)];
    text.x = x;
    text.y = y;
    return text;
  }

  async function resolveFrames() {
    if (config.frames.length) {
      const result = [];
      for (const item of config.frames) {
        const node = await figma.getNodeByIdAsync(item.nodeId);
        if (node && "x" in node && "y" in node) result.push({ ...item, node });
      }
      return result;
    }
    return figma.currentPage.selection
      .filter((node) => "x" in node && "y" in node)
      .map((node, index) => ({
        node,
        name: `Capture / ${String(index + 1).padStart(2, "0")}`,
        meta: [],
      }));
  }

  const frames = await resolveFrames();
  if (!frames.length) {
    figma.notify("No capture frames found. Select frames or fill config.frames.");
    return;
  }

  await textNode(config.title, config.startX, config.startY - 72, 24, "#111827");

  let cursorX = config.startX;
  for (const item of frames) {
    item.node.name = item.name;
    item.node.x = cursorX;
    item.node.y = config.startY;

    await textNode(item.name, item.node.x, item.node.y - 34, 14, "#111827");
    if (item.meta && item.meta.length) {
      await textNode(item.meta.join("  |  "), item.node.x, item.node.y - 14, 10, "#6B7280");
    }

    cursorX += item.node.width + config.gap;
  }

  figma.viewport.scrollAndZoomIntoView(frames.map((item) => item.node));
  figma.notify(`Organized ${frames.length} capture frame(s).`);
})();
