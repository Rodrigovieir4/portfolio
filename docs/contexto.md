# Contexto do projeto

Documento para retomar o trabalho em qualquer conta ou máquina sem perder o
fio. Atualizado em 24/12/2026. O passo a passo do que falta está em
[`checklist.md`](checklist.md).

## Como retomar

1. Ler este arquivo inteiro e o `checklist.md`.
2. Ler o `AGENTS.md` (regras do repositório) e a seção 11 do
   `DESIGN-SYSTEM.md` (exceções ao padrão).
3. Abrir `docs/estetica/esboco.html` no navegador para ver o esqueleto do site
   e `docs/estetica/LEIA-ME.md` para o índice das imagens.
4. Continuar pela seção "Ao retomar" do checklist.

### O que não está no git

O repositório é público. Código, site e estes documentos estão no GitHub; o
que segue existe só no computador do Rodrigo (conferido em 24/12/2026) e não
chega a outra máquina com um `git clone`:

| O quê                                                 | Onde                                 | Tamanho |
| ----------------------------------------------------- | ------------------------------------ | ------- |
| Perfil dele, com dados de clientes                    | `docs/perfil.md`                     | 20 KB   |
| Textos e calendário dos posts                         | `docs/linkedin-posts.md`             | 90 KB   |
| Chave da API do Higgsfield                            | `.env.local`                         | -       |
| Vídeos, narrações, trilhas, molde e página de revisão | `Claude outputs/linkedin-videos/`    | 2,0 GB  |
| Artes, vídeos dos projetos, currículo e mocks         | `Claude outputs/portfolio-estetica/` | 728 MB  |
| Kit do jogo                                           | `Claude outputs/jogo-cs/`            | 645 MB  |
| Retratos do LinkedIn                                  | `Claude outputs/linkedin-perfil/`    | 23 MB   |

`Claude outputs` fica em `D:/workspace/`. Sem essa pasta dá para mexer no
site, mas não para montar vídeos nem começar o jogo.

**Cópia no Google Drive (24/12/2026):** pasta "Portfolio - acervo", no Drive
pessoal do Rodrigo, com tudo da tabela menos o `.env.local` (em outra máquina,
gerar uma chave nova). São sete zips; dentro deles, `Claude outputs/` volta para
`D:/workspace/` e `docs-do-portfolio/` volta para `docs/`. A pasta não pode ser
compartilhada. É uma foto daquele dia: o que mudar depois precisa subir de novo.

## Como o Rodrigo quer trabalhar

- Respostas em português, no chat, com um resumo completo no fim de cada
  tarefa: o que foi feito, o que muda, o que falta e as decisões em aberto,
  explicadas do zero com opções e recomendação.
- Nada de link externo para ele ler, nem caixa de pergunta com opções: as
  perguntas vão escritas no texto.
- Enviar direto na `main`, sem pull request. Antes: `bun run check` e os
  testes de ponta a ponta. Depois: acompanhar o CI.
- No redesenho, falar de **estética** (o que é bonito e atual), não de
  conceito narrativo. A história dele entra no texto do site, não na direção
  visual.
- Toda geração no Higgsfield gasta créditos: cotar antes e pedir aprovação.
- Prefere decidir vendo: imagens de referência e esboços antes de construir.

## Estado do repositório

- Monorepo Turborepo com Bun. `apps/web` (Next.js 16.4, React 19.3, currículo
  em `/pt`, `/en`, `/es` e o jogo do quarto em `/jogo`), `apps/api` (Elysia,
  só `/health`, onde o admin vai morar) e `packages/*`.
- Segue o `DESIGN-SYSTEM.md` (fases 0 a 5 feitas em 18/11/2026): lint
  completo, formatação, TypeScript 6, ESLint 10, tokens em
  `packages/ui/src/styles/globals.css`. Código antigo fica numa lista de
  legado do lint até ser reescrito.
- SocratiCode indexado (`.socraticode.json`).
- Domínio `rodrigovsousa.dev` comprado na Cloudflare em 05/12/2026 (já é o
  `NEXT_PUBLIC_SITE_URL` do `.env.example`). Em 07/12: projeto `portfolio` na
  Vercel (time `dbc-software`, ligado ao GitHub; cada push na `main` publica),
  com `NEXT_PUBLIC_SITE_URL` em produção e os domínios `rodrigovsousa.dev` e
  `www` (redireciona 308 para o principal). DNS na Cloudflare, com proxy
  desligado: `A` no domínio para `216.150.1.1` e `216.150.16.1`, `CNAME` do
  `www` para `9cbd492cfed04ebc.vercel-dns-016.com`. **No ar desde 07/12/2026**
  em `https://rodrigovsousa.dev`, com HTTPS. Os endereços `*.vercel.app` pedem
  login (proteção padrão do time); só o domínio próprio é público.
- Servidores de desenvolvimento: site na porta 3400 e API na 3001 (as portas
  3000 e 3100 costumam estar ocupadas por outros projetos).

## Higgsfield

- MCP `higgsfield` no escopo local desta pasta, com OAuth na conta do Rodrigo
  (plano Ultra). O conector "claude.ai Videos" é da conta do Davi e está
  bloqueado em `.claude/settings.json`. Comandos para refazer numa máquina
  nova estão no `AGENTS.md`.
- Chave da API REST em `HF_API_KEY` no `.env.local` (formato `ID:SEGREDO`,
  testada).
- Saldo em 18/12/2026: 269 créditos (eram cerca de 2960 em 18/11). Ele avisou
  que a assinatura vencia em 17/12; conferir o plano antes de contar com eles.
- Promoção de 3 dias ilimitados: só para quem ainda não assina. A conta dele
  não é elegível; pelo MCP tudo desconta créditos.
- Custos de referência: imagem GPT Image 2.6 em 2K alta qualidade, 2,75;
  vídeo Kling 3.0 de 7 s, 14; Seedance 2.5 de 7 s em 1080p, 112; filme de 15 s
  Seedance 2.5, 105.
- O website builder do Higgsfield foi descartado como hospedagem (gera outro
  stack, fora deste repositório). O método dele serve de guia de qualidade:
  imagem de referência por seção antes do código, um único destaque de cor,
  título com até 8 palavras, sem travessão longo no texto, um botão com estilo
  próprio por intenção, e nada esperando escondido para aparecer.

## Navegador

O navegador embutido do Orca abre as abas deste repositório no perfil isolado
"Portfólio (Rodrigo)". O Rodrigo digita os logins; o agente usa a sessão.

## Redesenho do site estático

### Decisões tomadas

- **Prioridade:** primeiro o site estático; jogo, posts e admin depois.
- **Objetivo:** vaga e freela, com a vaga em primeiro plano.
- **Direção:** sem enredo ou conceito narrativo. Uma estética muito bonita,
  seguindo o que está em alta nos sites premiados.
- **Esporte:** só sugerido. O texto fala de engenharia.
- **Lançamento:** o site novo substitui o atual quando estiver pronto.
- **Hospedagem:** o site final mora neste repositório (Next.js, Vercel). O
  Higgsfield entra como estúdio de imagem e vídeo.
- **Construção:** tudo de uma vez, com cores, fontes e componentes fixados
  antes, para todas as seções saírem no mesmo estilo.
- **Tipografia** (24/11): Títulos e texto em Geist, rótulos em Geist
  Mono, números grandes em Anton. Alternativa guardada para os títulos:
  Bricolage Grotesque (ele gostou; pode entrar depois). Recusadas: serifas
  (Cormorant, Bodoni) e Anton nos títulos.
- **Estrutura confirmada** (24/11): um projeto tem vários casos; existe
  `/ideias` para posts de opinião; `/sobre` é página separada.
- **Fotos** (24/11): 6 fotos dele (frente, 3/4, perfil, meio corpo, camiseta
  branca, luz do quarto). Originais em `C:/Users/RoDfps/Downloads/New folder`,
  convertidas para JPEG em `D:/workspace/Claude outputs/portfolio-estetica/fotos/`.
  Fora do git. Servem de referência para o retrato de estúdio no Higgsfield.
- **Abertura** (24/11): sem números (ele não gostou dos três propostos).
  Título trocado em 25/11 para "Código que aguenta produção." (EN "Code that
  holds up in production.", ES "Código que aguanta en producción."); o
  anterior, "Sistemas que rodam no mundo real.", não agradava mais.
- **Referência visual final** (24/11): 4 retratos de estúdio gerados a partir
  das fotos (o 3, braços cruzados, vai na abertura) e uma imagem por seção com
  paleta, fontes e textos fixos. Índice em `docs/estetica/LEIA-ME.md`;
  rosto fora do git porque o repositório é público.
- **Construção** (24/11): branch `feat/redesenho`, que só vai para a `main`
  inteiro e testado. Primeira etapa feita: tokens Grafite + vinho em OKLCH,
  fontes Geist, Geist Mono e Anton, e as 9 seções do início em versão estática
  (componentes em `apps/web/src/components/inicio/`). Os casos ainda vêm das
  mensagens; o tipo Caso entra na próxima etapa. O retrato está em
  `apps/web/public/images/retrato.webp` e entra no git: o Rodrigo aprovou o
  rosto no repositório público (24/11).
- **Casos** (24/11): tipo `Case` em `packages/content/src/data/cases.ts`, com 6
  casos tirados dos posts 2, 3, 8, 11, 12 e 14, nos três idiomas. Páginas
  `/casos` e `/casos/[caso]` (`/en/cases`), no sitemap. Mostram todos, inclusive
  os de data futura (decisão B do Rodrigo, 24/11).
- **Casos da série de 29 posts** (01/12): 23 casos, um por post técnico do
  calendário aprovado em 29/11, com a data do post. Ficam fora: 1 (Lucas), 20
  (busca de vaga), C1 (apresenta o CS2 Cortex), 4 (é ideia), 5 (o jogo, sem
  projeto no site) e 9 (Arka, que saiu do site). Saiu o caso do post 12, que
  foi cortado da série; o 13 está dentro do caso da Daisy "Três apps, três
  logins, uma conta". Fatos conferidos no git de cada repositório (só
  leitura). O início mostra só os 6 primeiros no carrossel; `/casos` mostra
  todos. A ideia do post 4 foi para 20/01/2027. Correções que valem para os
  posts: no 7 era uma credencial IAM só de S3 (não uma role) e "o deploy
  passava" (o backend não tem CI); no 6 são 12 workflows desde 27/11 (eram
  11); no 10 o pedido sumia para os profissionais e a correção foi em duas
  camadas (conexão e banco); no C8 99 + 75 + 45 = 219, os outros 6 foram
  tirados de propósito.
- **Página de casos** (01/12, pedido dele): paginação de 6 em 6 (duas linhas
  de três), com o mesmo componente dos certificados, agora em
  `components/paginacao.tsx`; ao trocar de página a tela salta para o topo
  da grade. Desfoque gradual na borda de baixo da tela (GradualBlur do React
  Bits, `reactbits/gradual-blur.tsx`), que some no fim da página e fica fora
  em máquina fraca.
- **Casos no início** (01/12, pedido dele): o carrossel mostra os 6
  primeiros casos da série, com a foto do próprio projeto no painel (escura,
  com degradê para o texto). Caso sem foto própria fica com o painel liso:
  a foto emprestada de outro projeto, que os cartões de `/casos` ainda usam,
  enganaria aqui.
