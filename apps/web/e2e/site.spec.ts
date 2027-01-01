import { type Page, expect, test } from "@playwright/test"

/** Espera a coreografia da abertura terminar (laser, foto, nome e textos). */
async function esperarAbertura(page: Page) {
  await expect(page.locator("html[data-revelado]")).toHaveCount(1, {
    timeout: 15_000,
  })
}

/*
 * A raiz escolhe o idioma pelo Accept-Language do navegador. Cada caso fixa
 * o idioma do navegador e confere o destino, que é o que um visitante de fora
 * do Brasil vê primeiro.
 */
test.describe("navegador em português", () => {
  test.use({ locale: "pt-BR" })
  test("a raiz leva ao currículo em português", async ({ page }) => {
    await page.goto("/")
    await expect(page).toHaveURL(/\/pt$/)
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Código que aguenta produção.",
    )
  })
})

test.describe("navegador em inglês", () => {
  test.use({ locale: "en-US" })
  test("a raiz leva ao currículo em inglês", async ({ page }) => {
    await page.goto("/")
    await expect(page).toHaveURL(/\/en$/)
  })
})

/*
 * O filtro dos certificados é a única lógica de navegador do início: a
 * contagem do botão tem de bater com os cartões que ficam na tela.
 */
test("o filtro dos certificados mostra só a categoria escolhida", async ({
  page,
}) => {
  await page.goto("/pt")
  const grade = page
    .getByRole("heading", { name: "Certificados" })
    .locator("..")
  // Cursos cabe numa página só; a paginação tem teste próprio.
  const filtro = grade.getByRole("radio", { name: /Cursos\s*\d+/ })
  const total = Number((await filtro.textContent())?.match(/\d+/)?.[0])

  await filtro.click()
  await expect(filtro).toHaveAttribute("aria-checked", "true")
  // Clicar de novo não desmarca: continua só a categoria escolhida.
  await filtro.click()
  await expect(filtro).toHaveAttribute("aria-checked", "true")
  await expect(grade.getByRole("listitem")).toHaveCount(total)
})

test("a busca da stack acende o que acha nas faixas", async ({ page }) => {
  await page.goto("/pt")
  const secao = page.locator("section", {
    has: page.getByRole("heading", { name: "Stack do dia a dia" }),
  })
  const campo = secao.getByRole("textbox", { name: "procurar tecnologia" })
  // Por apelido: "ts" acha TypeScript.
  await campo.fill("ts")
  await expect(secao.locator("p[aria-live]")).toHaveText("1 na stack")
  const acesas = secao.locator('[data-achada="true"]')
  await expect(acesas.first()).toHaveText("TypeScript")
  // O LogoLoop só anima com a faixa na tela: traz as duas para a vista.
  await secao.locator('[data-mov="faixa"]').last().scrollIntoViewIfNeeded()
  // As faixas giram até a achada e param: a posição deixa de mudar.
  const trilhas = secao.locator('[data-mov="faixa"] [role="region"] > div')
  const posicao = () =>
    trilhas.evaluateAll((todas) =>
      todas.map((trilha) => (trilha as HTMLElement).style.transform),
    )
  await expect(async () => {
    const antes = await posicao()
    await page.waitForTimeout(300)
    expect(await posicao()).toEqual(antes)
  }).toPass()
  // Esc limpa a busca: as cores somem e as faixas voltam a girar.
  await campo.press("Escape")
  await expect(acesas).toHaveCount(0)
  await expect(async () => {
    const antes = await posicao()
    await page.waitForTimeout(300)
    expect(await posicao()).not.toEqual(antes)
  }).toPass()
})

