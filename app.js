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
  let raf = 0;
  let activeUntil = 0;
  let touchStart;
  let lastStamp = 0;
  const traces = [];
  const hide = () => {
    point = undefined;
    traces.length = 0;
    activeUntil = 0;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    context?.clearRect(0, 0, canvas.width, canvas.height);
  };
  function stamp(x, y, radius, t, power) {
    context.beginPath();
    for (let i = 0; i <= 54; i++) {
      const a = i * Math.PI * 2 / 54;
      const wave = 1 + .16 * Math.sin(3 * a + t) + .085 * Math.cos(5 * a - t * 1.45);
      const px = x + Math.cos(a) * radius * wave;
      const py = y + Math.sin(a) * radius * wave * .82;
      if (!i) context.moveTo(px,py); else context.lineTo(px,py);
    }
    context.closePath();
    const ink = context.createRadialGradient(x,y,radius * .44,x,y,radius * 1.22);
    ink.addColorStop(0,"rgba(255,255,255," + power + ")");
    ink.addColorStop(.74,"rgba(255,255,255," + power * .74 + ")");
    ink.addColorStop(1,"#fff0");
    context.fillStyle = ink;
    context.fill();
  }
  const draw = time => {
    raf = 0;
    if (document.hidden || !context || !point || !image.naturalWidth || surface.classList.contains("is-color")) return;
    if (activeUntil && time > activeUntil) { hide(); return; }
    const width = surface.clientWidth;
    const height = surface.clientHeight;
    if (!width || !height) return;
    const pixelRatio = Math.min(devicePixelRatio || 1, 1.5);
    const w = Math.round(width * pixelRatio);
    const h = Math.round(height * pixelRatio);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const t = motion.matches ? 0 : time * .003;
    const radius = Math.min(width, height) * .29;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.clearRect(0, 0, width, height);
    context.globalCompositeOperation = "source-over";
    for (let index = traces.length - 1; index >= 0; index--) {
      const trace = traces[index];
      const age = (time - trace.time) / 720;
      if (age >= 1) { traces.splice(index,1); continue; }
      const flowX = Math.sin(trace.y / height * 10 + t) * 25;
      const flowY = Math.cos(trace.x / width * 8 - t) * 25;
      stamp(trace.x + flowX * age,trace.y + flowY * age,radius * (.56 + .39 * age),t + index * .65,(1 - age) * .62);
    }
    stamp(point.x,point.y,radius,t,1);
    const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
    const dw = image.naturalWidth * scale;
    const dh = image.naturalHeight * scale;
    context.globalCompositeOperation = "source-in";
    context.drawImage(image, (width - dw) / 2, (height - dh) / 2, dw, dh);
    context.globalCompositeOperation = "source-over";
    if (!motion.matches) raf = requestAnimationFrame(draw);
  };
  function move(event) {
    if (document.hidden) return;
    const rect = canvas.getBoundingClientRect();
    const now = performance.now();
    point = { x:event.clientX - rect.left, y:event.clientY - rect.top };
    if (!motion.matches && now - lastStamp > 30) {
      traces.push({ ...point,time:now });
      if (traces.length > 13) traces.shift();
      lastStamp = now;
    }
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
  document.addEventListener("visibilitychange", hide);
}