- **Galeria de casos no início** (09/12, pedido dele, branch
  `feat/galeria-casos`; aprovada e levada à main em 10/12): no lugar do Squeeze, todos os
  casos (23) na "Image Gallery" do Jainil no 21st.dev. O código de lá exige
  login; foi refeita pela prévia pública, em CSS 3D e GSAP no lugar do WebGL
  (`inicio/galeria-casos.tsx` e `inicio/use-faixa.ts`): os cartões numa faixa
  que dá a volta, se arrasta com inércia e anda com a roda na horizontal, as
  setas e o teclado. O caso do centro acende. Clicar nele abre o detalhe
  (Dialog do shadcn) com a tela, o resumo, a stack e o "Ler o caso". Passa
  sozinho a cada 3,5 s até a pessoa mexer. Cada caso usa uma tela da galeria
  do próprio projeto, diferente para cada caso do mesmo projeto. Saíram o
  `squeeze-casos.tsx` e o CSS dele.
  Na primeira versão ele não gostou (09/12): o título gigante em mono,
  embaralhando, fugia da estética do site, e os rótulos em cima dos cartões
  passavam perto do título da seção. Entre seis movimentos (curva, plano,
  capas, roda, pilha, anel), ele escolheu o **plano**: uma fileira reta. Pediu
  cartões maiores (agora 4:5, até 26rem) e a legenda dentro do cartão do
  centro (projeto, título e "Ler o caso"). O do centro fica nítido; os de
  fora, menores, desfocados e mais escuros (em máquina fraca, só escuros).
  A entrada dos cartões: entre 5 efeitos (desfoque, cortina, laser, pixel,
  glitch), ele escolheu o **desfoque**, e só na primeira vez que a faixa
  aparece na visita (`inicio/use-entrada.ts`, utilitário `entrada-desfoque`).
  Saiu a linha do tempo de baixo: ficam só as setas, centradas embaixo do
  cartão do centro, como numa volta sem fim, e cada cartão traz o número
  dele ("07 / 23") no canto, para ninguém se perder.
  Terceira rodada (09/12): ele pediu a galeria "com os efeitos e o estilo
  mesmo" da prévia do Jainil. Saíram os mocks de rolagem e de fundo
  (`?rolagem=` e `?fundo=`). A conta da prévia foi tirada do código público
  dela e refeita em CSS, sem WebGL (`inicio/faixa-curva.ts`): os cartões de
  fora encurtam por baixo e a borda de cima sobe nas pontas, como uma tela
  curva; o rótulo ("07 / 23 · PROJETO") vai em cima de cada cartão e
  acompanha a curva. Quem entra pela borda aparece em quadradinhos (grade
  5x7, 750 ms, `inicio/revelar-pixels.ts`, num canvas). Passar o mouse
  clareia 10% e cresce 1,5%. Dos lados, uma luz vinho gira devagar
  (utilitário `borda-luz`), no lugar da borda arco-íris de lá. Até 30/12
  ela tinha o roxo do plasma, que no giro puxava para o azul; ele pediu a
  cor da página constante na rolagem, e ficaram só tons de vinho. No computador,
  a rolagem da página leva a faixa: a seção prende por 1,5 tela, que andam 4
  casos, e quando a rolagem para a faixa assenta no caso mais perto. Como na
  prévia, os de fora não ficam mais desfocados nem escuros (ele tinha pedido
  isso antes; ficou para ele decidir). Ficaram de fora da prévia o título
  gigante embaralhando (ele já tinha recusado) e o menu dela.
  Fundo da seção (pedido dele): o grão do sobre continua e vira degradê até
  o fundo dos números (utilitário `fundo-casos`): começa no grafite com grão
  e a mesma vinheta do pé do sobre, sem emenda, e se apaga até o void do body.
  Quarta rodada (09/12): ele ainda via o fundo como blocos separados. No
  celular o sobre era um cartão arredondado sobre o void, com uma faixa preta
  antes do grafite dos casos; agora a seção vai de ponta a ponta, o topo
  surge do void do início e o pé segue direto nos casos. No computador, a luz
  dos lados dos casos se apaga junto com o grão, em vez de sobrar nas bordas
  quando o meio já virou o fundo dos números. E ele "ainda não gostou
  totalmente" da galeria, sem saber dizer o quê, e pediu mais cinco
  inspiradas na atual. A primeira leva fugiu demais dela (fatias, índice,
  trilho, destaque, mosaico) e saiu. As cinco de agora são a mesma faixa da
  prévia, com rótulos, numeração, blocos, setas e rolagem, mudando a forma
  ou um efeito (`inicio/galeria-variantes.ts`, pelo endereço `?galeria=`;
  sem nada, a atual): `foco` (o do centro cresce e os de fora encolhem,
  escurecem e desfocam, como ele pediu numa rodada antes), `reflexo` (cada
  tela refletida embaixo, como num chão de vidro), `paisagem` (cartões
  deitados, que mostram mais das telas de site), `cilindro` (uma parede
  curva de verdade, em 3D, em volta de quem vê) e `panorama` (cartões
  menores, mais casos na tela e a curva mais forte). Escolhida uma, as
  outras saem.
  Quinta rodada (09/12): sem escolher ainda a variação, ele pediu outros
  jeitos de o cartão aparecer quando entra pela borda ao girar; os blocos da
  prévia "parecem um glitch". Cinco opções, pelo endereço `?revelar=` (junta
  com `?galeria=`; sem nada, os blocos), em `inicio/revelar-efeitos.ts`:
  `laser` (uma linha vinho cruza o meio do cartão e a tela abre dela para
  cima e para baixo, como o laser da abertura), `desfoque` (o mesmo da
  entrada: a tela sai de um borrão grande), `cortina` (a tela abre a partir
  da borda que vem na frente), `acender` (sai do escuro e de perto, como um
  corte de cinema) e `virar` (gira de lado, presa na borda da frente).
  Todos usam a mesma hora de começar dos blocos e não rodam sem movimento
  nem em máquina fraca. Escolhido um, os outros saem.
  Sexta rodada (10/12): ele escolheu o desfoque e o reflexo ("espelho"); as
  outras variações, os outros efeitos e os quadradinhos saíram
  (`inicio/revelar.ts` ficou só com o desfoque, que borra o reflexo junto).
  E pediu a seção inteira numa tela só: o cartão agora sai da largura ou da
  altura da tela, o que for menor (`--cartao` no palco de
  `galeria-casos.tsx`, com `svh` para não pular quando as barras do
  navegador do celular somem), e a seção tem a altura da tela, com o topo
  livre para o cabeçalho fixo. Medido de 1280×720 a 1920×1080 e em
  celulares de 375×667 a 412×915: do título às setas, tudo à vista.
  Depois (10/12) ele pediu o reflexo mais discreto (agora mais baixo e mais
  apagado) e o rótulo do número e do projeto dentro do cartão: fica no alto
  da tela, numa pílula escura para ler sobre telas claras, e segue a borda
  que sobe nos de fora. A folga em cima dos cartões ficou só a dessa borda.
  Em seguida, o rótulo só no cartão do centro (os outros ficam só com a
  tela) e só com o número, porque o projeto já está na legenda.
  Sétima rodada (10/12): comparando com a "Image Gallery", ele pediu de lá
  o arrastar (a faixa anda 1,1 vez o mouse, vai atrás suave e para onde
  soltou, sem embalo nem encaixe), o mouse em cima (o cartão inteiro cresce
  1,5% e clareia 8%), as setas do teclado (← e → andam um caso com a
  galeria na tela, sem precisar de foco) e o som (bipes de onda quadrada ao
  trocar de caso e abrir o detalhe, `inicio/som.ts`, desligado até ligar no
  botão). E um switch só de ícones entre carrossel e grade: os cartões
  deslizam da faixa para uma grade com todos os casos no mesmo palco
  (`celula` em `faixa-curva.ts`); na grade, clicar em qualquer um abre o
  detalhe. A borda de cima subindo em diagonal nos de fora "causava
  estranheza": agora os de fora só encurtam por baixo, com o topo alinhado,
  como ele vê lá.
  Oitava rodada (10/12): mais limpo. Saíram os botões de seta (as setas
  do teclado continuam), o reflexo e a borda vinho do cartão do centro
  (fica só o anel do foco de teclado). Som e switch viraram só ícones, sem
  borda nem pílula, um em cada canto embaixo da faixa. O número do centro
  ("01 / 23") ficou sem caixa: um degradê escuro em cima, o mesmo da
  legenda espelhado, deixa ler sobre telas com texto. Nas pontas, a tela
  dentro do cartão entorta como lente (primeira versão, refeita na nona
  rodada).
  Nona rodada (10/12): ele mandou recortes da referência mostrando a ponta.
  Lendo o shader de lá: é uma lente na tela inteira, que estica para fora o
  que chega perto da beira e separa as cores (vermelho para fora). Aqui, sem
  WebGL: o cartão inteiro (moldura e tela) gira em 3D preso no canto de
  baixo do lado de dentro, até 18° (era 13°; ele pediu mais forte), então o
  lado de fora cresce e o topo sobe, e uma franja vermelha de até 5 px
  escapa para fora (`entortar` em
  `use-faixa.ts`, `lente` em `faixa-curva.ts`). A franja azul do lado de
  dentro saiu porque parecia borda. Na grade não entorta. No celular os
  cartões são largos e a lente pega cedo: arrastando, os dois da tela
  entortam. O botão de som saiu, e com ele o som todo (`som.ts`); o switch
  ficou sozinho à direita.
  Décima rodada (10/12): girar o cartão "virava" o cartão; lá ele
  distorce. Saiu o giro e entrou a lente de verdade, um filtro SVG sobre o
  carrossel (`lente.tsx`) com a conta do shader de pós de lá: perto das
  laterais (20% do menor lado da janela) cada ponto mostra o que está mais
  para dentro, então a ponta estica e borra para fora; o vermelho desloca
  6% a mais e o azul 6% a menos (as cores se separam); e a imagem cresce
  para cima presa embaixo, então o topo sobe em curva na ponta. Só liga
  com placa de vídeo e fora de máquina fraca (`aguentaShader`, o corte do
  laser); some com a grade. A 60 quadros por segundo com e sem ela. A luz
  das laterais (`borda-luz`) subiu de 0,28 para 0,36, pelo ar de cinema
  que ele quer, nas cores do site.
  Ele escolheu também a luz em cima e embaixo (opção b): com a seção
  enchendo a tela (mais de 92% da altura; no computador, o tempo todo em
  que ela fica presa), a luz vira moldura: as laterais vão até o canto e
  acendem faixas em cima (19%) e embaixo (9%), as medidas de lá, em 0,8 s.
  Entrando ou saindo da seção, só as laterais, que somem nas pontas, para
  a luz não cortar seco na emenda.
  Logo depois ele corrigiu: a moldura deve acender quando o carrossel
  gira, e a luz deve passar por cima dos cartões, suavizando as bordas,
  como lá. Agora a luz fica por cima (z-10, somando luz com `screen`);
  parada, só as laterais; girando, a velocidade da faixa vira
  `--luz-giro` (0 a 1, cheia a 1,5 caso por segundo) na seção, que acende
  a moldura rápido e apaga devagar, como luz de projetor
  (`borda-luz.ts`, chamado por `useLente`). Só com a seção enchendo a
  tela; nada na grade nem com menos movimento.
  Por fim ele tirou as faixas de cima e de baixo e pediu a luz mais forte
  parada: ficou só a luz das laterais, por cima dos cartões (`screen`), a
  0,5 (era 0,36), sumindo em cima e embaixo como antes. Saiu
  `borda-luz.ts` e o `--luz-giro`.
  Depois: a luz das laterais desce até o fim da seção, apagando aos poucos
  (vários degraus no fim da máscara), para virar o fundo dos números sem
  corte. E cada cartão ganhou um visor de câmera (`claquete.tsx`), pelo ar
  de cinema: marcas de enquadramento nos quatro cantos (em `difference`)
  e, fora do centro, a sigla do projeto em cima, no jeito das de lá ("CS2
  CRTX", "DB STR", "DSY": sem vogais depois da primeira letra, até 4
  letras por palavra) e um timecode de mentira embaixo (00:MM:SS:QQ, fixo
  por cartão), cada um numa faixa escura leve, tipo letterbox, para ler
  sobre tela clara. No centro a sigla e o timecode somem: o número e a
  legenda ocupam o lugar e a sigla repetiria o nome do projeto. O número
  desceu um pouco (px-6 pt-5) para não bater na marca do canto.
  A luz das laterais "estava quadradona": virou dois ovais presos nas
  bordas (radial, 17% da largura por metade da altura), fortes na altura
  do meio da seção e chegando a zero em cima e embaixo, sem degrau na
  emenda com o sobre e com os números; um pouco mais fraca no pico (0,42,
  era 0,5).
  Ele esperava opções do visor, não uma versão só. Os primeiros 5 mocks
  foram cinema ao pé da letra (REC de câmera, claquete, película,
  créditos) e ele recusou: "cinema" era o ar caprichado, não o tema; o
  visor tem que ser no estilo do próprio site. Saíram a sigla, o timecode
  e as marcas de canto (`claquete.tsx` virou `visor.tsx`). Agora são 5
  mocks só nos cartões de fora (no do centro, número e legenda, como
  antes), trocados pelo `?visor=` da página (`/pt?visor=vidro#casos`):
  `prompt` (padrão: "❯ cs2-cortex" com o cursor, como o "❯ rodrigo-vieira"
  do topo), `vidro` (o painel de vidro dos cartões da página de casos, com
  projeto e título), `indice` (número grande no peso dos títulos e o
  projeto em vinho), `rodape` (barra de status com projeto e número) e
  `stack` (projeto e a stack em etiquetas). O `?visor=` é atalho
  (comentário `shortcut:` em `visor.tsx`): quando ele escolher, fica só a
  eleita. O vidro, com a lente ligada, segue a 60 quadros por segundo.
  Ele escolheu o `stack`, com as etiquetas mais minimalistas: ficaram em
  texto solto (mono, apagado, sem borda nem fundo), embaixo do nome do
  projeto. Os outros 4 mocks e o `?visor=` saíram.
- **Fundo do sobre** (09/12): a grade de pontos "não combinava". Entre 7
  opções, ele escolheu a mistura do "contínuo" (a luz vinho que desce do topo)
  com o "grão" (grão de filme e bordas escuras): utilitário `fundo-sobre` no
  globals.css.
- **Rolagem tremendo** (01/12, relato dele): as seções presas (casos e o
  palco do sobre) tremiam ao rolar, porque o ScrollTrigger só recalculava no
  evento de scroll do navegador, um quadro depois do Lenis. Agora ele escuta
  o scroll do próprio Lenis (`useRolagemSincronizada` em `movimento.tsx`).
  Medido quadro a quadro: de 9 reversões para 0. Junto: o desfoque da página
  de casos olhava a janela, que não rola (o site rola no ScrollArea), e
  nunca aparecia; e o `lote()` deixou de avisar "target not found".
- **Página de projetos** (01/12, pedido dele: só tinha texto; quer imagens e
  um layout próprio, no visual do site). Duas rodadas de 8 prévias; a
  primeira (cores e fontes de fora) ele recusou. Escolheu o acordeão
  (`components/projetos/lista-projetos.tsx`): uma linha por projeto, número
  alinhado ao nome, a primeira já aberta; aberta, mostra um banner, o
  resumo, 2 números e quantos casos tem. Com o mouse, a linha abre quando o
  mouse para nela (a rolagem que passa a linha por baixo do cursor não abre).
  A linha aberta mostra a arte do projeto parada; com o mouse em cima da
  arte, o vídeo de apresentação roda por cima, sem som, e ao sair para e
  volta ao início. No toque, com menos movimento ou em máquina fraca, fica
  só a arte. A linha aberta é compacta: arte em 5 de 12 colunas, texto e
  números ao lado. No toque, o primeiro toque abre e o segundo leva ao
  projeto. Ordem: os melhores primeiro, a mesma do início (`ORDEM` em
  `inicio/projetos.tsx`), com o resto depois.
  À direita do nome (02/12, pedido dele: a stack resumida saiu dali), quantos
  casos o projeto tem ("6 casos →") com um tracinho vinho por caso; ele
  escolheu esta entre 9 opções (`D:/workspace/Claude outputs/portfolio-estetica/projetos-linha-mocks/`)
  e recusou a versão com papel, status, mercados e ano. No celular, a linha
  desce para baixo do nome. A contagem saiu do pé da linha aberta, que ficou
  só com o "ver projeto". A stack completa, sem corte, fica na página de
  cada projeto, na ficha ao lado da descrição, um `Badge` por item.
- **Artes dos projetos** (aprovadas por ele em 02/12): uma arte 16:9 por
  projeto, feita em código com peças reais de cada repositório (logos,
  telas, fotos, modelos 3D renderizados em three.js), limpa e com o logo em
  destaque, sem specs nem preços. Ficam em `public/projetos/<slug>/arte-vN.webp`
  (o número muda a cada versão para furar o cache) e entram como `cover` no
  projeto; o `next/image` serve sem recomprimir (`unoptimized`), para o
  pixel art não borrar. O componente é `components/projetos/banner-projeto.tsx`,
  usado na lista de projetos e na vitrine do início. A página-modelo e os
  scripts das artes ficaram fora do repositório. ELOS e DB Connect têm arte
  aprovada e entraram no repositório em 02/12, quando ele confirmou as
  autorizações do David (ELOS) e do cliente (DB Connect).
- **Vitrine do início** (02/12): o bento de sempre (o CS2 Cortex grande, em
  duas colunas e duas linhas, e cinco menores), só com as artes, que já
  trazem o logo e o nome (o link tem o nome em `aria-label`). Com o mouse na
  arte, roda o vídeo, como na lista. A seção cabe na tela sem rolar e usa a
  largura (pedidos dele): os menores ficam em 2:1, um corte leve das artes
  16:9, e a largura da vitrine segue a altura da janela
  (`md:max-w-[calc(200svh_-_568px)]`; em 1440x900 já usa a largura toda). O
  título é compacto, com o "ver todos" ao lado. Recusadas: seis cartões
  iguais e o texto em faixa embaixo da arte.
  O CS2 Cortex fica sempre no destaque; as cinco vagas menores são sorteadas
  entre os outros projetos a cada carregamento (o F5 traz outra vitrine),
  com os que têm arte primeiro. O sorteio é no navegador
  (`inicio/vitrine-sorteada.tsx`), sem quebrar a hidratação.
- **Menu** (02/12): os links seguem a ordem das seções no início (Sobre,
  Casos, Projetos) e Ideias, que não tem seção lá, fica por último. Vale no
  cabeçalho, no menu do celular e no rodapé (`PAGINAS` em
  `inicio/cabecalho.tsx`).
  **29/12:** Ideias saiu do cabeçalho e do menu do celular, porque uma seção
  com um texto só parece abandonada; ficou no rodapé, e as páginas seguem no
  ar (o Sobre e o Post 17 levam para a ideia). Volta ao cabeçalho com três
  textos: candidatos são os Posts 1 (já saiu), 23 (26/02) e 29 (12/03). Ele
  sugeriu uma seção de métricas no lugar; a recomendação foi não fazer
  (repetiria os números da home e dos casos) e pôr o jogo. Ele aceitou:
  entrou o **Jogar** (`inicio/jogar.tsx`), último item do cabeçalho, como
  pílula própria: um laser vinho dá a volta na borda (`borda-laser` no
  globals.css), e no hover a mira de quatro hastes fecha e gira, o fundo
  acende em vinho e o rótulo se decodifica; no clique, a pílula afunda. Em
  30/12 ele pediu que fosse "como um botão de controle, meio saltadinho":
  virou `botao-controle` no globals.css, a face saltada sobre uma lateral
  vinho, que sobe no hover, afunda no clique e volta com mola (o fundo
  vinho do hover saiu). Ele não gostou; pediu mocks com os efeitos de
  antes "ajeitados do melhor jeito": 5 em `?jogar=1` a `5` (qualquer
  página), com o painel embaixo (`inicio/jogar-mocks.tsx`): 1. pílula
  (a de 29/12, com brilho vinho no hover e o clique afundando 1 px em vez
  de encolher); 2. vidro (saltada de leve, o vinho acende embaixo); 3.
  arcade (fliperama em vinho escuro, lateral fina); 4. botão (o botão
  redondo de controle só na mira, o rótulo solto do lado); 5. enche (o
  vinho sobe de baixo e enche a pílula). Todos com o laser na borda, a
  mira que fecha e gira e o rótulo que se decodifica. Ele escolheu o 2,
  vidro (`jogar-vidro` no globals.css); os outros, o painel e o
  `botao-controle` saíram. No
  menu do celular, "Jogar" vem com a mira em vinho; no rodapé, é um link
  como os outros. Leva ao jogo atual do quarto em `/jogo`. Decisões do
  mesmo dia: manter a digitação dos "##" no Sobre e pente fino dos textos do
  Sobre feito por ele com calma. Ainda em 29/12 ele pediu o deploy: a
  `feat/sobre-mocks` (com a `fix/sobre-fatos` dentro) entrou na `main` por
  avanço rápido, depois do check e do teste de ponta a ponta.