test("o certificado abre a janela com o que foi aprendido", async ({
  page,
}) => {
  await page.goto("/pt")
  const cartao = page.getByRole("button", {
    name: /Abrir certificado: Modelagem de software/,
  })
  const janela = page.getByRole("dialog")
  // Na máquina lenta do CI o clique pode chegar antes da hidratação: repete
  // até a janela abrir.
  await expect(async () => {
    await cartao.click()
    await expect(
      janela.getByRole("heading", { name: "Modelagem de software" }),
    ).toBeVisible({ timeout: 1000 })
  }).toPass()
  await expect(janela.getByText("O que aprendi")).toBeVisible()
  // A foto e o botão abrem o PDF.
  const links = janela.getByRole("link", { name: /Abrir o PDF/ })
  await expect(links).toHaveCount(2)
  for (const link of await links.all()) {
    await expect(link).toHaveAttribute(
      "href",
      "/certificados/usjt-modelagem-de-software.pdf",
    )
  }
  await page.keyboard.press("Escape")
  await expect(janela).toHaveCount(0)
})

test("os certificados vêm em páginas de duas linhas", async ({ page }) => {
  await page.goto("/pt")
  const grade = page
    .getByRole("heading", { name: "Certificados" })
    .locator("..")
  // Computador: 4 colunas, 8 por página; os 12 cabem em duas páginas.
  await expect(grade.getByRole("listitem")).toHaveCount(8)
  await grade.getByRole("button", { name: "Próxima página" }).click()
  await expect(grade.getByRole("listitem")).toHaveCount(4)
  await expect(grade.getByRole("button", { name: "Página 2" })).toHaveAttribute(
    "aria-current",
    "page",
  )
})

test("os projetos abrem em acordeão, o melhor primeiro", async ({ page }) => {
  await page.goto("/pt/projetos")
  const linhas = page.locator("main ol > li > a")
  await expect(linhas.first()).toHaveAttribute("aria-expanded", "true")
  await expect(linhas.first()).toContainText("CS2 Cortex")
  // À direita do nome, quantos casos o projeto tem (a stack saiu dali).
  await expect(linhas.first()).toContainText(/\d+ casos →/)
  // Linha fechada: o primeiro clique abre, o segundo leva ao projeto.
  const segunda = linhas.nth(1)
  await segunda.click()
  await expect(segunda).toHaveAttribute("aria-expanded", "true")
  await expect(page).toHaveURL(/\/pt\/projetos$/)
  await segunda.click()
  await expect(page).toHaveURL(/\/pt\/projetos\/esplendido$/)
})

test("a página do projeto abre com o vídeo e as telas", async ({ page }) => {
  await page.goto("/pt/projetos/db-store")
  await expect(page.locator("main video[controls]")).toHaveAttribute(
    "src",
    /apresentacao-completa\.mp4$/,
  )
  // As telas são um baralho: só a carta de cima amplia; a seta passa.
  const telas = page.getByRole("region", { name: "Telas do projeto" })
  await telas.getByRole("button", { name: "Próxima imagem" }).click()
  await telas.getByRole("button", { name: "Ampliar a imagem 2" }).click()
  await expect(page.getByRole("dialog")).toContainText("DB Store · 2/7")
})

test("a página do projeto mostra a stack inteira", async ({ page }) => {
  await page.goto("/pt/projetos/esplendido")
  const stack = page.locator("dt", { hasText: /^Stack$/ }).locator("+ dd li")
  // Os nove itens do Esplêndido, sem corte.
  await expect(stack).toHaveCount(9)
  await expect(stack.last()).toHaveText("Stripe Connect")
})

test("a página de casos mostra todos e filtra por projeto", async ({
  page,
}) => {
  await page.goto("/pt/casos")
  const grade = page.locator("main ul").first()
  const filtro = (nome: RegExp) => page.getByRole("button", { name: nome })
  // O total de cada botão é o número de cartões que ele deixa na grade.
  const total = async (nome: RegExp) =>
    Number((await filtro(nome).innerText()).match(/\d+$/)?.[0])
  await expect(grade.getByRole("listitem")).toHaveCount(await total(/^Todos/))
  await filtro(/^Daisy/).click()
  await expect(filtro(/^Daisy/)).toHaveAttribute("aria-pressed", "true")
  await expect(grade.getByRole("listitem")).toHaveCount(await total(/^Daisy/))
  await expect(grade.getByRole("link").first()).toContainText("Daisy")
})

