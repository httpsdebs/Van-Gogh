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
,
{"title": "A Noite Estrelada", "context": "Um cipreste escuro atravessa a aldeia e o céu. Van Gogh pintou a paisagem em Saint-Rémy, articulando curvas luminosas sobre a noite azul.", "src": "https://upload.wikimedia.org/wikipedia/commons/a/a2/Starry_Night.webp"},
{"title": "Terraço do Café à Noite", "context": "A luz do café da Place du Forum alarga a calçada em amarelo e laranja, diante da rua em azul profundo. Van Gogh explorou esse contraste ao pintar a cena em Arles.", "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/86/Van_Gogh_-_Terrace_of_a_Caf%C3%A9_at_Night_%28Place_du_Forum%29_1888.jpg/960px-Van_Gogh_-_Terrace_of_a_Caf%C3%A9_at_Night_%28Place_du_Forum%29_1888.jpg"}
];
const motion = matchMedia("(prefers-reduced-motion: reduce)");
let returnTarget;
const dialog = document.querySelector("#artwork");
const workImage = document.querySelector("#work-image");
const { element, lightFilter, mountBrush } = window.impasto;
for (const [index, surface] of [...document.querySelectorAll(".liquid")].entries()) {
  mountBrush(surface, surface.querySelector("img"), surface.parentElement.querySelector(".color-toggle"), motion, index);
}

document.querySelector("#obras").addEventListener("click", event => {
  const button = event.target.closest("[data-work]");
  if (!button) return;
  const work = works[button.dataset.work];
  document.querySelector("#work-title").textContent = work.title;
  document.querySelector("#work-context").textContent = work.context;
  const origin = button.closest(".card").querySelector(".liquid img");
  clearReturn();
  returnTarget=origin;
  workImage.hidden = false;
  workImage.alt = origin.dataset.procedural ? origin.alt : work.title;
  if (origin.dataset.procedural) workImage.dataset.procedural = "true";
  else workImage.removeAttribute("data-procedural");
  workImage.src = origin.naturalWidth ? (origin.currentSrc || origin.src) : work.src;
  renderPigments(Number(button.dataset.work));
  resetLens();
  dialog.showModal();
});