- **Página Sobre** (03/12, pedido dele: estava fora do estilo e não podia
  repetir a home): virou um README aberto num terminal, escolhido entre 8
  mocks (`D:/workspace/Claude outputs/portfolio-estetica/sobre-mocks/`). A
  cara de arquivo fica só na moldura (barra com três pontos e
  `~/rodrigo-vieira/README.md`) e nos marcadores (#, ##, ✓); o texto é
  normal, para quem não é da área ler sem esforço. Tudo cabe na janela:
  texto, nota sobre IA, princípios, trajetória com o resumo de cada item e,
  na coluna da direita, o retrato, a stack por área e os idiomas.
- **Sobre reestruturado** (29/12, texto dele em pt, que substitui as
  versões anteriores; en e es traduzidos no mesmo tom; o visual ficou):
  - Computador: coluna principal com nome, cargo, bio, "O que procuro",
    "Como trabalho" e Experiência; lateral com retrato, Stack, Formação e
    Idiomas. A Experiência começou na largura toda, embaixo das duas, mas
    deixava um vão de uns 470 px embaixo do Como trabalho; no mesmo dia ele
    pediu para ajustar e ela foi para a coluna principal. Celular: nome, cargo,
    retrato, bio, procuro, princípios, Experiência, Stack, Formação,
    Idiomas. As colunas viram `contents` no celular e o `order` intercala.
  - A bio nova (três parágrafos) fica em `profile.ts` e vale também para o
    painel "Sobre" do jogo. A nota sobre IA saiu do Sobre (a frase agora é o
    princípio "IA com travas") e a chave `inicio.sobre.ia` foi apagada.
  - "O que procuro" é seção nova, na cor vinho que era da nota sobre IA.
  - Cada princípio termina com um link: três casos e a ideia de IA, na rota
    do idioma. O texto do link vem das mensagens, não do título do caso
    ("90 ms para 3,5 ms" é mais curto que o título).
  - Experiência substitui Trajetória: só trabalho e esporte, e o esporte sem
    parágrafo. Os resumos da DBC e do freela em `experience.ts` são os
    novos (o jogo também mostra). A formação foi para a lateral, com o
    período "set/2025 – abr/2027, em andamento"; a USP aparece como "USP"
    no site inteiro.
  - A Stack do Sobre é uma lista própria (`sobrePagina.stackGrupos`), na
    ordem dele. `skills.ts` não mudou: alimenta a home, o jogo, o filtro de
    projetos e o contador "Tecnologias em uso".
- **Retrato do Sobre** (29/12, pedido dele: "a foto pode ser muito melhor,
  interativa"). Cinco mocks num painel `?foto`: 1 relevo (cartão que
  inclina, luz vinho por trás), 2 ASCII com lente, 3 scanner, 4 lanterna
  vinho, 5 folha com os quatro retratos de estúdio. Ele escolheu o 3 e
  pediu duas coisas: foto mais nítida e a foto do LinkedIn no lugar do
  retrato de braços cruzados (que é o mesmo da abertura).
  - Ficou `retrato-scanner.tsx` (motor em `retrato-tela.ts`): um laser
    vinho varre a foto; abaixo da linha, a foto em pontilhado de 1 bit
    (Bayer 4×4), quase só no rosto. Entra com uma varredura quando aparece
    na tela; a linha segue o mouse ou o toque; parado, refaz a varredura a
    cada 9 s. Sem movimento no sistema, foto inteira e parada; sem
    JavaScript, a foto num `<noscript>`.
  - Nitidez: a foto é reduzida uma vez só, em alta qualidade
    (`createImageBitmap`, `resizeQuality: "high"`), no tamanho exato da tela
    (até 3×), e copiada pixel a pixel a cada quadro. Antes, reduzir a imagem
    grande a cada quadro deixava a foto mole.
  - Foto: `public/images/retrato-social.webp` (1200 × 1500, 30/12). Ele
    achou a do LinkedIn "muito diferente" da cara dele hoje e pediu uma
    social a partir das fotos de novembro: quatro versões no Higgsfield
    (nano_banana_pro, edição de foto real com blazer e fundo escuro, 8
    créditos), em `Claude outputs/retrato-social/`. Ficou a versão 2, a mais
    fiel ao rosto ("o sobre está bom do jeito que está"). A foto antiga,
    `retrato-linkedin.webp`, saiu do repositório (fica no histórico do git).
  - A cortina que subia o retrato saiu da animação do README: o scanner tem
    a entrada própria. Os outros mocks, o painel, `retrato-sobre.webp` e
    as cópias dos quatro retratos saíram. A regra de 25/11 (nada por cima
    da foto) segue valendo na abertura; no Sobre, ele escolheu um efeito que
    muda a própria foto. Nada foi gerado no Higgsfield.
- **Página de casos em mosaico** (30/12). Pedido dele em 29/12: "dar uma
  melhorada na página de /casos, 5 mocks com os estilos das já feitas". A
  primeira leva (git log, casos.md, números, índice e editor) foi recusada:
  "fez os mocks totalmente diferente dos que já tem hoje, queria que se
  inspirasse no que já tem e fizesse por cima". A segunda partiu do cartão
  de então (o "revelar": foto, vidro, vídeo no hover) em 5 arranjos
  (revelar, paisagem, destaque, por projeto, mosaico). Ele escolheu o
  mosaico, "meio desorganizado assim mesmo, alguns cards um pouco maiores,
  outros um pouco menores", e pediu o sublinhado do filtro só no nome, sem
  o total. Os mocks, o painel `?mock`, a paginação e o `CartaoRevelar`
  saíram.
  - O que a página antiga tinha de ruim: todo caso do mesmo projeto usava a
    mesma foto, a tela deitada saía cortada no cartão em pé, o vidro ficava
    cinza em foto clara, o cartão não dizia de que projeto era o caso e os
    23 casos ficavam em 4 páginas.
  - O cartão (`components/casos/cartao-caso.tsx`, também na página de cada
    projeto): cada caso pega uma tela diferente da galeria do projeto
    (`casosDoSite` em `dados.ts`, a mesma foto nas duas páginas); a foto
    fica presa no canto de cima à esquerda, ou inteira sobre um fundo dela
    borrado nos cartões deitados, do tablet para cima; degradê escuro
    embaixo do vidro; "❯ projeto · data" em cima do título; o primeiro
    número num selo de vidro; a borda com o laser do site no hover.
  - O mosaico (`casos-mosaico.tsx`): todos numa página, com filtro por
    projeto. Faixas de formas em linhas de 5rem e 12 colunas no
    computador; cada faixa fecha as 12 colunas sem buraco, e quando sobram
    1 ou 2 casos (no filtro) entra uma faixa de sobra. Os cartões grandes
    mostram resumo e números; os outros abrem no hover. No celular, uma
    coluna com alturas diferentes.
- **Página de cada projeto em 5 mocks** (30/12). Pedido dele: "mocks de
  vários tipos das páginas de cada projeto, usando outras bibliotecas,
  React Bits; bem bonita, autêntica, mas vendo os estilos das outras
  páginas". Em qualquer projeto, `?mock` na URL abre um painel embaixo
  (`/pt/projetos/esplendido?mock=1` a `5`; "–" é a página atual). Sem o
  parâmetro, nada muda. Todos usam os mesmos dados da página atual
  (`components/projetos/mocks/dados.ts`) e terminam nos casos do projeto
  (o cartão dos casos) e no próximo projeto grande, com o laser embaixo.
  1. Cinema: título enorme com o comando, o vídeo, a stack correndo em
     duas faixas no ritmo da rolagem (ScrollVelocity), o texto com a ficha
     presa ao lado e os números enormes contando (CountUp).
  2. README: o projeto como o README do Sobre, numa janela de editor:
     selos no jeito dos shields, o resumo em citação, seções "##", os
     números em cartões com luz que segue o mouse (SpotlightCard) e um
     `projeto.json` preso ao lado.
  3. Bento: tudo em blocos, como o mosaico dos casos: o vídeo no maior, o
     resumo e a ficha ao lado, números contando, a stack passando
     (LogoLoop) e as telas inclinando com o mouse (TiltedCard).
  4. Pilha: abre dividido, texto de um lado e as telas numa pilha de cartas
     que passa sozinha, para no mouse e se arrasta (Stack); embaixo, o
     vídeo, o texto e os números em grade.
  5. Narrativa: a descrição e os destaques viram capítulos que acendem um
     por vez na rolagem, com um trilho vinho enchendo do lado e a tela
     presa à direita trocando em fade (motion); no celular, a tela vai
     embaixo de cada capítulo.
     Os componentes do React Bits novos ficam em `components/reactbits/`
     (tilted-card, spotlight-card, count-up, stack, scroll-velocity), copiados
     do original, com a checagem de tipos desligada por arquivo. Quando ele
     escolher, saem os mocks, o painel e os componentes que sobrarem.
  - Ele gostou mais do 1 (cinema), "mas ainda não é a versão final". Pediu
    o status (no ar, período, mercados) à direita, na mesma linha do
    `❯ cd projetos/…`, e a direção para tudo daqui em diante: "focar
    bastante no minimalismo, mas deixando tudo bem trabalhado". O cinema
    foi enxugado nessa linha: a stack numa faixa só e apagada, seções
    separadas por um fio com o rótulo preso à esquerda (a ficha ao lado da
    descrição), destaques em lista com fios, números soltos no espaço e os
    casos com o mesmo rótulo mono, sem o título grande.
    Depois ele pediu novos mocks derivados do 1, para escolher um ou
    misturar partes. Os antigos 2 a 5 (README, bento, pilha, narrativa) e
    os componentes do React Bits que só eles usavam saíram. O painel agora
    tem o 1 (cinema) e cinco variações, cada uma trocando partes:
    2 gigante (o nome ocupando a largura toda e o vídeo de ponta a ponta),
    3 ficha (topo dividido com a ficha técnica à direita, sem a faixa da
    stack, história numa coluna de leitura centrada e números numa faixa
    suíça com fios), 4 leitura (abertura da história em letra grande e o
    resto em duas colunas, destaques que acendem um por vez na rolagem e
    casos num carrossel horizontal), 5 moldura (vídeo numa moldura com
    cantos de visor, destaques em grade 2 por 2, números em linhas de
    livro-caixa e a capa do próximo projeto seguindo o mouse) e 6 silêncio
    (o mais enxuto: ficha numa linha só, sem faixa nem coluna de rótulos,
    casos em 2 colunas e anterior e próximo lado a lado).
  - Ele misturou partes (30/12) e a página nova virou uma montagem
    (`mocks/montagem.tsx`): o topo do 3, a história do 4 (sem a ficha, que
    já está no topo) e os números do 1. Mídia fica no 1, mas refeita no
    próprio `midia-projeto.tsx` (vale para a página atual também): vídeo e
    telas numa moldura escura com fio fino, em vez do branco direto no
    preto; a fileira de telas arrasta com o mouse (com um resto de inércia;
    arrasto não amplia, clique sim); setas só no traço (chevron), sem fundo,
    nas pontas e na altura das telas, sobre o desfoque da borda, somem no
    fim; o vídeo começa sozinho e sem som ao abrir a página (movimento
    reduzido ou máquina fraca esperam o play). O "código privado" saiu de
    baixo do `cd` (ele não gostou) e virou o fecho da ficha técnica: cadeado
    vinho e o texto em mono decifrando (repositório aberto mostra o link
    "Código ↗" ali). O topo subiu (menos espaço entre o cabeçalho e o
    "Todos os projetos").
  - Escolhas seguintes (30/12): destaques 8 (presos, um por vez) e próximo
    4 (o `❯ cd ../slug` do terminal) entraram fixos na montagem; os outros
    destaques e próximos saíram.
  - Ajustes de 31/12:
    - Mídia 7 (baralho) escolhida e fixa: vídeo em 7 colunas e o baralho
      em 5, cartas 16:10 com a foto cobrindo a carta inteira. Ele achou
      estranho o vazio em volta dos prints de celular; eles entram juntos,
      três por quadro 16:10 (dois nos mapas da navegação), gerados por
      `apps/web/scripts/compor-telas.mjs` (`bun run --filter @portfolio/web
telas`). Os quadros ficam no campo novo `frames` do projeto; a
      `gallery` continua igual, porque é dela que saem as fotos dos casos
      (em /casos e no início). Esplêndido: 15 imagens viram 8 cartas; DB
      Connect: 2 quadros (o print "Meus trabalhos" repetia a home e saiu).
      As outras mídias saíram.
    - Destaques 8: "não é para ter espaço vazio da seção em nenhum
      momento". O palco preso ocupa a tela inteira abaixo do cabeçalho:
      rótulo em cima; embaixo, o número em Anton crescendo com a tela
      (tokens `text-palco` e `text-palco-lg`) e a frase ao lado, na linha
      de base dele. Um espaçador dá o curso (70% de tela por frase).
    - História: sem a ficha, os parágrafos de baixo ocupam a largura toda
      (antes começavam na coluna 4 e deixavam um vão à esquerda).
    - Em números: o rótulo deixou de ser `sticky` (ele parecia se arrastar
      com a rolagem); fica parado.
    - Próximo 4: uma seta só em traço fino (haste longa e ponta aberta, a
      mesma linha das setas da mídia) ao lado do nome; ela se desenha
      depois que o nome assenta e, no hover, acende em vinho e avança.
    - Casos: ele recusou também a terceira leva. Quarta leva no painel
      (`?casos`): 1 a grade de hoje, 2 um por vez (preso, tela cheia, foto
      à esquerda e odômetro, título e números à direita, como o destaques
      8), 3 manchetes (os títulos correm como um parágrafo; o da vez acende
      com o laser e a linha de baixo mostra data e número), 4 stories (um
      quadro com segmentos em cima, avança sozinho a cada 6 s, pausa no
      hover) e 5 fundo que troca (lista grande; a foto do caso em hover
      vira o fundo da seção, escurecida e tingida de vinho).
  - Ajustes de 31/12 (segunda rodada):
    - Destaques 8: o número em tela cheia ficou grande demais; ele quis a
      seção menor, ainda sem vão. No computador, o "Em números" entrou no
      pé do palco preso (rótulo dos destaques, número e frase em cima;
      números embaixo), e o número fica com o que sobra da altura, entre
      10rem e 24rem (~372px numa tela de 900px; antes ~630px). No celular,
      sem espaço para os dois, o palco segue em tela cheia com o número
      grande e os números vêm depois, como seção própria.
    - Casos 2 escolhido, mas sem prender a rolagem: um caso por vez (foto
      à esquerda; odômetro, data, título, resumo e números à direita) e um
      menu ao lado do rótulo com as setas em traço da mídia e um traço por
      caso (o da vez cresce e acende; clicar leva direto). As setas do
      teclado também passam, e o Tab leva ao caso focado. Os casos 1, 3, 4
      e 5 saíram.
  - Ajustes de 31/12 (terceira rodada):
    - Mídia 7 sem moldura nem borda: só o vídeo e as fotos, de canto
      arredondado, ocupando o lugar da moldura; o laser na borda da carta
      de cima no hover continua.
    - Destaques 8: o número ainda estava grande; ele quis "mais ou menos do
      tamanho do texto". Um índice (as quatro frases à vista, a da vez
      acesa) foi tentado e recusado: "eu queria do outro, como tava, só
      diminuísse o número". Voltou o layout anterior (número e frase em
      cima, "Em números" no pé do palco no computador), com o número em
      `text-8xl`/`lg:text-9xl`, perto da altura da frase. Os tokens
      `text-palco` saíram.
    - Destaques 8 sem tela presa: com o número pequeno, a tela presa
      (que precisa ocupar a tela inteira para não mostrar vazio embaixo
      enquanto está presa) deixava um vão grande; ele quis o widget igual,
      sem o vão. A seção passou a ter a altura do conteúdo e a frase da vez
      troca com a rolagem enquanto o bloco atravessa a tela (do topo a 85%
      da tela até o cabeçalho, uns 175px por frase numa tela de 900px).
      "Em números" voltou a ser seção própria, logo depois.
    - Destaques 8 com trava de verdade (ele quis "quando chegar, travar e
      rolar todos os destaques"): sem `sticky`, a página para com a seção
      no meio da tela (fim da história em cima, números embaixo, sem vão);
      roda, arrasto e teclas passam as frases (uma a cada 450 ms no
      mínimo, para a inércia do trackpad não queimar todas) e depois da
      última, ou antes da primeira subindo, a rolagem solta. Só trava com
      a mão do visitante (viagem até âncora passa direto); Tab para fora
      solta. Em `destaques/use-trava.ts`; usa `lenis.stop()`/`start()`.
    - Casos 2: a moldura da foto fica parada e só a imagem troca no lugar,
      num esmaecer ("a foto fixa, não rolando e passando"); o texto
      continua passando.
    - Topo: saiu o "← Todos os projetos". O ❯ do `cd projetos/{slug}`
      virou o link de volta: no hover ou no foco ele vira para trás (❮) e
      aparece a dica "Todos os projetos". `Comando` ganhou `semSeta`.
  - Ajustes de 31/12 (última rodada):
    - Dica do ❯: só "Voltar" (texto novo `voltarCurto`: Voltar, Back,
      Volver), pequena, em vidro fosco (pílula translúcida com desfoque).
    - Topo e mídia cabem juntos na primeira tela, sem rolar: menos espaço
      entre os dois (gap 12 em vez de 32), resumo em xl, linhas da ficha
      mais baixas e a stack correndo em linha em vez de duas colunas. Em
      tela baixa, a mídia estreita pela altura (a conta supõe o topo com
      uns 31rem); sem vídeo, o baralho sozinho também. Medido em quatro
      projetos e cinco telas (1280×720 a 1920×1080): cabe em todas.
    - Casos: o que ainda se mexia era o vídeo do caso rodando no lugar da
      foto. Agora é só foto, parada.
    - Ficha técnica: período e mercados à esquerda, "No ar" à direita, e o
      trecho de laser do fio de cima acompanha, em cima do "No ar".
    - Mídia: no hover, o laser do Jogar dá a volta na borda do vídeo e da
      carta de cima, com 2 px e brilho vinho para aparecer sobre telas
      claras.
    - Abertura da página: tudo sobe e entra em foco em cascata (comando,
      nome, resumo, botão e ficha; depois o vídeo e o baralho), com o
      `Surgir` das partes. A cascata leva cerca de 1,4 s.
    - "No ar" virou botão para o site do projeto (pílula vinho
      translúcida, seta ↗ que avança no hover, rótulo acessível "Ver no
      ar"). Só aparece como botão quando o projeto tem `links.demo`: hoje
      DB Store e Daisy. Esplêndido, DB Connect, Memoreba e CS2 Cortex estão
      no ar sem endereço no conteúdo, então o status fica só como texto.
    - Próximo 4: ele não gostou da seta desenhada; das cinco geradas
      (círculo, tecla Enter, cascata, cheia e laser), escolheu a 4: seta
      maciça no peso do nome, apontando ↗, que deita para → e acende no
      hover. O nome deixou de decifrar (ele quis algo mais simples): sobe
      de leve e entra em foco logo depois do comando digitado.
    - A dica "Voltar" do ❯ saiu: "não precisa da tooltip, só da
      animaçãozinha". No hover ou no foco, só a seta vira para trás; o
      nome "Voltar" fica para o leitor de tela.
  - **Versão final (31/12).** "Isso já é a versão definitiva": a montagem
    virou a página de todos os projetos, sem `?mock`. Mora em
    `components/projetos/pagina/` (`pagina-projeto.tsx` monta as seções:
    `ficha-tecnica`, `midia`, `historia`, `destaques` com `use-trava`,
    `numeros`, `casos` e `proximo`; `dados.ts` traduz o projeto e os
    rótulos; `ampliada.tsx` é a imagem ampliada). Saíram a página antiga
    (`projeto-detalhe.tsx` e o `midia-projeto.tsx`), o painel, os mocks do
    cinema, o ScrollVelocity e o texto `projeto.voltar`, que ficou sem
    uso. Conferido nos sete projetos, no computador e no celular: sem erro
    e sem rolagem de lado. O ELOS, de nome longo, quebrava em duas linhas
    e empurrava a mídia para fora da primeira tela; nome com mais de 12
    letras usa um tamanho abaixo no computador e cabe numa linha. Topo e
    mídia cabem na primeira tela nos sete, de 1280×720 a 1920×1080.
    Depois do deploy, ele pediu o "No ar" como botão em todos os projetos
    no ar. Os endereços entraram em `links.demo`, conferidos no ar em
    31/12: `esplendidoapp.com`, `www.dbconnect.pt` (o app em Expo para web;
    o `dbconstrucoes.pt` do perfil não responde), `memoreba.com.br` e
    `cs2cortex.com` (a página do produto; `/watch` pede login). O ELOS
    segue em construção, sem endereço. Com o endereço, o botão grande "Ver
    no ar" do topo também aparece nesses quatro (antes só DB Store e
    Daisy). Ele mandou tirar esse botão e deixar o "No ar" como era antes:
    sem a pílula nem a seta, só o ponto e o texto em vinho, mas ainda
    levando ao site (no hover, o texto clareia).
    Subiu no deploy de 31/12, junto com tudo o que estava só no commit
    local desde 29/12 (Sobre reestruturado, retrato social, casos em
    mosaico, Jogar de vidro, troca de idioma terminal).
- **Página de cada caso em mocks por seção** (31/12). Pedido dele: "gere
  vários mocks dessa página também, de cada seção, pra eu escolher as
  melhores de cada seção e a gente montar uma página de casos bem legal".
  Em qualquer caso, `?mock` abre um painel embaixo (`/pt/casos/<slug>?mock`):
  "–" é a página de hoje, "✦" é a montagem, e cada seção tem uma linha com
  as variantes (`?topo=2&midia=3…`): topo 5, mídia 5, história 5, números
  4, lições 4 e próximo 5. Código em `components/casos/mocks/` (cada seção
  numa pasta com `index.ts`; dados traduzidos em `dados.ts`, no formato de
  `partes.tsx`). A mídia usa as telas reais do projeto (só um caso tem
  vídeo; nenhum tem post do LinkedIn ainda). A página deve rimar com a de
  projeto final. Sai tudo quando ele escolher.
  - Escolhas de 01/01: topo 3 (centrado, `❯ cd ..`, título palavra a
    palavra até o cursor), mídia 5 (carrossel em perspectiva), história 3
    (holofote: só a parte do meio da tela acesa), números 3 (odômetro) e
    lições 2 (uma por vez, com traços). As lições deixaram de passar
    sozinhas a cada 6 s: passam pela rolagem, com a mesma trava dos
    destaques do projeto (`use-trava.ts`). Próximo 5 (vitrine) virou duas
    metades: o caso anterior à esquerda (seta maciça apontando para trás)
    e o próximo à direita; no primeiro e no último caso, o vizinho que
    existe ocupa a largura toda, com o texto ao lado da tela. Saíram o
    "Todos os casos" e a posição do pé do próximo. Depois, o rótulo "Caso
    anterior"/"Próximo caso" foi para dentro da tela: no computador aparece
    no hover (sobre um degradê escuro no pé, no canto do lado do caso); no
    celular fica sempre à vista. O painel `?mock` ficou
    só com "–" (página de hoje) e "✦" (montagem); as outras variantes
    saíram.
  - **Versão final (01/01).** "Acabou a página de casos": a montagem virou
    a página de todos os casos, sem `?mock`. Mora em
    `components/casos/pagina/` (`pagina-caso.tsx` monta as seções: `topo`,
    `midia`, `historia`, `numeros`, `licoes` e `proximo`; as peças de cada
    uma ficam em `*-partes.tsx`; `dados.ts` traduz o caso e os rótulos;
    `calmo.ts` é o modo calmo, usado pela história e pelo fim). Saíram a
    página antiga (`caso-detalhe.tsx`), o painel e os textos `caso.voltar`,
    `caso.projeto` e `caso.emBreve`, que ficaram sem uso. Conferido no
    computador e no celular: sem erro e sem rolagem de lado. Subiu no
    deploy de 01/01, junto com o "No ar" como link para o site de cada
    projeto no ar.
  - Fila que dá a volta (01/01, depois do deploy). No primeiro e no último
    caso, o fim da página mostrava um vizinho só. Pedido dele: "se fosse o
    primeiro, mostrasse o último da fila, pra sempre ter um próximo e
    sempre ter um anterior". O anterior do primeiro é o último e o próximo
    do último é o primeiro; o fim tem sempre as duas metades, e o desenho
    do vizinho sozinho saiu.
- **Fatos do Sobre corrigidos** (29/12, lista dele com 14 incoerências; vale
  para o site inteiro):
  - Irlanda era só plano: o Esplêndido roda só em Portugal. Saiu da bio, da
    DBC, da home ("2 países"), de /projetos, dos metadados e do jogo.
  - Java, Spring Boot, Python, MySQL e MongoDB vão para "Formação e estudo"
    (nunca usados em trabalho; nenhum dos 12 repositórios de `D:\workspace`
    usa MySQL ou MongoDB em código). Saíram da stack da home e das
    palavras-chave. Nome de stack com palavra em português leva `label` nos
    três idiomas.
  - Datas em mês/ano na trajetória e no topo de cada projeto. DB Connect foi
    freela de nov/2025 a jun/2026 (git); ELOS é pela DBC.
  - Casos e a ideia mostram `addedAt`, o dia em que entraram no site (24/11 ou
    01/12/2026, pelo git); `publishedAt` segue sendo a data do post e só
    ordena. Nada de data futura na página nem no sitemap.
  - "Sem vínculo formal" saiu (o título já diz freelance). "Full Stack" é a
    única grafia. Certificados: ficam os dois da Rocketseat; Udemy e Hashtag
    não entram.
  - CS2 Cortex é do freela (out/2025 a mar/2026), mesmo com commits pela DBC
    em nov e dez/2026: ele confirmou em 29/12.
- **Animação e CTA do Sobre** (29/12, pedido dele, branch
  `feat/sobre-mocks`, em cima de `fix/sobre-fatos`):
  - Animação escolhida, mistura dos mocks 1 e 5 (`readme-animacoes.ts`),
    roda sempre, sem parâmetro: nome do arquivo, nome e cada "##" digitados
    com um cursor vinho fino (traço de 2 px; o bloco "▍" ele achou grosso);
    texto sai palavra por palavra; retrato sobe de baixo; na rolagem, os
    princípios sobem um a um saindo do desfoque, com o ✓ estalando depois
    (o "[ ] → [x] → ✓" ele achou ruim); stack e idiomas item por item.
  - Trajetória do Sobre diferente da home de propósito (lá é a linha com
    pontos que acendem): cada marco entra como linha de log, com um risco
    vinho que corre o separador e apaga, a data digitada e o texto subindo.
  - O cargo embaixo do nome perdeu a borda vinho à esquerda: parecia um
    cursor (pedido dele, 29/12).
  - Bugs da versão 1 corrigidos: o nome quebrava linha e o cursor ia parar
    ao lado do subtítulo (o h1 é text-balance e o texto mudava de tamanho
    enquanto era digitado). Agora as letras já estão no lugar, invisíveis,
    e o cursor é pseudo-elemento da letra da vez, sem ocupar espaço.
  - A troca de texto é desfeita na limpeza do efeito: sem isso, a segunda
    montagem do React (no dev) lia o texto já apagado.
  - CTA: ele não quis nenhum dos 5 primeiros (fim do arquivo, seção no
    README, `./contato.sh`, e-mail gigante, letreiro). Segunda rodada, 3
    mocks no painel de `/pt/sobre?mocks` (`cta-variantes.tsx`): 1 feixe de
    laser que desce com a rolagem e acende o título; 2 bento com luz que
    segue o mouse, hora de São Paulo e o e-mail que copia; 3 cartão de
    visita que inclina com o mouse e vira para mostrar os canais. Ele
    ficou entre os 3 e pediu mais dois (feixe com bento e feixe
    melhorado); não gostou de nenhum dos dois e pediu para refazer mais
    premium, mais dois novos, podendo usar bibliotecas. Terceira rodada:
    4 vidro (`cta-vidro.tsx`, `vidro-cena.tsx`): um ❯ de vidro em 3D
    (react-three-fiber e drei, MeshTransmissionMaterial) refrata o título
    e o laser, com uma luz vinho atrás; 5 crachá (`cta-cracha.tsx`,
    `cracha-cena.tsx`): o crachá dele pendurado num cordão vinho, com
    física (rapier e meshline), que se puxa e solta; 6 editorial
    (`cta-editorial.tsx`): título enorme em contorno que a tinta preenche
    com a rolagem e uma lente preenche sob o mouse, botão redondo
    magnético que manda e-mail e os canais em colunas; 7 seda
    (`cta-seda.tsx`, `seda-shader.ts`): shader próprio em WebGL 2 de um
    tecido vinho e uma doca de vidro com ícones que crescem com o mouse.
    Ele gostou do 7 e pediu a largura da janela do README e animação na
    rolagem: o cartão abre a partir de um traço de laser no meio, o
    título sobe palavra por palavra e a seda corre com a rolagem. O 3D e
    o shader só carregam com placa de vídeo e sem menos movimento
    (`cena.ts`); fora disso, cada um tem a versão parada em HTML.
  - CTA escolhido (29/12): o 7, a seda (`cta-sobre.tsx`, `seda-shader.ts`).
    Ele perguntou se valia ter CTA no Sobre ou só o README; a recomendação
    foi manter, porque é onde a pessoa termina de ler e decide falar com
    ele. Saíram os outros seis, o painel `?mocks` e as bibliotecas 3D
    (three, react-three-fiber, drei, rapier, meshline). O shader só liga
    com placa de vídeo e sem menos movimento; sem isso, fica um brilho
    vinho parado em CSS.
- **Bandeja do "Falar comigo"** (29/12, pedido dele): no hover ou no foco,
  desce embaixo do botão uma bandeja com WhatsApp, e-mail, LinkedIn, GitHub
  e o CV, um a um. Substitui o CV que deslizava ao lado (27/11). Só com
  mouse, a partir de 768 px. A primeira animação (descer e aparecer) ele não gostou; agora a pílula
  se abre da direita para a esquerda e cada item corre do canto do botão até
  o seu lugar, saindo do desfoque com uma mola, do CV ao WhatsApp. Em
  30/12 ele achou "meio bugadinho": a mola no deslize passava do lugar e o
  WhatsApp saía cortado pela borda, e a bandeja ficava aberta depois do
  clique (o link guardava o foco). Agora a mola fica só no tamanho, o
  deslize para no lugar, o hover dos ícones muda na hora e o foco só abre a
  bandeja quando é do teclado (`:focus-visible`).
- **Página de cada projeto** (02/12, pedido dele): no lugar de "imagens em
  breve", o vídeo de apresentação com som (`presentation` no projeto,
  `public/projetos/<slug>/apresentacao-completa.mp4`, 1280 px, 2 a 5 MB,
  só carrega quando a pessoa dá play, com a arte de capa) e, embaixo, um
  carrossel com as telas reais do produto (`gallery`, em
  `public/projetos/<slug>/galeria/`), com setas e a imagem ampliada ao
  clicar (`components/projetos/midia-projeto.tsx`). As telas saíram das
  mesmas gravações dos vídeos e das capturas oficiais dos repositórios; o
  script que monta as galerias ficou fora do repositório. A primeira tela da
  galeria também vira a foto dos casos do projeto. A Daisy segue com as 3
  fotos antigas até a UI nova.
