async function setupPortrait() {
  const source = document.querySelector("#portraitSource");
  const frame = document.querySelector("#portraitFrame");
  const canvas = document.querySelector("#portraitCanvas");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

  try {
    await source.decode();
  } catch {
    // The original image remains visible when decoding fails.
    return;
  }

  const columns = 87;
  const rows = 65;
  const sampler = document.createElement("canvas");
  sampler.width = columns;
  sampler.height = rows;
  const sampleContext = sampler.getContext("2d", { willReadFrequently: true });
  const context = canvas.getContext("2d");
  if (!sampleContext || !context) return;

  // Trace the LinkedIn portrait in reference coordinates, then sample the local image.
  const outline = [
    [41, 360], [50, 310], [61, 280], [74, 263], [99, 252], [130, 241],
    [156, 225], [168, 207], [169, 191], [158, 174], [149, 173],
    [142, 161], [141, 131], [146, 127], [146, 105], [142, 82],
    [147, 67], [163, 49], [185, 40], [214, 35], [242, 38], [262, 47],
    [273, 64], [273, 102], [268, 125], [276, 129], [276, 148], [267, 167],
    [260, 170], [250, 189], [255, 199], [273, 220], [303, 232], [332, 244],
    [355, 257], [369, 271], [376, 311], [378, 360],
  ];
  const crop = { x: 45, y: 18, width: 330, height: 346 };
  sampleContext.beginPath();
  outline.forEach(([x, y], i) => {
    const toX = ((x - crop.x) / crop.width) * columns;
    const toY = ((y - crop.y) / crop.height) * rows;
    if (i === 0) sampleContext.moveTo(toX, toY);
    else sampleContext.lineTo(toX, toY);
  });
  sampleContext.closePath();
  sampleContext.clip();
  const scaleX = source.naturalWidth / 411;
  const scaleY = source.naturalHeight / 550;
  sampleContext.drawImage(
    source, crop.x * scaleX, crop.y * scaleY, crop.width * scaleX, crop.height * scaleY,
    0, 0, columns, rows,
  );

  let pixels;
  try {
    pixels = sampleContext.getImageData(0, 0, columns, rows).data;
  } catch {
    // Some browsers block pixel reads when the page is opened from disk.
    return;
  }
  const ramp = " .:;=+x%#@";
  const variants = "01{}[]/\\-+*";
  const cellWidth = canvas.width / columns;
  const cellHeight = canvas.height / rows;
  const cells = Array.from({ length: columns * rows }, (_, index) => {
    const offset = index * 4;
    const lightness = (0.2126 * pixels[offset] + 0.7152 * pixels[offset + 1] + 0.0722 * pixels[offset + 2]) / 255;
    const x = (index % columns + 0.5) * cellWidth;
    const y = (Math.floor(index / columns) + 0.5) * cellHeight;
    const fade = Math.min(1, (canvas.height - y) / (canvas.height * .17));
    const opacity = pixels[offset + 3] / 255 * fade;
    const density = Math.min(1, lightness * 2.15);
    const seed = Math.imul(index + 1, 0x9e3779b1) >>> 0;
    return { x, y, density, opacity, seed };
  }).filter(({ opacity }) => opacity >= 0.1);

  let pointer = null;
  let frameRequest = 0;
  let idleTimer = null;
  let idleStartedAt = null;
  let inView = false;
  let ink = "#7d2b24";
  let highlight = "#b12c24";
  let glyphFont = "";
  const stillFrame = document.createElement("canvas");
  stillFrame.width = canvas.width;
  stillFrame.height = canvas.height;
  const stillContext = stillFrame.getContext("2d");
  if (!stillContext) return;
  let stillReady = false;

  function readPalette() {
    const palette = getComputedStyle(frame);
    ink = palette.getPropertyValue("--portrait-ink").trim();
    highlight = palette.getPropertyValue("--portrait-highlight").trim();
    glyphFont = `12px ${palette.getPropertyValue("--mono")}`;
    stillReady = false;
  }

  function paintPortrait(target, point) {
    target.clearRect(0, 0, canvas.width, canvas.height);
    target.font = glyphFont;
    target.textAlign = "center";
    target.textBaseline = "middle";
    cells.forEach(({ x, y, density, opacity }) => {
      const glow = point ? Math.max(0, 1 - Math.hypot(x - point.x, y - point.y) / 110) : 0;
      const characterIndex = Math.min(ramp.length - 1, Math.round((density + glow * 0.22) * (ramp.length - 1)));
      target.fillStyle = glow > 0.22 ? highlight : ink;
      target.globalAlpha = Math.min(1, 0.18 + density * 0.78 + glow * 0.25) * opacity;
      target.fillText(ramp[characterIndex], x, y + Math.sin(x / 18 + y / 29) * glow * 2);
    });
    target.globalAlpha = 1;
  }

  function draw(time) {
    frameRequest = 0;
    if (pointer) {
      paintPortrait(context, pointer);
      return;
    }

    if (!stillReady) {
      paintPortrait(stillContext, null);
      stillReady = true;
    }
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(stillFrame, 0, 0);

    const elapsed = idleStartedAt === null ? -1 : time - idleStartedAt;
    if (elapsed < 0) return;
    const cycle = 2400;
    const tick = Math.floor(elapsed / cycle);
    const blend = Math.sin(Math.PI * (elapsed % cycle) / cycle) ** 2 * 0.16;
    // Only a few glyphs drift at a time. All other pixels retain the still frame.
    context.font = glyphFont;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillStyle = ink;
    cells.forEach(({ x, y, density, opacity, seed }) => {
      if (density <= 0.25 || seed % 197 !== tick % 197) return;
      context.globalAlpha = blend * opacity;
      context.fillText(variants[(seed + tick) % variants.length], x, y + 0.35);
    });
    context.globalAlpha = 1;
  }

  function scheduleDraw() {
    if (!frameRequest) frameRequest = requestAnimationFrame(draw);
  }

  readPalette();
  draw(performance.now());
  document.fonts.ready.then(() => {
    stillReady = false;
    scheduleDraw();
  });
  canvas.hidden = false;
  frame.dataset.rendered = "true";
  function syncMotion() {
    const animate = inView && !document.hidden && !motion.matches;
    if (animate && idleTimer === null) {
      idleStartedAt = performance.now() + 3000;
      idleTimer = setInterval(() => {
        if (performance.now() >= idleStartedAt) scheduleDraw();
      }, 220);
    }
    if (!animate) {
      clearInterval(idleTimer);
      idleTimer = null;
      pointer = null;
      idleStartedAt = null;
    }
    scheduleDraw();
  }

  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    syncMotion();
  }).observe(frame);
  motion.addEventListener("change", syncMotion);
  document.addEventListener("visibilitychange", syncMotion);
  syncMotion();

  frame.addEventListener("pointermove", (event) => {
    if (motion.matches || event.pointerType === "touch") return;
    const bounds = canvas.getBoundingClientRect();
    pointer = {
      x: (event.clientX - bounds.left) * canvas.width / bounds.width,
      y: (event.clientY - bounds.top) * canvas.height / bounds.height,
    };
    scheduleDraw();
  });

  frame.addEventListener("pointerleave", () => {
    pointer = null;
    scheduleDraw();
  });

  new MutationObserver(() => {
    readPalette();
    scheduleDraw();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
}

setupPortrait();