const inspection = document.querySelector("#inspect");
const lens = document.querySelector("#loupe");
const mat = lens.parentElement;
const magnify = document.querySelector("#magnify");
const position = { x:.5,y:.5 };
const marker=document.querySelector("#pigment-spot");
const modes=[...document.querySelectorAll("[data-mode]")];
let selectedPigment;
const list = document.querySelector("#pigment-list");
const pigmentCopy = document.querySelector("#pigment-copy");
let lensFrame = 0;
const modalLight = lightFilter("modal-impasto");
const lensLight = lightFilter("lens-impasto");
const lighting = element("svg", { width:0, height:0, class:"lighting-defs", "aria-hidden":"true" });
const lightingDefs = element("defs");
lightingDefs.append(modalLight.filter, lensLight.filter);
lighting.append(lightingDefs);
document.body.append(lighting);
for (const button of modes) button.addEventListener("click", () => setMode(button.dataset.mode));
function setMode(mode) {
  mat.dataset.paint = mode;
  for (const button of modes) button.setAttribute("aria-pressed", String(button.dataset.mode === mode));
  queueLens();
}
const pigmentFamilies = [
  ["Azul de Cobalto","Desenvolvidos no início do século XIX, os azuis de cobalto ampliaram a paleta disponível para pinceladas frias e luminosas."],
  ["Verdes minerais","Novos verdes industriais se difundiram no século XIX. Alguns eram instáveis ou tóxicos, e seu emprego variava entre ateliês."],
  ["Azul da Prússia","Desde o início do século XVIII, esse azul sintético ampliou o repertório de sombras profundas. Experimente acompanhar as zonas azuis ao redor dos pontos luminosos."],
  ["Ocre","Terra rica em óxidos de ferro, o ocre passa do amarelo ao castanho e ao vermelho. Tons terrosos ajudam a estruturar rostos, figuras e superfícies."],
  ["Amarelo de Cromo","O pigmento industrial do século XIX abriu uma faixa de amarelos intensos. Seu uso é documentado em Girassóis. Aqui, compare a força dos amarelos nas zonas iluminadas."],
  ["Violetas","Violetas eram obtidos pela mistura de azuis e vermelhos. O século XIX também trouxe pigmentos violetas produzidos industrialmente."]
];
const colorGroups = [[0,1,2,3],[1,1,4,3],[4,3,5,2],[2,1,4,3],[2,4,3,1],[2,4,3,1]];
const swatchAreas=[
 [[.24,.19,.20],[.69,.59,.19],[.49,.81,.18],[.47,.50,.11]],
 [[.22,.30,.20],[.73,.28,.14],[.54,.36,.11],[.61,.57,.09]],
 [[.49,.31,.18],[.55,.58,.10],[.72,.44,.15],[.36,.76,.18]],
 [[.22,.19,.17],[.79,.44,.16],[.53,.41,.12],[.53,.74,.16]],
 [[.65,.33,.25],[.88,.21,.13],[.53,.75,.16],[.19,.64,.20]],
 [[.73,.15,.17],[.42,.52,.16],[.34,.75,.20],[.62,.55,.14]]
];
function renderPigments(index) {
  list.replaceChildren();
  pigmentCopy.textContent="";
  selectedPigment=undefined;
  marker.style.display="none";
  const colors = [...document.querySelectorAll(".card")][index].querySelectorAll(".swatches code");
  for (const [i, sample] of [...colors].entries()) {
    const family = pigmentFamilies[colorGroups[index][i]];
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.pigment = String(i);
    button.setAttribute("aria-pressed", "false");
    const chip = document.createElement("span");
    chip.className = "paint-chip";
    chip.style.backgroundColor = sample.textContent;
    chip.setAttribute("aria-hidden", "true");
    button.append(chip, family[0]);
    button.addEventListener("click", () => {
      [...list.children].forEach(item => item.setAttribute("aria-pressed", String(item === button)));
      pigmentCopy.textContent = family[1];
      selectedPigment={area:swatchAreas[index][i],color:sample.textContent};
      drawPigment();
    });

    list.append(button);
  }
}
function resetLens() {
  mat.classList.remove("lens-active");
  inspection.setAttribute("aria-pressed","false");
  inspection.textContent = "Ativar lupa";
  position.x=position.y=.5;
  setMode("original");
}
function drawLens() {
  lensFrame = 0;
  if (!dialog.open || !workImage.naturalWidth) return;
  const w = mat.clientWidth;
  const h = mat.clientHeight;
  const fit = Math.min(w / workImage.naturalWidth, h / workImage.naturalHeight);
  const iw = workImage.naturalWidth * fit;
  const ih = workImage.naturalHeight * fit;
  const fx = position.x;
  const fy = position.y;
  const x = (w - iw) / 2 + fx * iw;
  const y = (h - ih) / 2 + fy * ih;
  if (mat.dataset.paint === "impasto") modalLight.aim(x - w * .1, y - h * .12, 82);
  if (!mat.classList.contains("lens-active")) return;
  const zoom = Number(magnify.value);
  lens.style.left = x + "px";
  lens.style.top = y + "px";
  lens.style.setProperty("--lens-image", "url(" + JSON.stringify(workImage.currentSrc || workImage.src) + ")");
  lens.style.setProperty("--lens-size", iw * zoom + "px " + ih * zoom + "px");
  lens.style.setProperty("--lens-position", lens.clientWidth / 2 - fx * iw * zoom + "px " + (lens.clientHeight / 2 - fy * ih * zoom) + "px");
  if (mat.dataset.paint === "impasto") lensLight.aim(lens.clientWidth * .35, lens.clientHeight * .28, 55);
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
magnify.addEventListener("input",queueLens);
function moveLens(event) {
  if ((!mat.classList.contains("lens-active") && mat.dataset.paint !== "impasto") || !workImage.naturalWidth) return;
  const rect = mat.getBoundingClientRect();
  const fit = Math.min(rect.width / workImage.naturalWidth,rect.height / workImage.naturalHeight);
  const w = workImage.naturalWidth * fit;
  const h = workImage.naturalHeight * fit;
  position.x=Math.max(0,Math.min(1,(event.clientX-rect.left-(rect.width-w)/2)/w));
  position.y=Math.max(0,Math.min(1,(event.clientY-rect.top-(rect.height-h)/2)/h));
  queueLens();
}
mat.addEventListener("pointermove", moveLens);
mat.addEventListener("pointerdown", moveLens);
function drawPigment(){
  if(!selectedPigment||!workImage.naturalWidth)return;
  const [x,y,size]=selectedPigment.area;
  const width=mat.clientWidth,height=mat.clientHeight;
  const fit=Math.min(width/workImage.naturalWidth,height/workImage.naturalHeight);
  const w=workImage.naturalWidth*fit,h=workImage.naturalHeight*fit;
  marker.style.display="block";
  marker.style.left=(width-w)/2+w*x+"px";
  marker.style.top=(height-h)/2+h*y+"px";
  marker.style.width=Math.min(w,h)*size*1.65+"px";
  marker.style.setProperty("--pigment",selectedPigment.color);
}
mat.tabIndex=0;
mat.setAttribute("aria-label","Pintura ampliada. Com a lupa ativa, use as setas para mover a lente.");
mat.addEventListener("keydown",event=>{
  if(!mat.classList.contains("lens-active")||!["ArrowRight","ArrowLeft","ArrowUp","ArrowDown"].includes(event.key))return;
  event.preventDefault();
  const axis=event.key==="ArrowRight"||event.key==="ArrowLeft"?"x":"y";
  position[axis]=Math.max(0,Math.min(1,position[axis]+(["ArrowRight","ArrowDown"].includes(event.key)?.055:-.055)));
  queueLens();
});
workImage.addEventListener("load",()=>{queueLens();drawPigment();});
new ResizeObserver(drawPigment).observe(mat);
window.addEventListener("resize", queueLens);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { if (lensFrame) cancelAnimationFrame(lensFrame); lensFrame = 0; }
  else queueLens();
});

