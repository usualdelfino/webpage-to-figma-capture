/*
 * Browser-side audit helper for webpage-to-figma-capture.
 *
 * Run in a page context. It returns JSON describing scroll containers,
 * visual token candidates, lazy-load risks, images, icon fonts, and
 * pseudo-element icons.
 *
 * Example:
 *   const audit = await window.webpageToFigmaAudit({ warmup: true });
 */
(function () {
  const transparentValues = new Set([
    "transparent",
    "rgba(0, 0, 0, 0)",
    "rgba(0,0,0,0)",
  ]);

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  function isVisible(el) {
    const rect = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    return (
      rect.width > 0 &&
      rect.height > 0 &&
      style.display !== "none" &&
      style.visibility !== "hidden" &&
      Number(style.opacity || "1") > 0
    );
  }

  function cssPath(el) {
    if (!el || el.nodeType !== 1) return "";
    if (el.id) return `#${CSS.escape(el.id)}`;
    const parts = [];
    let node = el;
    while (node && node.nodeType === 1 && node !== document.body && parts.length < 5) {
      let part = node.localName;
      const classNames = Array.from(node.classList || [])
        .filter((name) => /^[a-zA-Z0-9_-]+$/.test(name))
        .slice(0, 3);
      if (classNames.length) {
        part += `.${classNames.map((name) => CSS.escape(name)).join(".")}`;
      } else if (node.parentElement) {
        const siblings = Array.from(node.parentElement.children).filter(
          (sibling) => sibling.localName === node.localName,
        );
        if (siblings.length > 1) {
          part += `:nth-of-type(${siblings.indexOf(node) + 1})`;
        }
      }
      parts.unshift(part);
      node = node.parentElement;
    }
    return parts.join(" > ");
  }

  function addCount(map, key, sample) {
    if (!key || transparentValues.has(String(key).toLowerCase())) return;
    const item = map.get(key) || { value: key, count: 0, samples: [] };
    item.count += 1;
    if (sample && item.samples.length < 5) item.samples.push(sample);
    map.set(key, item);
  }

  function topValues(map, limit) {
    return Array.from(map.values())
      .sort((a, b) => b.count - a.count || String(a.value).localeCompare(String(b.value)))
      .slice(0, limit);
  }

  function pseudoContent(el, pseudo) {
    const style = getComputedStyle(el, pseudo);
    const content = style.content;
    if (!content || content === "none" || content === "normal" || content === '""') {
      return null;
    }
    return {
      pseudo,
      content,
      fontFamily: style.fontFamily,
      color: style.color,
      fontSize: style.fontSize,
      selector: cssPath(el),
      className: el.className || "",
    };
  }

  function inspectScrollContainers() {
    const containers = [];
    const doc = document.documentElement;
    const body = document.body;

    if (Math.max(doc.scrollHeight, body.scrollHeight) > window.innerHeight + 8) {
      containers.push({
        selector: "window",
        scrollWidth: Math.max(doc.scrollWidth, body.scrollWidth),
        scrollHeight: Math.max(doc.scrollHeight, body.scrollHeight),
        clientWidth: window.innerWidth,
        clientHeight: window.innerHeight,
        overflowX: getComputedStyle(body).overflowX,
        overflowY: getComputedStyle(body).overflowY,
      });
    }

    for (const el of document.querySelectorAll("body *")) {
      const style = getComputedStyle(el);
      const scrollY = el.scrollHeight > el.clientHeight + 8;
      const scrollX = el.scrollWidth > el.clientWidth + 8;
      const overflowHints = `${style.overflow} ${style.overflowX} ${style.overflowY}`;
      const canScroll = /(auto|scroll|overlay)/.test(overflowHints);
      if ((scrollX || scrollY) && canScroll && isVisible(el)) {
        const rect = el.getBoundingClientRect();
        containers.push({
          selector: cssPath(el),
          scrollWidth: el.scrollWidth,
          scrollHeight: el.scrollHeight,
          clientWidth: el.clientWidth,
          clientHeight: el.clientHeight,
          rect: {
            x: Math.round(rect.x),
            y: Math.round(rect.y),
            width: Math.round(rect.width),
            height: Math.round(rect.height),
          },
          overflowX: style.overflowX,
          overflowY: style.overflowY,
        });
      }
    }

    return containers.sort((a, b) => b.scrollHeight - a.scrollHeight);
  }

  async function warmupLazyContent(containers) {
    const positions = [0, 0.25, 0.5, 0.75, 1];
    for (const container of containers) {
      if (container.selector === "window") {
        const maxY = Math.max(
          document.documentElement.scrollHeight,
          document.body.scrollHeight,
        ) - window.innerHeight;
        for (const ratio of positions) {
          window.scrollTo(0, Math.max(0, Math.round(maxY * ratio)));
          await wait(180);
        }
        window.scrollTo(0, 0);
        continue;
      }

      const el = document.querySelector(container.selector);
      if (!el) continue;
      const maxY = el.scrollHeight - el.clientHeight;
      const maxX = el.scrollWidth - el.clientWidth;
      for (const ratio of positions) {
        el.scrollTop = Math.max(0, Math.round(maxY * ratio));
        el.scrollLeft = Math.max(0, Math.round(maxX * ratio));
        await wait(180);
      }
      el.scrollTop = 0;
      el.scrollLeft = 0;
    }
  }

  async function waitForStableAssets(timeoutMs) {
    const timeout = wait(timeoutMs || 2500);
    const fontReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    const imageReady = Promise.all(
      Array.from(document.images)
        .filter((img) => !img.complete)
        .slice(0, 100)
        .map(
          (img) =>
            new Promise((resolve) => {
              img.addEventListener("load", resolve, { once: true });
              img.addEventListener("error", resolve, { once: true });
            }),
        ),
    );
    await Promise.race([Promise.all([fontReady, imageReady]), timeout]);
  }

  async function audit(options = {}) {
    const containers = inspectScrollContainers();
    if (options.warmup) {
      await warmupLazyContent(containers);
      await waitForStableAssets(options.assetTimeoutMs || 2500);
    }

    const colorMap = new Map();
    const radiusMap = new Map();
    const fontMap = new Map();
    const shadowMap = new Map();
    const borderMap = new Map();
    const pseudoIcons = [];
    const iconFontFamilies = new Set();
    const elements = Array.from(document.querySelectorAll("body *")).filter(isVisible).slice(0, 3000);

    for (const el of elements) {
      const style = getComputedStyle(el);
      const selector = cssPath(el);
      addCount(colorMap, `color:${style.color}`, selector);
      addCount(colorMap, `background:${style.backgroundColor}`, selector);
      addCount(colorMap, `border:${style.borderTopColor}`, selector);

      if (style.borderRadius && style.borderRadius !== "0px") {
        addCount(radiusMap, style.borderRadius, selector);
      }

      addCount(
        fontMap,
        `${style.fontFamily} / ${style.fontSize} / ${style.fontWeight} / ${style.lineHeight}`,
        selector,
      );

      if (style.boxShadow && style.boxShadow !== "none") {
        addCount(shadowMap, style.boxShadow, selector);
      }

      if (style.borderTopWidth !== "0px" && style.borderTopStyle !== "none") {
        addCount(borderMap, `${style.borderTopWidth} ${style.borderTopStyle} ${style.borderTopColor}`, selector);
      }

      for (const pseudo of ["::before", "::after"]) {
        const icon = pseudoContent(el, pseudo);
        if (icon) {
          pseudoIcons.push(icon);
          if (/icon|keen|fontawesome|remix|material|glyph|symbol/i.test(icon.fontFamily)) {
            iconFontFamilies.add(icon.fontFamily);
          }
        }
      }
    }

    const images = Array.from(document.images).map((img) => ({
      selector: cssPath(img),
      src: img.currentSrc || img.src,
      complete: img.complete,
      naturalWidth: img.naturalWidth,
      naturalHeight: img.naturalHeight,
      renderedWidth: Math.round(img.getBoundingClientRect().width),
      renderedHeight: Math.round(img.getBoundingClientRect().height),
    }));

    const result = {
      page: {
        url: location.href,
        title: document.title,
        capturedAt: new Date().toISOString(),
        viewport: {
          width: window.innerWidth,
          height: window.innerHeight,
          devicePixelRatio: window.devicePixelRatio,
        },
      },
      scrollContainers: inspectScrollContainers(),
      tokens: {
        colors: topValues(colorMap, 80),
        radii: topValues(radiusMap, 40),
        fonts: topValues(fontMap, 40),
        shadows: topValues(shadowMap, 30),
        borders: topValues(borderMap, 30),
      },
      assets: {
        images,
        missingImages: images.filter((img) => !img.complete || img.naturalWidth === 0).length,
        canvasCount: document.querySelectorAll("canvas").length,
        videoCount: document.querySelectorAll("video").length,
        iframeCount: document.querySelectorAll("iframe").length,
      },
      icons: {
        pseudoElementCount: pseudoIcons.length,
        iconFontFamilies: Array.from(iconFontFamilies),
        pseudoElements: pseudoIcons.slice(0, 300),
      },
    };

    window.__WEBPAGE_TO_FIGMA_AUDIT__ = result;
    return result;
  }

  window.webpageToFigmaAudit = audit;
})();