test("as páginas do site existem nos três idiomas", async ({ page }) => {
  for (const path of [
    "/pt/projetos",
    "/pt/projetos/esplendido",
    "/en/projects/db-store",
    "/es/proyectos/db-connect",
    "/pt/sobre",
    "/en/about",
    "/es/sobre-mi",
    "/pt/ideias",
    "/en/ideas/programo-com-ia-as-regras",
  ]) {
    const response = await page.goto(path)
    expect(response?.status(), path).toBe(200)
  }
})

/*
 * Os casos passam sozinhos a cada 3,5 s; com movimento reduzido não passam, e o
 * caso aberto fica o que o teste escolheu.
 */
test.describe("casos parados", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } })

  test("o cartão do caso no início abre a história completa", async ({
    page,
  }) => {
    await page.goto("/pt")
    const casos = page.locator("#casos")
    // O cartão de um caso fora do centro (o segundo) vem para o centro; o
    // do centro abre o detalhe, com o link para a história. Na máquina lenta
    // do CI o clique pode chegar antes da hidratação: repete até centrar.
    const cartao = casos.getByRole("button", {
      name: "Trocar de round em 0,1 s",
    })
    await expect(async () => {
      await cartao.click()
      await expect(
        casos.getByRole("button", { name: /Ler o caso: Trocar de round/ }),
      ).toBeVisible({ timeout: 1000 })
    }).toPass()
    await casos
      .getByRole("button", { name: /Ler o caso: Trocar de round/ })
      .click()
    const detalhe = page.getByRole("dialog")
    await expect(
      detalhe.getByRole("heading", { name: "Trocar de round em 0,1 s" }),
    ).toBeVisible()
    await detalhe.getByRole("link", { name: /Ler o caso/ }).click()
    await expect(page).toHaveURL(/\/pt\/casos\/trocar-de-round-em-0-1-s$/)
    // O título anima palavra a palavra (escondido do leitor de tela) e tem
    // uma cópia inteira só para ele: confere o nome que o leitor ouve.
    await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(
      "Trocar de round em 0,1 s",
    )
    for (const parte of ["Problema", "Decisão", "Resultado"]) {
      await expect(page.getByRole("heading", { name: parte })).toBeVisible()
    }

    await page.getByRole("link", { name: /Próximo caso/ }).click()
    await expect(page).toHaveURL(/\/pt\/casos\/o-codigo-que-le-o-recibo$/)
  })

  test("o carrossel dos casos passa com as setas do teclado e dá a volta", async ({
    page,
  }) => {
    await page.goto("/pt")
    const casos = page.locator("#casos")
    await casos.scrollIntoViewIfNeeded()
    // O número do cartão do centro ("01 / 23").
    const numero = casos.locator("[aria-current=true] [data-numero]")
    await expect(numero).toHaveText(/^01 \//)
    // As setas valem com a galeria na tela, sem foco nela; a tecla pode
    // chegar antes da hidratação: repete até andar.
    await expect(async () => {
      await page.keyboard.press("ArrowRight")
      await expect(numero).toHaveText(/^02 \//, { timeout: 1000 })
    }).toPass()
    // Antes do primeiro vem o último.
    await page.keyboard.press("ArrowLeft")
    await expect(numero).toHaveText(/^01 \//)
    await page.keyboard.press("ArrowLeft")
    const total = (await numero.textContent())?.split(" / ")[1]
    await expect(numero).toHaveText(`${total} / ${total}`)
  })

  test("a grade mostra todos os casos e abre o detalhe de qualquer um", async ({
    page,
  }) => {
    await page.goto("/pt")
    const casos = page.locator("#casos")
    await casos.scrollIntoViewIfNeeded()
    // O 12.º fica do outro lado da volta: no carrossel, escondido; na grade,
    // à vista, e clicar nele abre o detalhe. O clique pode chegar antes da
    // hidratação: repete até a grade abrir.
    const meio = casos.locator("button:has([data-moldura])").nth(11)
    await expect(meio).toBeHidden()
    await expect(async () => {
      await casos.getByRole("radio", { name: "Ver em grade" }).click()
      await expect(meio).toBeVisible({ timeout: 1000 })
    }).toPass()
    await meio.click()
    await expect(page.getByRole("dialog")).toContainText("12 / ")
  })
})

test("quem pede menos movimento vê tudo parado e visível", async ({
  browser,
}) => {
  const contexto = await browser.newContext({ reducedMotion: "reduce" })
  const page = await contexto.newPage()
  await page.goto("/pt")
  await expect(page.locator('[data-mov="numero"]').first()).toBeVisible()
  await expect(page.locator('[data-mov="subir"]').first()).not.toHaveAttribute(
    "style",
    /opacity/,
  )
  await contexto.close()
})

test("trocar de idioma mantém a página e traduz o caminho", async ({
  page,
}) => {
  await page.goto("/pt/projetos/db-store")
  const idiomas = page
    .getByRole("banner")
    .getByRole("group", { name: "Mudar idioma" })
  // Os outros idiomas só deslizam para fora com o mouse em cima.
  await idiomas.hover()
  await idiomas.getByRole("link", { exact: true, name: "en" }).click()
  await expect(page).toHaveURL(/\/en\/projects\/db-store$/)
  await expect(page.locator("link[rel=canonical]")).toHaveAttribute(
    "href",
    /\/en\/projects\/db-store$/,
  )
})

test("navegar não recarrega nem repete a abertura; trocar de idioma sim", async ({
  page,
}) => {
  await page.goto("/pt")
  await esperarAbertura(page)
  // Some se a página recarregar.
  await page.evaluate(() => {
    ;(window as Window & { mesmaPagina?: boolean }).mesmaPagina = true
  })
  const mesmaPagina = () =>
    page.evaluate(
      () => (window as Window & { mesmaPagina?: boolean }).mesmaPagina === true,
    )
  const cabecalho = page.getByRole("banner")

  const falar = cabecalho.getByRole("link", { name: "Falar comigo" })
  await cabecalho.getByRole("link", { exact: true, name: "Projetos" }).click()
  await expect(page).toHaveURL(/\/pt\/projetos$/)
  await falar.click()
  await expect(page).toHaveURL(/\/pt#contato$/)
  expect(await mesmaPagina()).toBe(true)
  // A abertura já vista fica parada: nada nasce escondido esperando o laser.
  await expect(page.locator("html[data-abertura]")).toHaveCount(0)
  await expect(page.locator('[data-mov="retrato"]')).toHaveCSS("opacity", "1")

  // Subiu e clicou de novo, com o endereço já em #contato: desce de novo.
  await page
    .locator('[data-rolagem] [data-slot="scroll-area-viewport"]')
    // Espera o evento de rolagem chegar ao Lenis antes do clique.
    .evaluate(
      (area) =>
        new Promise<void>((pronto) => {
          area.addEventListener(
            "scroll",
            () => requestAnimationFrame(() => pronto()),
            { once: true },
          )
          area.scrollTo({ top: 0 })
        }),
    )
  await falar.click()
  await expect(page.locator("#contato")).toBeInViewport()

  // A marca rola de volta até o topo, sem travar nas seções presas.
  await cabecalho.getByRole("link", { name: "Rodrigo Vieira" }).click()
  await expect
    .poll(() =>
      page
        .locator('[data-rolagem] [data-slot="scroll-area-viewport"]')
        .evaluate((area) => area.scrollTop),
    )
    .toBe(0)
  expect(await mesmaPagina()).toBe(true)

  const idiomas = cabecalho.getByRole("group", { name: "Mudar idioma" })
  await idiomas.hover()
  await idiomas.getByRole("link", { exact: true, name: "en" }).click()
  await expect(page).toHaveURL(/\/en$/)
  expect(await mesmaPagina()).toBe(false)
})

test("só o ScrollArea rola: a página não ganha uma segunda barra", async ({
  page,
}) => {
  await page.goto("/pt")
  await esperarAbertura(page)
  // Elemento absoluto que escapa da área de rolagem alonga o documento e o
  // navegador desenha a barra dele ao lado da do ScrollArea.
  const sobra = await page.evaluate(
    () => document.documentElement.scrollHeight - window.innerHeight,
  )
  expect(sobra).toBeLessThanOrEqual(0)
})

test("caminho desconhecido mostra a 404 no idioma certo", async ({ page }) => {
  const resposta = await page.goto("/en/nao-existe")
  expect(resposta?.status()).toBe(404)
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "This page does not exist.",
  )
})

test("a luz do nome segue o mouse", async ({ page }) => {
  await page.goto("/pt")
  await esperarAbertura(page)
  const nome = page.locator("[data-luz]:visible").first()
  const caixa = await nome.boundingBox()
  if (!caixa) throw new Error("nome sem caixa")
  // Mouse na ponta esquerda do nome: a luz tem de ir para perto de 0%.
  await page.mouse.move(caixa.x + 10, caixa.y + caixa.height / 2)
  await expect
    .poll(async () =>
      parseFloat(
        await nome.evaluate((el) => el.style.getPropertyValue("--luz-x")),
      ),
    )
    .toBeLessThan(10)
})

test("nada fica por cima do retrato da abertura", async ({ page }) => {
  await page.goto("/pt")
  await esperarAbertura(page)
  const retrato = page.locator('img[src*="retrato-nitido"]')
  await expect(retrato).toBeVisible()
  const caixa = await retrato.boundingBox()
  if (!caixa) throw new Error("retrato sem caixa")
  // Rosto e peito: o elemento no topo, nesses pontos, tem de ser a foto.
  // shortcut: elementFromPoint ignora camadas com pointer-events none (os
  // canvas do laser e da fumaça); essas a ordem de camadas garante.
  for (const [fx, fy] of [
    [0.5, 0.2],
    [0.5, 0.45],
    [0.4, 0.6],
  ] as const) {
    const topo = await page.evaluate(
      ({ x, y }) => document.elementFromPoint(x, y)?.getAttribute("src") ?? "",
      { x: caixa.x + caixa.width * fx, y: caixa.y + caixa.height * fy },
    )
    expect(topo, `ponto ${fx},${fy}`).toContain("retrato-nitido")
  }
})

test("a abertura é revelada pela animação, não só pela reserva", async ({
  page,
}) => {
  await page.goto("/pt")
  // A reserva em CSS só troca a visibilidade; a animação marca o <html>.
  await esperarAbertura(page)
})

test("o feixe do laser cai no centro do topo da cabeça", async ({ page }) => {
  await page.goto("/pt")
  await esperarAbertura(page)
  // Lê a transparência da foto na tela e acha o centro do cabelo, no topo.
  const { cabeca, feixe } = await page.evaluate(() => {
    const foto = document.querySelector<HTMLImageElement>(
      'img[src*="retrato-nitido"]',
    )!
    const caixa = foto.getBoundingClientRect()
    const tela = document.createElement("canvas")
    tela.width = foto.naturalWidth
    tela.height = foto.naturalHeight
    const ctx = tela.getContext("2d")!
    ctx.drawImage(foto, 0, 0)
    const { data, width } = ctx.getImageData(0, 0, tela.width, tela.height)
    const opaco = (x: number, y: number) => data[(y * width + x) * 4 + 3]! > 128
    let topo = 0
    while (![...Array(width).keys()].some((x) => opaco(x, topo))) topo++
    const linha = topo + 20
    const xs = [...Array(width).keys()].filter((x) => opaco(x, linha))
    const centro = (xs[0]! + xs.at(-1)!) / 2
    const secao = foto.closest("section")!.getBoundingClientRect()
    return {
      cabeca: caixa.left + centro * (caixa.width / width),
      feixe: secao.left + secao.width / 2,
    }
  })
  expect(Math.abs(cabeca - feixe)).toBeLessThan(6)
})
