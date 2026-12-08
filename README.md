# Van Gogh

Galeria digital de autorretratos de Vincent van Gogh, com leitura de cor e contexto histórico.

## O que mudou

- Quatro autorretratos do acervo original, cada um com paleta aproximada e comentário histórico.
- Modal nativo com imagem ampliada, navegação por teclado e fechamento por Escape.
- Paleta em azul-noite e ouro ocre com tipografia editorial.

## Como visualizar

- Página do projeto, quando o GitHub Pages estiver ativo: [Van Gogh](https://httpsdebs.github.io/Van-Gogh/).
- Para publicar por branch, abra **Settings → Pages**, selecione **Deploy from a branch** e escolha `main` com a pasta `/(root)`. Se já houver um workflow de Pages configurado, mantenha a origem em **GitHub Actions**.
- Para testar localmente, execute `python3 -m http.server 8000` na raiz e visite [localhost:8000](http://localhost:8000).

## Versão original

[Abrir a versão original](./exercicio.html).

## Como explorar a exposição

Mova o cursor sobre uma pintura ou toque nela para revelar a reprodução em cores por uma máscara orgânica desenhada em Canvas. Para preservar o gesto de rolagem no celular, a revelação por toque desaparece após uma breve pausa. **Mostrar cores** alterna a reprodução inteira. **Ampliar obra** leva o quadro ao modal com uma transição assimétrica. Com movimento reduzido, a máscara fica estática sob o ponteiro e o modal abre imediatamente.

## Pinceladas e pigmentos

O pincel reage a toque e cursor. Um campo de fluxo advecta marcas curtas e dissolve o carvão digital sobre a reprodução. Se a imagem falhar, o navegador gera um estudo pós-impressionista de reserva em alta resolução e o identifica como procedural. O modal amplia a obra com uma deformação curva. A lupa tem zoom e coordenadas acessíveis por teclado. O estúdio de pigmentos apresenta histórias de famílias cromáticas aproximadas, sem afirmar a composição química das pinturas. O áudio opcional é sintetizado no navegador.