document.querySelector("#obras").addEventListener("click", event => {
  const button = event.target.closest("[data-work]");
  if (!button) return;
  const work = works[button.dataset.work];
  document.querySelector("#work-title").textContent = work.title;
  document.querySelector("#work-context").textContent = work.context;
  workImage.alt = work.title;
  workImage.src = work.src;
  renderPigments(Number(button.dataset.work));
  resetLens();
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
  ghost.src = origin.currentSrc || origin.src;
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

const inspection = document.querySelector("#inspect");
const lens = document.querySelector("#loupe");
const mat = lens.parentElement;
const magnify = document.querySelector("#magnify");
const axisX = document.querySelector("#lens-x");
const axisY = document.querySelector("#lens-y");
const list = document.querySelector("#pigment-list");
const pigmentCopy = document.querySelector("#pigment-copy");
let lensFrame = 0;
const pigmentFamilies = [
  ["Azuis de cobalto","Desenvolvidos no início do século XIX, os azuis de cobalto ampliaram a paleta disponível para pinceladas frias e luminosas."],
  ["Verdes minerais","Novos verdes industriais se difundiram no século XIX. Alguns eram instáveis ou tóxicos, e seu emprego variava entre ateliês."],
  ["Azuis escuros","O azul da Prússia, disponível desde o início do século XVIII, oferecia um caminho para sombras frias e profundas."],
  ["Terras avermelhadas","Ocres e terras ricas em óxidos de ferro estão entre os pigmentos mais antigos e forneciam uma gama de marrons e vermelhos quentes."],
  ["Amarelos de terra","O ocre amarelo foi usado por séculos. No século XIX compartilhou as paletas com amarelos industriais, como o amarelo de cromo."],
  ["Violetas","Violetas eram obtidos pela mistura de azuis e vermelhos. O século XIX também trouxe pigmentos violetas produzidos industrialmente."]
];
const colorGroups = [[0,1,2,3],[1,1,4,3],[4,3,5,2],[2,1,4,3]];
function renderPigments(index) {
  list.replaceChildren();
  const colors = [...document.querySelectorAll(".card")][index].querySelectorAll(".swatches code");
  for (const [i, sample] of [...colors].entries()) {
    const family = pigmentFamilies[colorGroups[index][i]];
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.pigment = String(i);
    button.setAttribute("aria-pressed", String(i === 0));
    const chip = document.createElement("span");
    chip.className = "paint-chip";
    chip.style.backgroundColor = sample.textContent;
    chip.setAttribute("aria-hidden", "true");
    button.append(chip, family[0]);
    button.addEventListener("click", () => {
      [...list.children].forEach(item => item.setAttribute("aria-pressed", String(item === button)));
      pigmentCopy.textContent = family[1];
    });
    if (i === 0) pigmentCopy.textContent = family[1];
    list.append(button);
  }
}
function resetLens() {
  mat.classList.remove("lens-active");
  inspection.setAttribute("aria-pressed","false");
  inspection.textContent = "Ativar lupa";
  axisX.value = axisY.value = "50";
}
function drawLens() {
  lensFrame = 0;
  if (!dialog.open || !mat.classList.contains("lens-active") || !workImage.naturalWidth) return;
  const w = mat.clientWidth;
  const h = mat.clientHeight;
  const fit = Math.min(w / workImage.naturalWidth,h / workImage.naturalHeight);
  const iw = workImage.naturalWidth * fit;
  const ih = workImage.naturalHeight * fit;
  const fx = Number(axisX.value) / 100;
  const fy = Number(axisY.value) / 100;
  const zoom = Number(magnify.value);
  lens.style.left = (w - iw) / 2 + fx * iw + "px";
  lens.style.top = (h - ih) / 2 + fy * ih + "px";
  lens.style.backgroundImage = "url(" + JSON.stringify(workImage.currentSrc || workImage.src) + ")";
  lens.style.backgroundSize = iw * zoom + "px " + ih * zoom + "px";
  lens.style.backgroundPosition = lens.clientWidth / 2 - fx * iw * zoom + "px " + (lens.clientHeight / 2 - fy * ih * zoom) + "px";
}
function queueLens() {
  if (!lensFrame && !document.hidden) lensFrame = requestAnimationFrame(drawLens);
}
inspection.addEventListener("click", () => {
  const active = mat.classList.toggle("lens-active");
  inspection.setAttribute("aria-pressed", String(active));
  inspection.textContent = active ? "Desativar lupa" : "Ativar lupa";
  queueLens();
});
for (const input of [magnify, axisX, axisY]) input.addEventListener("input", queueLens);
function moveLens(event) {
  if (!mat.classList.contains("lens-active") || !workImage.naturalWidth) return;
  const rect = mat.getBoundingClientRect();
  const fit = Math.min(rect.width / workImage.naturalWidth,rect.height / workImage.naturalHeight);
  const w = workImage.naturalWidth * fit;
  const h = workImage.naturalHeight * fit;
  axisX.value = Math.max(0,Math.min(100,100 * (event.clientX - rect.left - (rect.width - w) / 2) / w));
  axisY.value = Math.max(0,Math.min(100,100 * (event.clientY - rect.top - (rect.height - h) / 2) / h));
  queueLens();
}
mat.addEventListener("pointermove", moveLens);
mat.addEventListener("pointerdown", moveLens);
workImage.addEventListener("load", queueLens);
window.addEventListener("resize", queueLens);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { transition?.cancel(); if (lensFrame) cancelAnimationFrame(lensFrame); lensFrame = 0; }
  else queueLens();
});
