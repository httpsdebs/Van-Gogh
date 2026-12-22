![Van Gogh — Autorretratos e paisagens](./assets/cover.svg)

# Van Gogh

**[Demonstração ao vivo (GitHub Pages)](https://httpsdebs.github.io/Van-Gogh/)**

## O que é

Acervo interativo com quatro autorretratos e duas paisagens de Van Gogh.<br>
Explore A Noite Estrelada e Terraço do Café à Noite.

## Interação

Passe o ponteiro ou toque na pintura para recuperar a cor sob uma máscara líquida. Amplie a obra e depois feche a janela para vê-la voltar em faixas à coleção.

## Tecnologias

JavaScript, Canvas, CSS.

## Execução local

Na raiz do repositório, execute `python3 -m http.server 8000` e abra [localhost:8000](http://localhost:8000/).

## O que faz

- Use cursor ou dedo como pincel. A máscara ondula e deixa um rastro ao revelar a cor sob o carvão. As duas camadas mantêm a mesma proporção e o mesmo alinhamento.
- Abra uma obra para alternar entre pintura, relevo e carvão. O relevo calcula o gradiente de luminância da reprodução e simula luz rasante sem deslocar a imagem. A lente circular acompanha mouse ou dedo. Com foco na pintura e a lente ligada, use as setas para mover a lupa.
- As amostras do Estúdio de Pigmentos marcam regiões cromáticas e contextualizam famílias de cores. A marcação segue a reprodução visível e serve para leitura artística.
- Se uma reprodução falhar, a galeria gera um estudo de pinceladas procedural. O modo de movimento reduzido desativa transições e rastros animados.

## Fontes e créditos

- [A Noite Estrelada — reprodução Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Starry_Night.webp) · [MoMA](https://www.moma.org/collection/works/79802)
- [Terraço do Café à Noite — reprodução Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Van_Gogh_-_Terrace_of_a_Caf%C3%A9_at_Night_(Place_du_Forum)_1888.jpg) · [Kröller-Müller Museum](https://www.krollermuller.nl/en/collection/vincent-van-gogh-terrace-of-a-caf-at-night-place-du-forum-km-108-565)
- [Amarelo de Cromo em Girassóis — National Gallery](https://www.nationalgallery.org.uk/paintings/learn-about-art/paintings-in-depth/the-sunflowers?viewPage=4)

## Licença

Veja a [licença do código](LICENSE).