- **Vídeos de apresentação** (02/12): o do CS2 Cortex (55 s, telas reais do
  Watch 2D e do Viewer 3D, muito texto, trilha 8-bit do Higgsfield) é a
  referência; o 16:9 foi para o LinkedIn. No mesmo molde (55 s, cortes na
  batida de 120 bpm, cores, fontes e transição de cada marca, trilha própria
  do Higgsfield e efeitos sintetizados) ficaram prontos DB Store, Esplêndido,
  DB Connect, Memoreba e ELOS, em 16:9 e 4:5, em
  `D:/workspace/Claude outputs/portfolio-estetica/videos-projetos/<slug>-v2/`.
  A versão sem som, em 960 px, é o `public/projetos/<slug>/apresentacao.mp4`
  que roda no hover da arte. De onde veio cada tela: DB Store e Memoreba, das
  landings em produção (na DB Store, as fotos das skins não carregam em
  produção porque o armazenamento do Supabase deles responde 402; na
  gravação foram trocadas pelos renders 3D do repositório); Esplêndido, das
  capturas de apresentação do repositório (`_ativos/apresentacao`, dados de
  demonstração); DB Connect, do app real servido localmente com o Supabase
  interceptado e dados fictícios (nada foi à produção); Memoreba (admin e
  coach), das gravações de teste do repositório; ELOS, do repositório
  rodando local com a base de demonstração (a produção ainda serve o site
  antigo). A Daisy fica para depois: ele está mudando a UI. Os previews e
  banners antigos saíram porque ele os recusou. O motor e as configurações
  dos vídeos ficaram fora do repositório. As prévias
  estão em `D:/workspace/Claude outputs/portfolio-estetica/projetos-mocks/`.
