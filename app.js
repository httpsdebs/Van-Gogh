const works = [
  {
    "title": "Autorretrato com fundo azul",
    "context": "O ritmo das pinceladas se prolonga do fundo ao casaco. Em Saint-Rémy, Van Gogh voltou a pintar a si mesmo durante a internação iniciada em 1889.",
    "src": "./img/OIPJZ7OOI43.jpg"
  },
  {
    "title": "Autorretrato em verde e ocre",
    "context": "A vegetação cromática do fundo contrasta com os vermelhos do rosto e da barba. Durante o período parisiense, entre 1886 e 1888, o artista experimentou pinceladas mais fragmentadas e cores mais claras.",
    "src": "./img/e.jpg"
  },
  {
    "title": "Autorretrato com chapéu de palha",
    "context": "O amarelo da palha se destaca em meio a toques de azul e violeta. Van Gogh pintou vários autorretratos de chapéu em Paris e variou as combinações de cores entre eles.",
    "src": "./img/t.jpg"
  },
  {
    "title": "Autorretrato com casaco escuro",
    "context": "O fundo frio realça os tons quentes do rosto. Os autorretratos serviram como campo de estudo de cor, textura e expressão ao longo da carreira do artista.",
    "src": "./img/vincent-van-gogh-thumbnail-2.jpg"
  }
];
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const dialog = document.querySelector("#artwork");
const workImage = document.querySelector("#work-image");
let transition;

for (const surface of document.querySelectorAll(".liquid")) {
  const image = surface.querySelector("img");
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  surface.append(canvas);
  const context = canvas.getContext("2d");
  const button = surface.parentElement.querySelector(".color-toggle");
  let point;
  let current;
  let raf = 0;
  let activeUntil = 0;
  let touchStart;
  const hide = () => {
    point = current = undefined;
    activeUntil = 0;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    context?.clearRect(0, 0, canvas.width, canvas.height);
  };
  const draw = time => {
    raf = 0;
    if (!context || !point || !image.naturalWidth || surface.classList.contains("is-color")) return;
    if (activeUntil && time > activeUntil) { hide(); return; }
    const width = surface.clientWidth;
    const height = surface.clientHeight;
    if (!width || !height) return;
    const pixelRatio = Math.min(devicePixelRatio || 1, 1.5);
    const w = Math.round(width * pixelRatio);
    const h = Math.round(height * pixelRatio);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    current ??= { ...point };
    const blend = motion.matches ? 1 : .22;
    current.x += (point.x - current.x) * blend;
    current.y += (point.y - current.y) * blend;
    const t = motion.matches ? 0 : time * .003;
    const radius = Math.min(width, height) * .28;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.clearRect(0, 0, width, height);
    context.save();
    context.beginPath();
    for (let i = 0; i <= 100; i++) {
      const a = i * Math.PI * 2 / 100;
      const wave = 1 + .12 * Math.sin(3 * a + t) + .08 * Math.cos(5 * a - t * 1.3) + .045 * Math.sin(8 * a + t);
      const x = current.x + Math.cos(a) * radius * wave;
      const y = current.y + Math.sin(a) * radius * wave * .87;
      if (i === 0) context.moveTo(x, y); else context.lineTo(x, y);
    }
    context.closePath();
    context.clip();
    const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
    const dw = image.naturalWidth * scale;
    const dh = image.naturalHeight * scale;
    context.drawImage(image, (width - dw) / 2, (height - dh) / 2, dw, dh);
    context.restore();
    if (!motion.matches) raf = requestAnimationFrame(draw);
  };
  function move(event) {
    const rect = canvas.getBoundingClientRect();
    point = { x:event.clientX - rect.left, y:event.clientY - rect.top };
    if (!raf) raf = requestAnimationFrame(draw);
  }
  surface.addEventListener("pointermove", event => {
    if (event.pointerType !== "touch" || touchStart) move(event);
  });
  surface.addEventListener("pointerdown", event => {
    if (event.pointerType !== "touch") return;
    touchStart = event.pointerId;
    activeUntil = 0;
    move(event);
  });
  surface.addEventListener("pointerup", event => {
    if (touchStart !== event.pointerId) return;
    touchStart = undefined;
    activeUntil = performance.now() + 1400;
    window.setTimeout(() => { if (activeUntil && performance.now() >= activeUntil) hide(); }, 1450);
  });
  surface.addEventListener("pointercancel", () => { touchStart = undefined; hide(); });
  surface.addEventListener("pointerleave", event => { if (event.pointerType !== "touch") hide(); });
  image.addEventListener("load", () => { if (point && !raf) raf = requestAnimationFrame(draw); });
  button.addEventListener("click", () => {
    const show = surface.classList.toggle("is-color");
    button.setAttribute("aria-pressed", String(show));
    button.textContent = show ? "Ver em monocromia" : "Mostrar cores";
    hide();
  });
  motion.addEventListener("change", hide);
}

document.querySelector("#obras").addEventListener("click", event => {
  const button = event.target.closest("[data-work]");
  if (!button) return;
  const work = works[button.dataset.work];
  document.querySelector("#work-title").textContent = work.title;
  document.querySelector("#work-context").textContent = work.context;
  workImage.alt = work.title;
  workImage.src = work.src;
  const origin = button.closest(".card").querySelector(".liquid img");
  const from = origin.getBoundingClientRect();
  dialog.showModal();
  if (motion.matches || !origin.naturalWidth || !from.width) return;
  const mat = workImage.parentElement.getBoundingClientRect();
  const scale = Math.min(mat.width / origin.naturalWidth, mat.height / origin.naturalHeight);
  const width = origin.naturalWidth * scale;
  const height = origin.naturalHeight * scale;
  if (width <= 0 || height <= 0) return;
  const to = { left:mat.left + (mat.width - width) / 2, top:mat.top + (mat.height - height) / 2 };
  const dx = from.left - to.left;
  const dy = from.top - to.top;
  const sx = from.width / width;
  const sy = from.height / height;
  const ghost = new Image();
  ghost.src = work.src;
  ghost.alt = "";
  ghost.className = "genie-ghost";
  Object.assign(ghost.style, { left:to.left + "px",top:to.top + "px",width:width + "px",height:height + "px" });
  dialog.append(ghost);
  workImage.style.opacity = "0";
  transition = ghost.animate([
    { transform:`translate(${dx}px,${dy}px) scale(${sx},${sy})`, clipPath:"polygon(0 0,100% 0,100% 100%,0 100%)" },
    { transform:`translate(${dx * .47}px,${dy * .64}px) skewX(${dx > 0 ? 15 : -15}deg) scale(${sx * .54},${sy * .87})`, clipPath:"polygon(16% 0,93% 0,100% 100%,0 100%)", offset:.35 },
    { transform:`translate(${dx * .09}px,${dy * .13}px) skewX(${dx > 0 ? -7 : 7}deg) scale(.86,1.03)`, clipPath:"polygon(0 0,100% 0,95% 100%,7% 100%)", offset:.74 },
    { transform:"none", clipPath:"polygon(0 0,100% 0,100% 100%,0 100%)" }
  ], { duration:650, easing:"cubic-bezier(.22,.7,.22,1)" });
  const clear = () => { ghost.remove(); workImage.style.opacity = ""; };
  transition.onfinish = clear;
  transition.oncancel = clear;
});
dialog.addEventListener("close", () => transition?.cancel());
motion.addEventListener("change", () => transition?.cancel());