// Project horizontal strips back into the index, with the near edge arriving first.
let returnFrame=0;
const sheet=document.createElement("canvas");
sheet.setAttribute("aria-hidden","true");
sheet.className="return-sheet";
function clearReturn(){
  cancelAnimationFrame(returnFrame);
  sheet.remove();
}
motion.addEventListener("change",clearReturn);
window.addEventListener("resize",clearReturn);
window.addEventListener("scroll",clearReturn,{passive:true});
function minimize(){
  clearReturn();
  if(motion.matches || !workImage.complete || !workImage.naturalWidth || workImage.hidden) return;
  const rect=workImage.getBoundingClientRect();
  const thumb=returnTarget?.getBoundingClientRect();
  if(!thumb || !rect.width || rect.bottom<0 || rect.top>innerHeight) return;
  const ctx=sheet.getContext("2d");
  if(!ctx) return;
  const fit=Math.min(rect.width/workImage.naturalWidth,rect.height/workImage.naturalHeight);
  const w=workImage.naturalWidth*fit, h=workImage.naturalHeight*fit;
  const cx=rect.left+rect.width/2, top=rect.top+(rect.height-h)/2;
  const endX=thumb.left+thumb.width/2;
  const endY=Math.min(innerHeight-10,Math.max(10,thumb.top+thumb.height/2));
  const scale=Math.min(1.5,devicePixelRatio);
  sheet.width=innerWidth*scale;
  sheet.height=innerHeight*scale;
  ctx.scale(scale,scale);
  document.body.append(sheet);
  const start=performance.now();
  function draw(now){
    const t=Math.max(0,(now-start)/540);
    if(t>=1) return clearReturn();
    ctx.clearRect(0,0,innerWidth,innerHeight);
    const progress=t*t*(3-2*t);
    const height=h*(1-.97*progress);
    const y=top+(endY-top)*progress;
    ctx.globalAlpha=Math.min(1,(1-t)*4);
    for(let i=0;i<64;i++){
      const v=i/64;
      const near=endY>top+h/2?v:1-v;
      const bend=progress+Math.sin(progress*Math.PI)*(near-.5)*.52;
      const width=w*(1-.94*bend);
      ctx.drawImage(workImage,0,v*workImage.naturalHeight,workImage.naturalWidth,workImage.naturalHeight/64,
        cx+(endX-cx)*bend-width/2,y+v*height,width,height/64+.65);
    }
    returnFrame=requestAnimationFrame(draw);
  }
  draw(start);
}
dialog.addEventListener("cancel",minimize);
dialog.querySelector("form").addEventListener("submit",minimize);
