// Derive a height field from luminance and add light at the same pixel positions.
(() => {
  const namespace = "http://www.w3.org/2000/svg";

  function element(name, attributes = {}) {
    const node = document.createElementNS(namespace, name);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    return node;
  }

  function lightFilter(id) {
    const filter = element("filter", {
      id, x:"0%", y:"0%", width:"100%", height:"100%",
      "color-interpolation-filters":"linearRGB"
    });
    const luminance = element("feColorMatrix", {
      in:"SourceGraphic", type:"matrix", result:"heightField",
      values:"0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.2126 0.7152 0.0722 0 0"
    });
    const smooth = element("feGaussianBlur", { in:"heightField", stdDeviation:".65", result:"softHeight" });
    const specular = element("feSpecularLighting", {
      in:"softHeight", surfaceScale:"3.1", specularConstant:".34",
      specularExponent:"18", "lighting-color":"#fff3dd", result:"shine"
    });
    const point = element("fePointLight", { x:0, y:0, z:72 });
    specular.append(point);
    const limit = element("feComponentTransfer", { in:"shine", result:"softShine" });
    limit.append(element("feFuncA", { type:"linear", slope:".52" }));
    const clip = element("feComposite", { in:"softShine", in2:"SourceAlpha", operator:"in", result:"paintShine" });
    const blend = element("feBlend", { in:"paintShine", in2:"SourceGraphic", mode:"screen" });
    filter.append(luminance, smooth, specular, limit, clip, blend);
    return {
      filter,
      aim(x, y, z) {
        point.setAttribute("x", x.toFixed(2));
        point.setAttribute("y", y.toFixed(2));
        point.setAttribute("z", z.toFixed(2));
      }
    };
  }

  function brushMask(id) {
    const alpha = element("radialGradient", { id:id + "-alpha", r:"58%" });
    for (const [offset, opacity] of [["0%", 1], ["56%", 1], ["82%", .6], ["100%", 0]]) {
      alpha.append(element("stop", { offset, "stop-color":"white", "stop-opacity":opacity }));
    }
    const mask = element("mask", {
      id, x:0, y:0, maskUnits:"userSpaceOnUse",
      maskContentUnits:"userSpaceOnUse", "mask-type":"alpha"
    });
    mask.style.maskType = "alpha";
    const stamps = Array.from({ length:14 }, () => {
      const path = element("path", { fill:"url(#" + id + "-alpha)", opacity:0 });
      mask.append(path);
      return path;
    });
    return { alpha, mask, stamps };
  }

  function stamp(path, { x, y, radius, phase, opacity }) {
    const outline = [];
    for (let i = 0; i < 40; i++) {
      const angle = i / 40 * Math.PI * 2;
      const edge = 1 + .12 * Math.sin(3 * angle + phase) + .055 * Math.cos(5 * angle - phase * 1.4);
      const px = x + Math.cos(angle) * radius * edge;
      const py = y + Math.sin(angle) * radius * edge * .87;
      outline.push((i === 0 ? "M" : "L") + px.toFixed(1) + " " + py.toFixed(1));
    }
    path.setAttribute("d", outline.join(" ") + " Z");
    path.setAttribute("opacity", opacity.toFixed(3));
  }

  function mountBrush(surface, image, button, motion, index) {
    const id = "reveal-" + index;
    const overlay = element("svg", { class:"liquid-overlay", "aria-hidden":"true" });
    overlay.setAttribute("visibility", "hidden");
    const defs = element("defs");
    const light = lightFilter(id + "-light");
    const { alpha, mask, stamps } = brushMask(id + "-mask");
    defs.append(alpha, mask, light.filter);
    const reveal = element("g", { mask:"url(#" + id + "-mask)" });
    // This source has the same centered contain fit as the image underneath.
    const color = element("image", {
      x:0, y:0, preserveAspectRatio:"xMidYMid meet",
      filter:"url(#" + id + "-light)"
    });
    reveal.append(color);
    overlay.append(defs, reveal);
    surface.append(overlay);

    let point;
    let direction = { x:1, y:0 };
    let frame = 0;
    let expires = 0;
    let pointer;
    let lastStamp = 0;
    let width = 0;
    let height = 0;
    const traces = [];

    function syncImage() {
      const src = image.currentSrc || image.src;
      if (image.naturalWidth && src !== color.getAttribute("href")) color.setAttribute("href", src);
    }

    function resize() {
      const { width:w, height:h } = overlay.getBoundingClientRect();
      if (!w || !h || (w === width && h === height)) return;
      width = w;
      height = h;
      overlay.setAttribute("viewBox", "0 0 " + w + " " + h);
      for (const node of [mask, color]) {
        node.setAttribute("width", w);
        node.setAttribute("height", h);
      }
      queue();
    }

    function hide() {
      point = undefined;
      expires = 0;
      pointer = undefined;
      traces.length = 0;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      overlay.setAttribute("visibility", "hidden");
      for (const path of stamps) path.setAttribute("opacity", "0");
    }

    function queue() {
      if (!frame && point && !document.hidden && !surface.classList.contains("is-color")) {
        frame = requestAnimationFrame(draw);
      }
    }

    function draw(time) {
      frame = 0;
      if (!point || !width || !height || !image.naturalWidth) return;
      if (expires && time >= expires) { hide(); return; }
      syncImage();
      const phase = motion.matches ? 0 : time * .0028;
      const radius = Math.min(width, height) * .28;
      let drawn = 0;
      for (let i = traces.length - 1; i >= 0; i--) {
        const trace = traces[i];
        const age = Math.max(0, (time - trace.time) / 640);
        if (age >= 1) { traces.splice(i, 1); continue; }
        stamp(stamps[drawn++], {
          x:trace.x + Math.sin(trace.y / height * 9 + phase) * 16 * age,
          y:trace.y + Math.cos(trace.x / width * 8 - phase) * 15 * age,
          radius:radius * (.54 + age * .28), phase:phase + i * .51,
          opacity:(1 - age) * .62
        });
      }
      stamp(stamps[drawn++], { ...point, radius, phase, opacity:1 });
      for (; drawn < stamps.length; drawn++) stamps[drawn].setAttribute("opacity", "0");
      light.aim(point.x - direction.x * radius * .55, point.y - direction.y * radius * .55, 64);
      overlay.removeAttribute("visibility");
      if (!motion.matches) queue();
    }

    function move(event) {
      if (document.hidden || surface.classList.contains("is-color")) return;
      if (!width || !height) resize();
      const rect = overlay.getBoundingClientRect();
      const now = performance.now();
      const next = { x:event.clientX - rect.left, y:event.clientY - rect.top };
      if (point) {
        const dx = next.x - point.x;
        const dy = next.y - point.y;
        const distance = Math.hypot(dx, dy);
        if (distance > .75) direction = { x:dx / distance, y:dy / distance };
      }
      point = next;
      if (!motion.matches && now - lastStamp > 30) {
        traces.push({ ...next, time:now });
        if (traces.length > 13) traces.shift();
        lastStamp = now;
      }
      queue();
    }

    surface.addEventListener("pointermove", event => {
      if (event.pointerType !== "touch" || event.pointerId === pointer) move(event);
    });
    surface.addEventListener("pointerdown", event => {
      if (event.pointerType !== "touch") return;
      pointer = event.pointerId;
      expires = 0;
      move(event);
    });
    surface.addEventListener("pointerup", event => {
      if (pointer !== event.pointerId) return;
      pointer = undefined;
      expires = performance.now() + 1250;
      window.setTimeout(() => { if (expires && performance.now() >= expires) hide(); }, 1300);
    });
    surface.addEventListener("pointercancel", hide);
    surface.addEventListener("pointerleave", event => { if (event.pointerType !== "touch") hide(); });
    image.addEventListener("load", () => { syncImage(); queue(); });
    button.addEventListener("click", () => {
      const show = surface.classList.toggle("is-color");
      button.setAttribute("aria-pressed", String(show));
      button.textContent = show ? "Ver em monocromia" : "Mostrar cores";
      hide();
    });
    motion.addEventListener("change", hide);
    document.addEventListener("visibilitychange", hide);
    new ResizeObserver(resize).observe(surface);
    resize();
    syncImage();
  }

  window.impasto = { element, lightFilter, mountBrush };
})();