- **Servidor de desenvolvimento** (24/11): site na porta 3400 (a 3300 passou a
  ser do Daisy), API na 3001.
- **Currículo e projetos** (24/11): vale o currículo atualizado (DBC desde
  out/2025; freela de out/2025 a jul/2026). Daisy e ELOS Imobiliária entraram
  em `projects.ts`. Prints e vídeos dos projetos: o agente tira e monta
  depois, não agora.
- **Currículo em PDF** (09/12): o português é o PDF novo do Rodrigo, feito no
  Word (`public/curriculo/rodrigo-vieira-de-sousa-pt.pdf`), com as datas
  padronizadas em 08/12. O inglês e o espanhol (`-en.pdf` e `-es.pdf`) são
  traduções dele no mesmo layout (Arial, A4, uma página), geradas pelo agente
  com o Chromium do Playwright; o script fica fora do repositório, em
  `D:/workspace/Claude outputs/portfolio-estetica/curriculo/gerar.mjs`. As
  traduções acrescentam "Português nativo" nos idiomas. Ao mudar o PDF em
  português, atualizar os textos do script e gerar de novo. Cada idioma do
  site baixa o seu.
- **IA** (24/11): o site diz que ele trabalha com IA no dia a dia, mas sem
  depender dela (frase no sobre, nos três idiomas).
- **Movimento** (24/11): GSAP 3.15 (ScrollTrigger e SplitText) num componente
  só, `apps/web/src/components/inicio/movimento.tsx`, montado no layout do
  site. As seções marcam elementos com `data-mov` e continuam de servidor.
  Abertura: título sobe palavra por palavra, retrato entra e desce mais
  devagar. Sobre: texto acende com a leitura. Casos: carrossel em arco fixo na
  tela a partir de 1024 px (no celular, arrasta). Números sobem de trás de uma
  máscara. Trajetória: linha se desenha e acende os marcos. Contato: bloco
  cresce. Sem movimento pedido no sistema: tudo parado; máquina com até 2
  núcleos ou 2 GB: só entradas simples. O GSAP fixa um div interno de
  `#casos`, nunca um filho direto do `<main>` (o React perde o nó ao trocar
  de página).
