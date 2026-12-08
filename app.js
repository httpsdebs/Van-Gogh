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
const dialog = document.querySelector("#artwork");
document.querySelector("#obras").addEventListener("click", event => {
  const button = event.target.closest("[data-work]");
  if (!button) return;
  const work = works[button.dataset.work];
  document.querySelector("#work-title").textContent = work.title;
  document.querySelector("#work-context").textContent = work.context;
  const image = document.querySelector("#work-image");
  image.alt = work.title;
  image.src = work.src;
  dialog.showModal();
});