- **Páginas novas** (24/11): `/projetos` (lista em linhas, clientes e
  próprios), `/projetos/[projeto]` (com os casos do projeto), `/sobre`
  (bio, como trabalho, trajetória completa, stack, idiomas e contato) e
  `/ideias` com a primeira ideia, tirada do post 4 ("Programo com IA: as
  regras"). O post 20 fica de fora até ele preencher os trechos
  `[RODRIGO: ...]`. Toda página declara canonical e versões de idioma por
  `src/i18n/caminho.ts`; a troca de idioma mantém a página. Nome curto do
  site passou a ser "Rodrigo Vieira", como ele assina.
- **Limpeza** (24/11): saíram as seções, o cabeçalho e o rodapé do currículo
  antigo, os componentes do React Bits e os textos sem uso. O seletor de
  idioma do jogo foi para `components/game/locale-switcher.tsx`.
- **Menu do celular e main** (24/11): abaixo de 768 px o cabeçalho mostra
  "Menu", que abre a navegação em tela cheia com os idiomas. O redesenho foi
  junto na `main` no mesmo dia, depois do check e dos testes.
- **404 e compartilhamento** (25/11): 404 traduzida (rota pega-tudo
  `[locale]/[...resto]`; antes todo caminho errado caía na 404 global), 404
  global nas cores novas e cartão de compartilhamento com título, subtítulo e
  retrato (`public/images/retrato-og.jpg`, porque o gerador não lê WebP).
  Título e descrição do site sem travessão, com o subtítulo da abertura.
- **Foto do LinkedIn** (25/11): 4 retratos sérios gerados no Higgsfield (8
  créditos), em `D:/workspace/Claude outputs/linkedin-perfil/`, fora do git.
  Ele já trocou a foto do perfil.
- **Hero interativo** (25/11, branch `feat/hero-interativo`): o Rodrigo achou
  a abertura fraca e mandou uma referência do Instagram (post DbwBRpLTWYw,
  portfólio "JISHNU"). Hoje: ao carregar, o LaserFlow do React Bits
  (`components/reactbits/laser-flow.tsx`, com a prop `onImpact` nossa) desce
  e, quando bate no fim do hero (cerca de 1 s), o conteúdo aparece. O nome
  gigante "RODRIGO VIEIRA" engrossa perto do mouse (Geist variável) e fica
  atrás do retrato; a fumaça vinho segue o cursor, também atrás.
  Em 25/11: feixe no centro exato da página, nascendo logo abaixo da barra do
  topo (com a borda esfumada, para não passar por trás dos links), links do
  menu centralizados em grade de três colunas, e entrada coreografada no
  impacto (foto sobe com a luz de baixo para cima, nome abre do centro saindo
  do desfoque, depois título e textos; cerca de 1,6 s).
  Ainda em 25/11: as letras do nome saem de dentro do feixe e se espalham, o
  título gira de leve ao subir e o botão principal dá um pulso de brilho.
  Corrigidos dois bugs antigos: a revelação procurava os blocos por um
  atributo errado (só a reserva de 2,5 s mostrava o conteúdo) e as palavras
  do título não se mexiam (elemento em linha ignora transform).
  Ainda em 25/11: o nome gigante passou a usar o TextPressure do React Bits
  (`components/reactbits/text-pressure.tsx`), com a fonte Roboto Flex pelo
  next/font (eixos de peso e largura): perto do mouse as letras engrossam,
  alargam e ficam vinho; parado, uma onda passa; clique solta uma onda. No
  celular o nome ocupa 2/3 da largura para as letras alargadas não saírem da
  tela. Retrato da abertura em resolução cheia (WebP 95, servido em qualidade
  92); ampliação 4K no Higgsfield cotada em 2 créditos, esperando o ok.
- **Regra do retrato** (25/11, pedido do Rodrigo): nada pode ficar por cima da
  foto dele, nem efeito de mouse, nem texto. O hero usa o retrato recortado
  (`public/images/retrato-recorte.webp`, fundo removido localmente com a
  biblioteca da IMG.LY, sem gastar crédito); laser, fumaça e nome ficam atrás.
  O contador de 0 a 100 saiu, trocado pelo laser.
- **Twin Falls descartado** (25/11): testados o laser "Twin Falls" do React
  Bits caindo sobre o retrato (em arco e contornando a silhueta) e a foto
  aparecendo antes do laser. O Rodrigo preferiu voltar ao laser atrás dele,
  batendo no fim do hero, sem nada por cima da foto. Os commits foram
  desfeitos com git revert; o código voltou ao estado do commit 6f45516.
- **Nome da abertura** (25/11): o Rodrigo achou que o TextPressure (letras
  que incham, alargam e ficam rosa, com onda) não combinava com o hero.
  Comparou quatro estilos e escolheu o "luz": nome fino e parado em Geist,
  aceso no centro como se o feixe o iluminasse, apagando para as pontas; no
  impacto a luz se abre do feixe para as pontas e depois segue o mouse. Peso
  fino (300) e letras um pouco separadas, a pedido dele
  (`components/inicio/nome-abertura.tsx`, utilitário `nome-luz`). Saíram o
  TextPressure e a fonte Roboto Flex.
- **Efeito do mouse** (25/11): depois de recusar fumaça, holofote, poeira,
  anel e Glow, e de achar o Splash simples, o Rodrigo escolheu o Ghost Cursor
  do React Bits (`components/reactbits/ghost-cursor.tsx`, montado em
  `components/inicio/efeito-mouse.tsx`). Otimizado: metade da resolução,
  menos pixels no sombreamento, sem granulado, posição da área guardada, só
  com mouse e fora de máquina fraca. Segue o cursor sem abertura própria nem
  deriva, soma luz ao laser (blend screen) e tem fiapos nas bordas.
- **Cabeçalho e laser** (25/11): no início o cabeçalho nasce escondido e desce
  junto com o resto no impacto; o feixe desce desde o topo da página. O
  cabeçalho inteiro é preto fosco (translúcido e desfocado), em todas as
  páginas: o feixe aparece borrado atrás e os links continuam legíveis.
  A marca à esquerda é um prompt de terminal: "❯ rodrigo-vieira" em Geist
  Mono, a seta em vinho e um cursor em barra fina. Ao aparecer, o nome é
  digitado letra por letra (uma vez por carregamento); o cursor pisca devagar
  quatro vezes e fica parado. Clicar no nome leva ao início; já no início, sobe ao topo.
  À direita, um botão "Falar comigo" fixo (Button do shadcn, vinho, sem pulsar),
  no computador e no celular, levando ao contato. É o único caminho para o
  contato no cabeçalho: o link "Contato" saiu da navegação e do menu do
  celular. Na página que já tem a seção de contato (início e Sobre), o botão
  rola até ela suavemente, mesmo clicando de novo; nas outras, navega até o
  contato do início sem recarregar.
- **Seções interativas** (26/11, branch `feat/secoes-interativas`, aguardando
  aprovação): a linguagem do hero levada para as outras seções, só com CSS e
  GSAP (nada de WebGL novo), tudo parado para quem pede menos movimento:
  - comando de terminal acima de cada título (`cat sobre.md`, `ls casos/`,
    `git log --oneline`, `./contato.sh`...), digitado quando a seção entra,
    nos três idiomas (`inicio.comandos`; saiu o rótulo "Sobre");
  - holofote: luz vinho que segue o mouse nos cartões que são link e acende a
    borda perto do cursor (`holofote` no globals.css, ouvinte em `secoes.ts`);
  - números reais contam do zero (o leitor de tela ouve só o valor final).
    Desde 27/11 são 8 métricas da carreira, não dos casos (pedido dele: os
    casos já documentam os números de cada projeto). Levantadas pelo agente em
    27/11 no git dos 14 repositórios em `D:/workspace` (os três e-mails dele,
    commits sem merge, por hash): 3.843 commits desde out/2025, 231 dias com
    commit, 328 migrations e 581 arquivos de teste criados por ele; do
    conteúdo e do perfil: 6 sistemas no ar, 3 países em produção, 2 apps nas
    lojas e 12 certificações. Recontar antes de cada atualização do site. O
    calendário do GitHub não serve: mostra só 42 contribuições, porque o
    e-mail dos commits de trabalho não está ligado à conta;
  - faixas da stack: desde 29/11 (pedido dele) cada faixa é o LogoLoop do
    React Bits (`reactbits/logo-loop.tsx`, com uma prop `controle` a mais
    para a busca comandar o giro; `faixa-stack.tsx`). Ganharam arrastar com
    o mouse ou o dedo, frear suave no hover e acelerar com a rolagem; a
    inclinação com a rolagem segue no GSAP (`secoes.ts`). O hover pausa a
    faixa e acende a tecnologia. Desde 27/11 (pedido dele): 30
    tecnologias, só as que ele domina: as que os dois currículos dele listam,
    mais Bun, Cloudflare, GitHub Actions, Stripe, Firebase, GSAP, Playwright
    e Vitest, que ele confirmou. Fora: Redis, Zod, Jest, Prisma, Drizzle e
    Dart (uma primeira versão, tirada das dependências dos repositórios,
    trazia o que outras pessoas instalaram). Em cima linguagens, servidor,
    dados e entrega; embaixo interface, mobile e testes. Cada uma com o ícone
    ao lado (Simple Icons; AWS e Playwright do Devicon, em
    `marcas-devicon.json`). Busca (pedido dele, 27/11, "muito clean"): uma
    linha de terminal, `❯ grep` e um campo só com sublinhado, embaixo do
    título, com a contagem em mono logo abaixo. Ao digitar, as próprias
    faixas aceleram, desaceleram e param (GSAP no currentTime da animação de
    CSS, com a faixa marcada `data-parada`). No auge do giro, as achadas se
    juntam no começo de cada bloco da faixa (CSS `order`, igual em todas as
    cópias) e a faixa para com o grupo no centro, embaixo da busca (pedido
    dele, 27/11: "nada fora da tela"). Se o grupo não cabe (celular), ele
    encosta na margem esquerda; no celular, durante a busca, os itens ficam
    menores e mais juntos (`data-junta`), e cabem uns dois por faixa. As achadas acendem na cor da marca
    (`data-achada`), as outras ficam cinza. O giro espera a pessoa parar de
    digitar (250 ms) e dura cerca de 1,5 s, para girar uma vez só (pedido
    dele); as cores acendem na hora. Paradas enquanto houver busca; vazio ou
    Esc, as cores somem e as faixas seguem girando de onde pararam, na ordem
    em que estão, sem voltar à original (pedido dele). Aceita apelidos (ts, js,
    rn, ci, postgres), em `busca-stack.tsx`. Antes disso foram testadas e
    descartadas: lista separada de resultados chegando rolando, foco de
    câmera, roleta, moeda, tambor e órbita. O campo tem a largura do texto
    (mono), então o conjunto fica centrado, e o placeholder é bem apagado.
    No hover, cada tecnologia acende na cor da marca (`[data-marca]` no
    globals.css; marcas pretas usam a cor clara do tema). O laço não tem
    emenda: o espaço entre os itens é padding, não gap, e a animação anda
    exatamente uma cópia;
  - trajetória: uma luz vinho corre na ponta da linha e acende cada marco.
    Desde 27/11 (pedido dele) é vertical em todos os tamanhos: a linha desce
    com a rolagem e os marcos alternam esquerda e direita (no celular, todos à
    direita da linha). Os marcos saem de `packages/content/src/data/milestones.ts`,
    em ordem de data. Eram 12 e ele achou grande demais (27/11): ficaram 6,
    um por fase (atleta, ADS, freela, MBA, DB Store, DBC) mais "Hoje", e no
    computador os marcos se encaixam numa grade de duas colunas, cada um
    começando na metade do anterior, sem sobrepor (com mais respiro entre
    eles, pedido dele). A DBC entra como freela ("Freela pela DBC
    Software"), porque não há vínculo contratual (pedido dele, 27/11); a
    `experience.ts` foi junto (employment "freelance"). A linha e a ponta de
    luz vão do ponto do primeiro marco (atleta, 2019) ao do último, medidos
    no navegador; os marcos só acendem, sem deslizar, para a bolinha ficar
    sempre em cima da linha. A ordem veio do git, que desempata os dois currículos:
    o e-mail pessoal (freela) vai de out/2025 a jun/2026 (CS2 Cortex,
    DB Connect, Memoreba, a ferramenta de canvas, o começo da DB Store) e o
    primeiro commit com o e-mail da DBC é de 20/07/2026 (Esplêndido). Então a
    DBC começou em jul/2026, depois dos freelas, como ele disse; a
    `experience.ts` foi corrigida junto (DBC de jul/2026, DB Connect no freela,
    Daisy e ELOS na DBC). O nome da ferramenta de canvas não aparece (o dono
    não autorizou). Falta ele confirmar se a DB Store foi freela ou DBC;
  - certificados: a troca de filtro anima a grade (GSAP Flip). Desde 27/11
    (pedido dele) cada card mostra a foto do certificado, a primeira página do
    PDF em `public/certificados/capas` (como gerar está em
    `certifications.ts`). Os PDFs da Rocketseat mostram o RA dele; já eram
    públicos antes das capas. Também a pedido dele (27/11): paginação de
    duas linhas (8 cartões no computador, 4 no celular), com anterior,
    números e próxima; trocar o filtro volta à página 1. Em 10/12 ele pediu
    filtros, paginação e setas "bem minimalistas": o filtro virou texto
    solto, sem pílula (apagado; o escolhido claro, com traço vinho embaixo
    do nome, e a contagem pequena e apagada ao lado), e a paginação perdeu
    os fundos: setas finas (chevron), números em mono com dois dígitos, a
    página atual clara com o mesmo traço vinho. A paginação é a mesma da
    página de casos, que mudou junto. Ordem: o inglês,
    a São Judas e a Rocketseat por último (ordenado na seção por categoria, sem
    mexer no conteúdo, que o jogo também usa). O cartão é só a foto, sem borda
    (pedido dele, 27/11): embaçada e escurecida, com o emissor, o ano e o nome
    por cima; no hover ou no foco do teclado a foto desembaça e o texto some.
    No celular o cartão fica em pé (3:4). A foto fica 2 px para dentro do
    cartão: a borda suavizada do véu deixava a foto aparecer como um fio claro
    nos cantos. O clique abre uma janela (`certificado-cartao.tsx`, Dialog do
    shadcn): a foto inteira, na proporção do certificado e sem faixas, abre o
    PDF no clique. De 1280 px para cima a foto fica ao lado e dita a altura
    da janela, com o texto compacto para nenhum certificado rolar (medido nos
    12, de 1280x577 a 1920) e repartido em três blocos que preenchem a
    altura (topo, "O que aprendi" e o botão no rodapé, alinhado ao fim da
    foto); abaixo disso, foto e texto se empilham. Do outro
    lado
    e, do outro, emissor, data e carga horária, um resumo, "O que aprendi" e o
    botão para o PDF. Os textos (`about` e `topics` em
    `certifications.ts`, nos três idiomas) foram escritos pelo agente em
    27/11: a Rocketseat lista os conteúdos no certificado; para a São Judas,
    as ementas não são públicas, então os textos saem do que o certificado diz
    (unidade, 160 h, parceria Oracle Academy ou AWS, qualificação), do
    currículo dele e do conteúdo típico de cada unidade. Precisam da revisão
    dele;
  - contato: título letra por letra, botões magnéticos e luz clara que segue o
    mouse no bloco vinho. Refeito em 27/11 (pedidos dele: "fraquinho", vinho
    "maciço", botões seguindo o mouse "ruim" e, por fim, sem cartão): agora a
    seção é solta, sem bloco e minimalista, do tamanho de uma tela (pedidos
    dele; ele escolheu a forma "lista" entre cinco mocks). À esquerda,
    "Vamos conversar." enorme (`texto-chamada`): "Vamos" cheio e
    "conversar." vazado (`titulo-luz.tsx`). Depois de três levas de mocks
    (luz que varria e seguia o mouse, e versões sempre animadas, que ele
    achou parecidas e piscando demais), ele escolheu em 28/11 o rastro:
    parado e limpo, com luz só no hover, letra a letra. No "Vamos", a letra
    sob o mouse acende em branco (`rastro-claro`); no "conversar.", que tem
    uma luz vinho fixa e discreta por dentro e contorno vinho (o branco
    ele não gostou), ela se enche dessa luz
    (`rastro-vinho`). As duas apagam devagar. O contorno fica numa camada atrás e o miolo na
    frente, com a cor do fundo da página: a fonte é variável e o contorno
    sozinho desenhava as emendas das peças por dentro do n, do r e do a. Nada se mexe sozinho nem
    pisca. Embaixo, um texto curto e aberto ("Uma ideia, um projeto ou só
    uma dúvida. Respondo rápido."), a disponibilidade como no hero, com a
    bolinha verde, e o botão "Baixar currículo". No cabeçalho, o hover (ou o
    foco) no "Falar comigo" faz um botão "CV" deslizar para fora ao lado e
    baixar o currículo (pedido dele, 27/11; no celular não aparece). À direita, WhatsApp, e-mail, LinkedIn e GitHub em letras
    grandes, com o ícone solto do tamanho do texto; no hover, a cor do canal
    e o contato ao lado. Canais em `canais.tsx`, divididos com o rodapé. O
    WhatsApp (com o telefone) entrou porque ele pediu, revendo a regra de não
    pôr o telefone no site.
  - marca e "Falar comigo" do cabeçalho (28/11, pedido dele): saltam direto
    para o topo e para o contato, sem rolar suave, porque a rolagem
    atravessava as seções presas pelo GSAP e engasgava. As entradas que
    ficam para trás num salto aparecem na hora; só o que está na tela anima.
    Em 30/12 ele pediu a tela rolando de novo, "só que sem travar nas
    partes que travaria numa rolagem normal": agora os dois rolam com
    aceleração e freio (`inicio/rolar-ate.ts`, 0,7 a 1,6 s), e cada trecho
    preso (sobre e casos) passa num relance, com 6% da trava, porque a
    seção presa fica no mesmo lugar da tela e o movimento segue contínuo.
    Roda, toque ou tecla do visitante cancelam a viagem; com menos
    movimento pedido, continua o salto direto. Logo depois ele pediu mais
    rápida: agora de 0,45 a 1 s.
  - página de casos (29/11, pedido dele: cartões mais premium, com o máximo
    de foto ou vídeo): entre nove mocks ele escolheu o "revelar"
    (`casos/cartao-revelar.tsx`, montado pelo `cartao-caso.tsx`, que também
    vale na página de cada projeto): uma foto parada no cartão inteiro e o
    título num painel de vidro; no hover, o vídeo do caso (`video` no
    conteúdo) roda por cima da foto e o painel cresce com o resumo e o "Ler o
    caso"; ao sair, o vídeo para e volta ao início. O caso do Esplêndido tem
    um vídeo provisório (as capturas do projeto em movimento, feito com
    ffmpeg). Os casos da DB Store ainda não têm foto: usam a de outro projeto
    até ter a própria, antes de publicar. Todos os seis casos aparecem.
  - Arka (29/11): saiu do site. O repositório é privado de terceiro e as notas
    dele mandam não publicar o nome sem autorização do dono.
    Em 09/12 o nome foi liberado: o Arka
    aparece no currículo em PDF. Decisão dele no mesmo dia: por enquanto fica
    só no currículo, fora do site.
  - projetos (29/11, pedido dele): saíram do site o XADRAMA, a API de
    E-commerce e o Gerenciador de Tarefas (os próprios e acadêmicos); a página
    de projetos esconde o grupo que fica vazio. Vídeos dos projetos: um "de
    cinema" por projeto, gravado do próprio sistema rodando com dados de
    demonstração (nada de dado real, de valor em euro que pareça faturamento
    nem de e-mail e telefone de pessoa). O de referência é o do Esplêndido
    (56 s): abertura com o comando digitado, o site, os dois apps em molduras
    de celular, o backoffice de perto, os números e o fecho, com grão de filme
    e corte pelo preto. Feito quadro a quadro numa página HTML com as fontes e
    cores do site e montado com ffmpeg; o roteiro e os arquivos ficam em
    `D:/workspace/Claude outputs/portfolio-estetica/videos-projetos`. Aprovado
    o de referência, os outros seguem o mesmo método. Pedido dele (29/11): cada vídeo com a
    cara do próprio projeto (cores, fontes, fotos e clima da marca dele), não
    a do portfólio; só a assinatura `❯ rodrigo-vieira` no fim liga ao site. O
    do Esplêndido foi refeito assim: claro e calmo, Poppins e Inter, o
    degradê céu do app, o azul-marinho com o dourado das medalhas, brilhos do
    logo e cortes que clareiam até o branco.
    Em 30/11 ficaram prontos os sete, com trilha e efeitos sintetizados para
    cada um (sem música de terceiros): Esplêndido, CS2 Cortex (HUD escuro e
    chiptune 8-bit), Daisy (azul sobre quase preto, diálogo de obra), DB
    Store (preto e vermelho, roleta e Pix gravados da landing), DB Connect
    (dourado, telas recriadas com dados fictícios), Memoreba (creme e roxo,
    abertura com o logo e o miolo no admin e no coach, que são o trabalho
    dele; telas recriadas porque o Supabase local não instalou no Windows) e
    ELOS (solda dourada, site e Workspace). Cada um tem versão `-web.mp4` em 1280. Antes de publicar: a ELOS depende de autorização do David e o DB
    Connect, do OK do cliente para mostrar nome e logo.
  - decisões de 29/11: o canto do rodapé é o botão de baixar o currículo,
    alinhado na coluna dos contatos (o "Jogar o portfólio" estava fora da
    grade); a bolinha de disponível é verde em todo o site, inclusive no
    topo; o script `bun run limpar` ele achou que não precisa. Trajetória: a
    DB Store foi freela e foi o que o levou à DBC, que seguiu com ele nos
    outros produtos; a DBC é prestação de serviço sem vínculo
    formal (no conteúdo, a DB Store tem `engagement: "freelance"`).
  - troca de idioma do cabeçalho (28-29/11, pedido dele: um componente só
    no lugar dos três links soltos): entre oito opções ele escolheu o
    expansível (`IdiomasExpande` em `idiomas.tsx`): só o idioma atual à
    vista, com um globo; com o mouse ou o foco do teclado, os outros deslizam
    para o lado, como o "CV" do "Falar comigo". Desde 30/12 abrem à
    esquerda: o atual não sai do lugar e o globo fica sempre na ponta
    esquerda (pedido dele). O menu do celular continua
    com os três links (`Idiomas`), porque lá não há hover.
    Ainda em 30/12 ele pediu uma animação "melhor e mais bonita, no estilo
    do site", em mocks: `?idioma=1` a `5` em qualquer página abre um painel
    embaixo (`inicio/idiomas-mocks.tsx`). 1 cascata (chegam da direita
    saindo do desfoque, em mola, e o globo gira), 2 vidro (a pílula de
    vidro do Jogar abre e uma bolinha vinho segue o mouse), 3 decodifica
    (as letras trocam até assentar, como no Jogar, com cursor vinho), 4
    laser (o traço vinho sob o atual corre até o globo e os outros sobem
    dele) e 5 terminal (os outros se digitam da direita, separados por
    barras vinho, com cursor de bloco). Todos mantêm o combinado de cima.
    Ele escolheu o 5, terminal (30/12): é o `IdiomasExpande` de agora, só
    em CSS (abre no hover e no foco do teclado); os outros e o painel
    saíram.
  - rodapé (27/11 e 28/11, pedidos dele: "com a cara do site", depois enxuto
    e por fim discreto): compacto, com o mesmo fundo do cabeçalho
    (`bg-background/60` com desfoque), sem borda e sem a névoa vinho, que
    "chamava atenção demais"; marca de terminal, cargo, cidade e
    disponibilidade; "Navegar" com os links que só mudam a cor da letra para
    o vinho no hover, como o "Jogar o portfólio"; os canais com ícone; e uma
    linha com o ano e um canto com opções para ele escolher
    (`rodape-mocks.tsx`, `?rodape=` jogo, copiar, comando ou cv). Saíram o
    "feito com", o nome gigante em contorno, os idiomas, um "Voltar ao topo",
    a hora em São Paulo, o vidro claro e a névoa.
  - projetos (27/11, pedido dele): seis na vitrine para fechar a grade, com o
    CS2 Cortex em destaque (o grande); ordem em `projetos.tsx`. O fundo de
    cada cartão são fotos do projeto passando em fade (`gallery` no
    conteúdo, `fotos-projeto.tsx`), com véu escuro para o texto. Têm fotos:
    Esplêndido (capturas da pasta de apresentação, com dados de
    demonstração; o e-mail da conta de demonstração foi recortado) e Daisy
    (site público). Sem fotos ainda: CS2 Cortex, DB Store, DB Connect e
    Memoreba (ficam com pontos; o DB Store, com o vinho).
    - sobre como cena (26/11, referência: post da echo__builds no Instagram):
      no computador a seção fica presa enquanto rola. Antes de rolar, só
      "Sobre" (creme, cheio) em cima de "Mim" (contorno vinho), gigantes; ao
      rolar, uma linha de laser cruza entre eles, "Sobre" vai para a esquerda e
      "Mim" para a direita, e o painel abre a partir da linha até a tela inteira.
      Fundo do painel (26/11): o minimalista, uma grade de pontos discreta que
      some nas bordas (`fundo-pontos`). Ele comparou o feixe vinho em diagonal,
      a grade e três do React Bits (Dot Grid, Faulty Terminal, Threads) por
      ?fundo= e escolheu a grade; os outros saíram. O cartão no canto, da primeira
      versão, saiu a pedido dele ("quadrado esquisito"). Aí o comando é digitado,
      o texto acende palavra por palavra e três itens entram com os rótulos se
      decodificando ("01 / 03 · Formação", "Produção", "IA"). No celular, em
      máquina fraca ou sem movimento, é uma seção comum com os mesmos textos
      (`sobre.tsx`, `sobre-cena.ts`). Os textos dos itens são novos
      (`inicio.sobre.itens`) e precisam da aprovação do Rodrigo.
      Texto do item Produção (26/11, escrito pelo agente a pedido dele): "O que
      não pode falhar fica comigo: Pix que confirma uma vez só, acesso
      decidido dentro do banco e telas que abrem rápido no celular."
    - ilustração do sobre (26/11): 8 imagens no Higgsfield (6 créditos
      aprovados), dois estilos, em `D:/workspace/Claude outputs/portfolio-estetica/sobre/`
      (`folha.png` e `mockups.png` atrás de "Sobre / Mim"): linhas finas em
      fluxo (fluxo-1 a 4) e gravura noturna (gravura-1 a 4). Ele não gostou das gravuras; viu o fluxo e preferiu o sobre sem ilustração.
    - casos no "Squeeze Carousel" (26/11, pedido dele; da yura no 21st.dev,
      cujo código exige login, refeito pelo vídeo de prévia em
      `squeeze-casos.tsx`): um painel largo aberto e os outros espremidos em
      faixas que afinam ao se afastar (pesos em `[data-squeeze]` no
      globals.css; no celular o aberto ocupa quase tudo). Clicar numa faixa
      abre o caso, e o aberto (ou o botão "Ler o caso", embaixo, com o resumo)
      leva à história. "Ver todos os casos" fica à direita do título, e embaixo do
      carrossel "Ler o caso" fica à esquerda (onde ficava o resumo) e as setas
      na ponta direita (27/11, pedido dele; antes as setas ficavam em cima). O resumo do caso fica dentro do painel aberto, embaixo do
      título (27/11, pedido dele; antes ficava fora, embaixo do carrossel). As setas do teclado também passam de caso.
      Passa sozinho a cada 3,5 s (27/11, pedido dele; eram 5 s e ele achou
      demorado), mas só depois que o carrossel entra na tela. Pausa com o
      mouse ou o foco em cima; quando a pessoa escolhe um caso (clique, seta ou
      tecla), para de vez, para ela ler com calma. Não passa para quem pede
      menos movimento. Sem imagens ainda: o painel aberto mostra o
      título grande, e os painéis alternam grafite e vinho. A faixa vai de
      ponta a ponta com o respiro das bordas (`recuo-conteudo`). No
      computador, a rolagem dá uma travadinha na seção (`travarCasos`).
      Antes dele foram testados o Flex Carousel do React Bits e um carrossel
      de cartões no estilo Apple Card (Carousel do shadcn); saíram.
      Junto, uma correção: o arco fixo dos casos era criado depois dos gatilhos
      das seções de baixo e fazia todos dispararem cedo (`ScrollTrigger.sort()`).
- **Laser no sobre, testado e descartado** (26/11): foram testados um segundo
  LaserFlow caindo na linha entre "Sobre" e "Mim", o mesmo laser como
  cachoeira (Twin Falls) no bloco das palavras, e o feixe do hero continuando
  até o sobre. O Rodrigo cancelou tudo: o hero voltou a parar na base da foto
  e o painel do sobre ficou como estava (grafite com o feixe vinho).
- **Máquina sem placa de vídeo** (25/11): o laser e a névoa do mouse só montam
  onde o WebGL roda numa placa de vídeo (`components/inicio/capacidade.ts`:
  `failIfMajorPerformanceCaveat` e o nome do renderizador, que pega SwiftShader
  e llvmpipe). Sem placa, o WebGL é desenhado no processador e a abertura
  travava: o primeiro CI na `main` pegou isso. Também o GSAP passou a seguir o
  relógio (`lagSmoothing(0)`): em quadro lento a animação pula, mas termina na
  hora. O navegador do Playwright sem janela usa SwiftShader, então os testes
  rodam sem o laser; numa janela com a RTX 3060 ele monta normal.
- **Sem recarregar** (25/11, pedido do Rodrigo): navegar pelo site nunca
  recarrega a página, e a abertura do início (laser, revelação, convite para
  rolar) roda uma vez por carregamento. Voltando ao início, tudo já está no
  lugar e o feixe nasce pousado (marcas `impacto`/`revelado` no `<html>`, que
  valem até recarregar). Os links de contato usam o Link do app. A troca de
  idioma é o único link que recarrega de propósito, e aí a abertura volta.
- **ScrollArea** (25/11, pedido do Rodrigo): o site rola dentro do ScrollArea do
  shadcn (`components/inicio/rolagem.tsx`, seletor ROLAGEM), com a barra no
  visual do portfólio. O Lenis usa a área como wrapper, o GSAP como scroller
  padrão; trocando de página a área volta ao topo. A camada display: table do
  Radix virou bloco (o carrossel alargava a página). A barra fica acima do
  cabeçalho fixo (z-50), como a barra nativa.
- **Tudo do shadcn** (25/11, pedido do Rodrigo, opção A): o shadcn mora em
  `packages/ui` no estilo `radix-nova` (gerado pela CLI dentro do pacote) e o
  app importa de `@portfolio/ui/components/*`. Trocados, um tipo por vez e com
  o visual comparado foto a foto: botões (`Button` com as variantes `vinho` e
  `contorno` e os tamanhos `pilula`, `cta` e `cta-lg`), o filtro dos
  certificados (`ToggleGroup`, escolha única que não desmarca) e os cartões
  (`Card` com `asChild` e a variante `contorno`). As bordas entre seções
  são borda de contêiner, não separador, e ficaram como estão. O jogo usa o
  Dialog, Select, DropdownMenu e Badge novos com o visual antigo; os botões
  caseiros dele ficam para o jogo novo. Diferença aceita: o fundo do diálogo
  do jogo agora desfoca de leve (é do Dialog do nova).
- **Convite para rolar** (25/11): 5 s depois da abertura, se ninguém rolou, um
  convite aparece centralizado embaixo do hero (só no computador); some ao rolar
  e leva à seção seguinte. Versão minimalista pedida: uma palavra só ("ROLAR"),
  mono pequeno e apagado, e embaixo só uma luz vinho descendo por um trilho
  invisível; entra subindo e saindo do desfoque. O título da abertura entra
  com desfoque letra por letra.
- **Logo e favicon** (25/11): 8 propostas em SVG geradas no Higgsfield (6
  créditos aprovados), em `D:/workspace/Claude outputs/portfolio-estetica/logos/`
  (folha.png compara A1 a D2) e 8 propostas "de dev" desenhadas em código
  (folha-dev.png). Ele recusou todas como ícone; escolheu o prompt para o
  cabeçalho. Favicon escolhido (25/11): a "3a", janela de terminal grafite com
  três pontos (o primeiro vinho) e "❯RV" (seta vinho, letras claras em Geist
  Mono 800 convertidas em contorno). Caminho até ela: `folha-favicons.png` →
  `folha-terminal.png` → `folha-rv.png` → `folha-rv-3.png`, na mesma pasta.
  Arquivos: `app/icon.svg`, `app/favicon.ico` (16/32/48), `app/apple-icon.png`
  (180) e `app/manifest.ts` com `public/icones/` (192/512). Para refazer, o
  gerador fica na pasta de logos como `gerar-favicon.mjs`.
  O cabeçalho é fixo (acompanha a rolagem), sem borda embaixo; âncoras param
  logo abaixo dele (scroll-padding-top de 4rem).
- **Qualidade da foto** (25/11): a ampliação 4K no Higgsfield (2 créditos,
  aprovada) saiu menos nítida que o original no tamanho de tela (o ampliador
  alisou pele e cabelo) e foi descartada; o arquivo está em
  `D:/workspace/Claude outputs/portfolio-estetica/retratos/retrato-3-4k.png`.
  O site já entregava a foto inteira; o que melhorou foi um realce de
  nitidez leve no arquivo (sharp, sigma 0,9): `retrato-nitido.webp` na
  abertura e `retrato-sobre.webp` (1792 × 2400, qualidade 92) no /sobre.
- **Higgsfield** (24/11): não gerar os vídeos dos casos por enquanto; avisar e
  esperar o ok antes de qualquer gasto de crédito.
- **Seções do início e opção escolhida** (ver `docs/estetica/esboco.html`):

  | #   | Seção             | Escolha                                                                |
  | --- | ----------------- | ---------------------------------------------------------------------- |
  | 1   | Abertura          | B: retrato à direita, título grande à esquerda (ref.: exemplos 10 e 7) |
  | 2   | Sobre curto       | A: só texto grande, link para `/sobre`                                 |
  | 3   | Casos em destaque | A: carrossel 3D em arco (ref.: exemplo 3)                              |
  | 4   | Números reais     | A: grade suíça com números enormes (ref.: exemplo 4)                   |
  | 5   | Stack             | A: faixa rolando                                                       |
  | 6   | Trajetória        | B: linha horizontal que se desenha com a rolagem                       |
  | 7   | Certificados      | B: grade com filtro por categoria e miniatura do PDF (24/11)           |
  | 8   | Projetos          | A: blocos (bento)                                                      |
  | 9   | Contato           | A: bloco grande na cor de destaque                                     |

### Estrutura proposta

- Páginas: início, `/casos`, `/casos/[caso]`, `/projetos`,
  `/projetos/[projeto]`, `/sobre`, currículo em PDF por idioma, `/jogo`
  depois. Opcional: `/ideias` para posts de opinião.
- Conteúdo em `packages/content`. Tipo novo **Caso**, vindo dos posts do
  LinkedIn: título, resumo, problema, decisão, resultado, números, stack,
  vídeo, capa, link do post, data de publicação e projeto. Um projeto tem
  vários casos. Os números do início saem dos casos.
- Escalabilidade: publicação por data com rebuild diário; páginas leem por uma
  porta única (`getCasos()` e afins), para trocar arquivo por banco quando o
  admin existir; cada estilo visual vira um bloco em `packages/ui`.
- Bibliotecas para o efeito cinema: GSAP (ScrollTrigger, SplitText, Flip),
  Lenis, React Three Fiber, Theatre.js, OGL. Rolagem sem sequestro: um ou
  dois momentos fixos, o resto rola normal; versão leve no celular e para quem
  pede menos movimento.

### Paleta: Grafite + vinho (escolhida em 24/11)

**Escolha: opção 7, Grafite + vinho.** Fundo `#121013`, tom `#8c1730`,
texto `#f2e9dc`. O vinho aparece só onde importa: degradê do fundo, blocos de
destaque, cartão ativo dos casos e o bloco de contato.

Em 24/11 o Rodrigo trouxe como referência uma peça de moda ("Aureon") com
paleta **monocromática profunda**: campo vinho em degradê (mais claro no
centro, quase preto nas bordas), texto creme e nenhuma cor competindo. As
opções nessa família estão aplicadas no esboço e em `docs/estetica/paletas.html`:

| Opção                 | Fundo     | Tom       | Texto     |
| --------------------- | --------- | --------- | --------- |
| Vinho (a referência)  | `#3d0913` | `#8c1730` | `#f2e6d3` |
| Verde-garrafa         | `#0b241b` | `#1f5a43` | `#efe7d6` |
| Marinho               | `#08132b` | `#22408a` | `#ece6da` |
| Ameixa                | `#26092a` | `#64206b` | `#f3e6ee` |
| Terracota             | `#3a1209` | `#a8401f` | `#f6e9dc` |
| Petróleo              | `#05232a` | `#0f5f66` | `#eef1ea` |
| Grafite + vinho       | `#121013` | `#8c1730` | `#f2e9dc` |
| Creme + vinho (clara) | `#f2e9dc` | `#8c1730` | `#2a0810` |

Na família monocromática, o "tom" faz o degradê do fundo e os blocos de
destaque; os botões usam o texto claro como preenchimento. As paletas da
rodada anterior (preto + vermelho, grafite + limão, roxo + violeta,
azul-noite + ciano, papel + laranja) ficaram para trás.

### Material de referência

- `docs/estetica/`: cópias leves das 8 propostas, 12 referências do Instagram,
  10 exemplos e o esboço. Índice em `docs/estetica/LEIA-ME.md`.
- Originais em 2K e quadros soltos: `D:/workspace/Claude outputs/portfolio-estetica/`.

### Pendências do redesenho

- Aprovar os textos de `docs/textos.md` (escritos em 24/11 a partir do
  currículo; o título da abertura já foi escolhido).
- Prints e vídeos dos projetos para o bento e as páginas de projeto (depois).

## Posts do LinkedIn e vídeos (depois do site)

- Versão de trabalho: `docs/linkedin-posts.md`, fora do git (cita clientes),
  com o calendário, os ajustes sugeridos e o texto dos 20 posts. Veio do PDF
  de 26/11; a versão viva está no OneDrive dele. Cópias antigas em
  `D:/workspace/Claude outputs/` (`20-posts-linkedin-com-videos.docx` e
  `prompts-higgsfield-20-posts.docx`).
- **Decisões de 26/11:** nada publicado ainda; três posts por semana (segunda,
  quarta e sexta) de 30/11/2026 a 27/01/2027, com pausa de 21/12 a 01/01; o
  post 20 (busca de vaga) vira a abertura, em 02/12; o post 5 (o jogo deste
  repositório) fecha a série e espera o deploy; autorizações dos clientes
  pedidas; o post 6 vai para 22/01 porque a conta Apple Developer vence em
  02/12 sem renovação confirmada.
- Só o post 1 está como ele quer; os demais precisam de revisão.
- Antes do primeiro vídeo: ficha do personagem a partir de 3 a 5 fotos dele.
- Modelo sugerido: Kling 3.0 (cerca de 64 créditos o post 1; cerca de 1.400 os
  20). Seedance 2.5 em 1080p só em cena especial.
- Ficha do personagem: rota "foto como rosto" do `/character-sheet`, estilo
  Realism, `gpt_image_2_6` 16:9 em 2K, cerca de 2 a 3 créditos por tentativa
  (cotado em 26/11). Saldo em 26/11: 2.918,5 créditos.
- Para editar o Word online: login Microsoft no perfil do Orca ou o app do
  OneDrive sincronizando a pasta (a decidir).
- **Decisões de 29/11 sobre os vídeos:** os roteiros de vídeo do PDF saem; o
  vídeo vira o conteúdo principal (explicativo, narrado, 60 a 90 s, legenda
  embutida) e o texto do post encolhe. Ele só aprova o roteiro; voz, legenda,
  cenas e montagem ficam com o agente, que entrega o MP4. Estilo escolhido
  post a post: A (animação em código), B (cinema de IA) ou C (gancho de cinema
  e explicação animada). Narração na voz dele, clonada no Higgsfield a partir
  de uma gravação única (pendente); personagem com a cara dele. Referência de
  formato: Reels do lz7code, só como inspiração.
- **Aprovado em 29/11:** a série revisada começa em 30/11/2026 e termina em
  24/02/2027; narração sempre em primeira pessoa. Voz clonada no Higgsfield
  ("Rodrigo (narrador)"). Molde dos vídeos e o vídeo do post 1 em
  `D:/workspace/Claude outputs/linkedin-videos/` (fluxo e calendário em
  `docs/linkedin-posts.md`). **Decisões de 01/12:** post 1 publicado em 30/11 (vídeo do terminal). Troca:
  C1 (CS2 Cortex) sai em 02/12 e o post 20 (vaga) em 04/12. Os posts não citam
  o CS profissional: o foco é a experiência como dev, para atrair vagas.
  **02/12:** C1 publicado com o vídeo de apresentação (telas reais) e uma
  miniatura feita em código sobre um quadro real do 3D. Miniaturas geradas por
  IA foram recusadas ("cara de IA"): capas e vídeos dos posts saem de telas
  reais montadas em código. Imagem do jogo (o viewer 3D) liberada nos vídeos.
  **03/12:** vídeo do post 20 sem gravação dele: cartões no visual do
  portfólio e trechos dos vídeos de apresentação (DB Store, Esplêndido, Daisy,
  CS2 Cortex), em `linkedin-videos/post-03-busca-de-vaga/`.
  **08/12:** o post 20 atrasou; calendário refeito com a mesma ordem: post 20
  na qua 09/12, depois 3, C4, 2 e N1 até 18/12, pausa de 21/12 a 01/01 e de
  08/02 a 12/02, fim em 01/03/2027 (tabela em `docs/linkedin-posts.md`). As
  datas dos casos e da ideia no site andaram junto. Cada post técnico termina
  com o link do caso no site; o post 20 leva `rodrigovsousa.dev` no texto e no
  cartão final do vídeo. Textos e roteiros de 3, C4, 2 e N1 prontos; os vídeos
  esperam a aprovação da narração (cerca de 4 créditos cada). A conversa
  compartilhada do claude.ai que ele mandou não abre sem login no perfil do
  Orca.
  **16/12:** a assinatura do Higgsfield vence em 17/12 (sobram ~1.990
  créditos), mas ele quer primeiro revisar o texto de todos os posts. Página de
  revisão local com os 29 posts (data proposta, texto, notas e mídia):
  `linkedin-videos/revisao/index.html`, gerada por `revisao/gerar.py` a partir
  de `texto-linkedin.txt` e `notas.md` de cada pasta; abre pelo servidor local
  `python -m http.server 8765` na pasta `Claude outputs` (por `file://` o Orca
  não carrega as imagens). Depois da revisão, decidir post a post se vai vídeo
  ou foto: a imagem tem que explicar sozinha o que ele fez, sem ler o texto.
  DBC pode ser citada, sempre como freela sem contrato e com ele aberto a
  propostas (entrou no post 20). Synapse não é nome certo: fora dos posts. A
  conversa compartilhada do claude.ai não é mais necessária. Datas propostas
  (não confirmadas): 20 em 18/12, 3 em 21/12, C4 em 23/12, 2 em 28/12, N1 em
  30/12; de 04/01 em diante, igual.
  **17/12:** a página passou a numerar pela ordem de publicação, "Post 1" a
  "Post 29", com os publicados incluídos; cada cartão mostra o código antigo
  ("antes era o C4") e as notas trocam as referências ("post 17 (antigo 4)").
  Com ele, falar pelo número novo. Equivalência: 1=1, 2=C1, 3=20, 4=3, 5=C4,
  6=2, 7=N1, 8=C2, 9=8, 10=7, 11=C3, 12=N2, 13=16, 14=C5, 15=11, 16=N3, 17=4,
  18=C8, 19=10, 20=C6, 21=17, 22=N5, 23=9, 24=14, 25=18, 26=N4, 27=6, 28=19,
  29=5. As pastas em `linkedin-videos/` também foram renomeadas pela ordem
  nova, `post-NN-titulo` (ex.: `post-03-busca-de-vaga`), com um `LEIA-ME.txt`
  na raiz; os caminhos nos docs foram ajustados. Os títulos de seção em
  `docs/linkedin-posts.md` seguem com o código antigo. O
  post 20 antigo perdeu "semana passada" e "Na sexta" (viraram "num post
  anterior" e "No próximo post"), para não quebrar se a data mudar.
  **17/12, conversa do perfil:** li a conversa "Perfil profissional e busca
  de emprego" do claude.ai (pelo Chrome); os fatos estão no `perfil.md`. O
  que mudou nos textos: Post 3 aceita remoto, híbrido ou presencial, ganhou a
  formação (ADS, MBA USP, FIAP em 2027, inglês C1), a Daisy como legado
  assumido e "o que procuro" com aprender com gente mais experiente; o vídeo e
  a miniatura dele foram refeitos (sem C# no CS2 Cortex). Post 23 nomeia o
  Arka (liberado por ele). Posts 25 e 26 não sugerem mais que a falha foi
  dele (regra dele: falha herdada aparece como herdada). ELOS autorizada.
  **17/12, vídeos dos posts 3, 4 e 5:** jeito novo, pedido por ele. O vídeo
  é um resumo do texto (cerca de 30 s) para quem não lê: sério e explicativo,
  com algumas palavras técnicas, estilo diferente em cada post, o rosto dele
  em foto tratada (nunca IA imitando ele falando ou gesticulando) e trilha
  própria em cada vídeo, sem repetir. Os três saíram em 4:5 (1080x1350), com
  a narração na voz clonada dele ("Rodrigo (narrador)") e trilhas novas do
  Higgsfield (cerca de 22 créditos, mais 1 do recorte da foto). Post 3:
  revista (capa com o retrato, páginas e virada de página). Post 4: planta
  técnica (folhas azuis, trava do PostgreSQL num diagrama de sequência, retrato
  em curvas de nível no carimbo). Post 5: replay de transmissão (quadros reais
  do viewer 3D, cronômetro, o trabalho indo para os bastidores, aviso da
  Valve). Molde novo em `linkedin-videos/molde/`: `base45.js`, `render45.mjs`
  (HTML com `draw(t)` vira `sem-som.mp4` e `mix.json`) e `mix45.py` (pausas na
  narração, trilha abaixando sob a voz, efeitos, -14 LUFS). O recorte da foto
  fica em `molde/fotos/rodrigo-recorte.png`. O vídeo antigo do Post 3 foi para
  `post-03-busca-de-vaga/rascunho-antigo/`. Esperando as instruções dele.
  **18/12, créditos do Higgsfield gastos antes do fim do plano:** ele pediu
  para gerar tudo o que fosse útil. A maioria dos vídeos continua feita em
  código; o Higgsfield fica para poucas peças de vitrine e para insumos.
  Gerado: narrações na voz dele dos Posts 8, 12, 14, 17, 18, 22, 23 e 27
  (`roteiro.txt`, `narracao.mp3`, `palavras.json` e `dados.js` em cada pasta),
  versões em inglês das narrações dos Posts 3, 4 e 5 (`roteiro-en.txt`,
  `narracao-en.mp3`), trilhas próprias dos Posts 8, 12, 14, 17, 18, 22, 23, 27
  e 29 (`trilha.mp3`), 12 efeitos sonoros próprios em `molde/sons/` (Mirelo;
  a Epidemic Sound não serve de biblioteca porque cada download vale para um
  vídeo só), o personagem ilustrado dele em `molde/personagem/` (estilo
  editorial plano, folha, 9 poses recortadas e 5 animações curtas sem fala
  em `loops/`). O vídeo de perfil no Katana (colagem pop-art com as fotos
  dele) foi recusado: ele quer clean e minimalista, com transições e ideias,
  sem fotos dele paradas ou animadas. A v2 (`perfil/v2/um-ponto.html`, fundo
  claro e um ponto azul atravessando as cenas) também foi recusada: minimalista
  genérico, "sem a minha marca". A v3 (`linkedin-videos/perfil/v3/producao.html`,
  22,5 s) usa a identidade do site: fundo quase preto, vinho, o prompt
  `❯ rodrigo-vieira`, o feixe de laser que cai e acende o nome fino gigante, e
  o texto que se decodifica. O lema "Código que aguenta produção." vira um
  teste de carga: cada pulso que desce pelo feixe mostra um resultado real dos
  casos (90,7 ms para 3,5 ms; 7,9 MB para 811 KB; 3,5 s para menos de 0,5 s;
  200 ms para 30 ms; 969.024 diferenças para 0). Fecha com o lema,
  `❯ rodrigovsousa.dev` e "aberto a vagas e a projetos". Trilha de 120 BPM
  gerada e cortada para o ataque cair no impacto do laser (3,0 s); efeitos de
  `molde/sons/` nas batidas (`molde/mix-trilha.py`).
  As fotos dele ficam em `molde/fotos/`. Posts 17 e 23 esperam as gravações
  dele em `linkedin-videos/gravacoes/`.
  **18/12, segunda rodada de créditos ("gaste antes que acabem, lembre dos
  posts 1 e 2"):** li como gastar em coisas úteis depois, nos posts e no jogo,
  sem esquecer os Posts 1 e 2. Posts: os 29 agora têm roteiro curto (formato
  de 17/12), narração na voz dele em pt, en e es e `trilha.mp3` própria; os
  Posts 1 (90 s) e 2 (45 s) ganharam trilha nova. Dúvidas de fato de cada
  roteiro em `linkedin-videos/roteiros-novos.md`. As versões em es seguem o
  texto do LinkedIn (o Post 4 diz "en el mismo minuto"); o vídeo do Post 4 em
  pt e en ainda diz "segundo" e as frases de troca estão em
  `post-04-duas-pessoas-um-numero/correcao-minuto/`. Pronúncias para ele
  ouvir: em pt bcrypt (25), verdes (26), PostgreSQL (19), subi (28) e parser
  (02 e 08); em en abort (17), Supabase (21), Pix (09) e gain (11); em es
  NestJS (03), currículum (29), bcrypt (25) e Supabase (21). Lição: o Whisper
  (faster-whisper small) inventa frase no silêncio do fim ("Subtítulos
  realizados por la comunidad de Amara.org"); antes de regerar uma narração,
  transcrever de novo com `vad_filter=True`. Jogo: kit em
  `Claude outputs/jogo-cs/`, com `LEIA-ME.md` (modelos, parâmetros, ids de
  animação e o que fazer antes de pôr na web). São 87 objetos e prédios em GLB
  (Rodin, 4k ou 8k triângulos, textura 2048², ~1–2 MB cada, mesmo estilo
  low-poly com acento vinho), 2 avatares com esqueleto e 14 animações cada,
  contando andar (A camiseta, B moletom com o ❯ vinho; falta ele escolher),
  3 NPCs (guia, visitante e dev) com andar, parado, falar e acenar (o dev
  também sentado), 12 texturas contínuas, 3
  panoramas de horizonte (dia, pôr do sol, noite), 10 músicas, 25 efeitos e
  14 falas do narrador em pt, en e es, cortadas uma por arquivo. Nada disso é
  da Valve. Os personagens pesam ~9–10 MB por arquivo e precisam ser
  fundidos e comprimidos antes de entrar no site.
  **Decisão de 30/11 (vale para a série):** ele grava os vídeos falando, com o
  áudio; o agente faz as ilustrações (tela dividida: ele em cima, quadro creme
  com diagramas embaixo, `molde/split.js`) e a edição. Sem fala gerada por IA,
  sem custo de créditos. **Formato escolhido (30/11): terminal ao vivo (❯RV).** Uma janela que alterna
  terminal, conversa e revisão de código, com a cabeça real dele (9
  expressões geradas das fotos, em `molde/cabeca/`) numa facecam "AO VIVO".
  Humor leve e a favor dele (é autopromoção): nada de piada que o diminua.
  Não copiar o lz7code. Placar de partida fica para os posts do CS2 Cortex.
  Descartados: cinema, boneco real gesticulando, papel e carvão. Vídeo do
  post 1: `post-01-o-que-o-lucas-me-ensinou/video-terminal.mp4`; molde em `molde/live.js`.
- **Calendário de 24/12 (vale este):** só os Posts 1 e 2 saíram. O Post 3
  (busca de vaga) sai em 04/01/2027 e a série segue na mesma ordem, segunda,
  quarta e sexta, com pausa de 08 a 12/02 e fim em 12/03/2027. As datas dos
  casos e da ideia no site acompanham (`publishedAt`).
- **Revisão dos textos antes dos vídeos (24/12):** ele quer revisar e melhorar
  os textos de 5 em 5, e só depois voltar aos vídeos. Primeiro só o texto do
  LinkedIn, a partir do Post 3 (os Posts 1 e 2 já saíram e não mudam); os
  roteiros vêm depois, em pt e es (o inglês fica fora da página). Página local em `linkedin-videos/revisao-textos/`
  (`python -I servidor.py`, porta 8766): ele edita no próprio texto, marca
  "Aprovado" e deixa pedidos ao Claude. Tudo vai para `revisao.json`; o agente
  responde os pedidos ali e só copia para os arquivos dos posts o que foi
  aprovado. Roteiro alterado pede narração nova (e, nos Posts 1 a 5, vídeo
  remontado). O passo a passo está no `LEIA-ME.txt` da pasta. Pedidos dele no
  lote 1 (25/12), que valem para a série: dar peso às boas práticas que ele
  seguiu (estrutura, GitHub, arquitetura, design system, testes, fases com
  volta), conferidas no repositório real; decisão de negócio do cliente
  aparece como do cliente; restrição do cliente (como "sem API externa") entra
  no texto; tudo em português do Brasil (nomes oficiais de Portugal, como NIF e
  IVA, ficam, explicados na primeira vez); nada que sirva de roteiro para
  fraude ou ataque, mesmo quando o cliente autorizou o post.
- **Revisão da série (proposta de 29/11):** 29 posts, de início pensados de
  07/12/2026 a 03/03/2027. Saem os posts 12 e 15; o 13 funde com a unificação
  da Daisy e o 9 com outra história do Arka; entram 7 posts do CS2 Cortex (que
  ele considera o melhor projeto, feito junto com o Lucas) e 5 de outros
  projetos. Detalhes e evidências em `docs/linkedin-posts.md`.

## Perfil do GitHub (README em pixel art)

Feito numa conversa do claude.ai ("Perfil profissional e busca de emprego"),
com as mensagens dele relidas em 24/12. **No ar desde 17/12** em `Rodrigovieir4/rodrigovieir4`
(commit `607d0be`; cópia local em `D:/workspace/rodrigovieir4`, sem nada
pendente). A última mensagem da conversa ainda pede o `git push`: já foi feito.

- **Estrutura:** seletor PT/EN, título, banner animado, frases digitadas,
  botões (LinkedIn, e-mail, portfólio e WhatsApp), Sobre mim, Stack, Projetos,
  Como eu trabalho e fechamento. `README.md` em português, `README.en.md` em
  inglês; cada imagem larga tem versão `-m` para o celular.
- **Tom:** mais descontraído que o LinkedIn, colorido, tudo em pixel art e só
  com coisas de tecnologia. Futebol e CS ficam de fora ou escondidos.
- **Banner:** ele programando à noite num quarto, com a Ponte Estaiada na
  janela, o elefante do PostgreSQL, a baleia do Docker, o foguete do deploy e o
  logo do CS2 Cortex. O robô **T3ST** (os testes) caça e elimina os bugs.
- **Personagem:** cabelo liso (não ondulado), energético e nunca café, corpo e
  rosto iguais em todos os quadros.
- **Stack:** inventário de jogo com 48 itens. O cursor desliza e trava em cada
  um, e as mais usadas têm estrela.
- **Projetos, nesta ordem:** CS2 Cortex, Memoreba, Esplêndido, DB Store, DBC
  Software e ELOS. Só capa, nome, link e a lista de stacks num acordeão, sem
  resumo. A DBC Software entrou no lugar da Daisy, e a ELOS, do DB Connect.
- **Como eu trabalho:** cinco conquistas que se desbloqueiam (teste antes do
  deploy, banco blindado, pagamento sem susto, página rápida, deploy
  tranquilo), com texto técnico, porque as vagas pedem esses termos.
- **Material que o portfólio pode aproveitar** (possibilidade, não decisão
  dele): em `assets/` desse repositório, o avatar girando
  (`about/avatar-pt.gif`), o T3ST (`closing/robot.gif`), as capas dos projetos
  em pixel art (`projects/`) e o banner. A capa da DB Store troca o fuzil por
  um baú, para não usar nada da Valve.
- **Lição de processo:** animar cada elemento separado, sobre imagens geradas
  umas a partir das outras, deu estilos misturados e perda de qualidade. Vale
  fechar antes a ficha do personagem e partir sempre da imagem original.

## Depois do site

- Jogo mais complicado (01/01). Com o site fechado, ele pediu para começar
  o jogo: "quero que seja um jogo um pouco mais complicado do que esse que
  a gente tem agora". Hoje é um quarto isométrico de 10×10 m com oito
  objetos para visitar, doze commits, bola e gol e sete conquistas; sem
  desafio de verdade. A proposta foi para o chat; falta a direção dele.
- Jogo no tema CS: modelos próprios em low-poly. Os do `D:/workspace/cs2cortex`
  são da Valve e pesam cerca de 612 MB por visita; não servem para o site.
- Admin no `apps/api` com banco e armazenamento de mídia.
