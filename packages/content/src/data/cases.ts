/**
 * Casos: histórias reais de engenharia, uma por post da série do LinkedIn.
 *
 * Cada caso pertence a um projeto (`project` é o slug em projects.ts) e entra
 * no site junto da série. `publishedAt` é a data do post e ordena; a que
 * aparece é `addedAt`, o dia em que o caso entrou no site (tirado do git em
 * 29/12; nada de data futura na página). Para um caso novo, copie um bloco,
 * troque os textos nos três idiomas e aponte para o projeto certo.
 */
import { type Case, caseSchema, parseCollection } from "../schema"

const raw = [
  {
    slug: "o-codigo-que-le-o-recibo",
    project: "esplendido",
    publishedAt: "2027-01-11",
    addedAt: "2026-11-24",
    // Provisório: as capturas do projeto em movimento, até o vídeo do caso.
    video: "/casos/o-codigo-que-le-o-recibo.mp4",
    stack: ["NestJS", "TypeScript", "PostgreSQL"],
    title: {
      pt: "O código que lê o recibo",
      en: "The code that reads the receipt",
      es: "El código que lee el recibo",
    },
    summary: {
      pt: "Uma foto de talão bastava para liberar o pagamento de um profissional. Fiz o sistema ler o recibo oficial antes de liberar o saldo.",
      en: "A photo of a grocery receipt was enough to release a professional's payment. I made the system read the official receipt before releasing the balance.",
      es: "Una foto de un ticket bastaba para liberar el pago de un profesional. Hice que el sistema leyera el recibo oficial antes de liberar el saldo.",
    },
    problem: {
      pt: "Num marketplace de serviços em Portugal, o profissional precisa emitir um recibo verde antes de receber. O sistema só conferia se existia um ficheiro. Qualquer ficheiro.",
      en: "In a services marketplace in Portugal, professionals must issue an official receipt before getting paid. The system only checked that a file existed. Any file.",
      es: "En un marketplace de servicios en Portugal, el profesional debe emitir un recibo oficial antes de cobrar. El sistema solo comprobaba que existiera un archivo. Cualquier archivo.",
    },
    decision: {
      pt: "O plano era ler o QR obrigatório, mas os recibos reais emitidos no Portal das Finanças não têm QR. A saída foi ler o texto do PDF oficial e convertê-lo para o mesmo formato do QR. O sistema confere destinatário, emissor, estado, valor sem IVA em cêntimos, data e reutilização. Se algo não bate, uma pessoa decide, com o motivo escrito.",
      en: "The plan was to read the mandatory QR code, but real receipts issued on the tax portal have none. The fix was to read the text of the official PDF and turn it into the same format as the QR. The system checks recipient, issuer, status, pre-tax amount in cents, date and reuse. If anything doesn't match, a person decides, with the reason written down.",
      es: "El plan era leer el QR obligatorio, pero los recibos reales emitidos en el portal fiscal no lo tienen. La salida fue leer el texto del PDF oficial y convertirlo al mismo formato del QR. El sistema comprueba destinatario, emisor, estado, importe sin IVA en céntimos, fecha y reutilización. Si algo no cuadra, decide una persona, con el motivo escrito.",
    },
    outcome: {
      pt: "Quando tudo confere, o saldo é liberado sem ninguém tocar, e a máquina nunca recusa sozinha. Imagens acima de 40 megapixels nem são abertas, para um PNG malicioso não derrubar o servidor.",
      en: "When everything matches, the balance is released with no one touching it, and the machine never rejects on its own. Images above 40 megapixels aren't even opened, so a malicious PNG can't take the server down.",
      es: "Cuando todo cuadra, el saldo se libera sin que nadie intervenga, y la máquina nunca rechaza sola. Las imágenes de más de 40 megapíxeles ni se abren, para que un PNG malicioso no tumbe el servidor.",
    },
    lessons: {
      pt: [
        "Teste com documentos reais antes de desenhar o fluxo.",
        'Deixe a máquina dizer "confere" ou "alguém precisa ver". Recusar sozinha é onde mora o prejuízo.',
        "Trate o upload como entrada hostil, inclusive no tamanho.",
      ],
      en: [
        "Test with real documents before designing the flow.",
        'Let the machine say "it matches" or "someone needs to look". Rejecting on its own is where the losses are.',
        "Treat uploads as hostile input, size included.",
      ],
      es: [
        "Prueba con documentos reales antes de diseñar el flujo.",
        'Deja que la máquina diga "cuadra" o "alguien tiene que verlo". Rechazar sola es donde está la pérdida.',
        "Trata la subida de archivos como entrada hostil, también en el tamaño.",
      ],
    },
    metrics: [
      {
        value: "6",
        label: {
          pt: "verificações por recibo",
          en: "checks per receipt",
          es: "verificaciones por recibo",
        },
      },
      {
        value: "40 MP",
        label: {
          pt: "limite de imagem antes da revisão manual",
          en: "image limit before manual review",
          es: "límite de imagen antes de la revisión manual",
        },
      },
    ],
  },
  {
    slug: "duas-pessoas-uma-cota",
    project: "db-store",
    publishedAt: "2027-01-06",
    addedAt: "2026-11-24",
    stack: ["PostgreSQL", "Supabase", "Docker"],
    title: {
      pt: "Duas pessoas, uma cota",
      en: "Two people, one quota",
      es: "Dos personas, una cuota",
    },
    summary: {
      pt: "Sobra um número na rifa e duas pessoas pagam o Pix no mesmo minuto. A disputa é decidida no banco, na confirmação do pagamento.",
      en: "One number is left in the raffle and two people pay in the same minute. The tie is settled in the database, when the payment confirms.",
      es: "Queda un número en la rifa y dos personas pagan en el mismo minuto. La disputa se decide en la base de datos, al confirmar el pago.",
    },
    problem: {
      pt: "Reservar o número ao abrir o checkout prende o número justamente quando há mais procura, porque muita gente abre e desiste.",
      en: "Reserving the number when checkout opens locks it exactly when demand is highest, because many people open checkout and give up.",
      es: "Reservar el número al abrir el checkout lo bloquea justo cuando hay más demanda, porque mucha gente lo abre y desiste.",
    },
    decision: {
      pt: "Abrir o checkout não reserva nada. Quem confirma o pagamento primeiro leva: cada confirmação trava a linha do sorteio no PostgreSQL com SELECT ... FOR UPDATE, e quem pagou e perdeu é estornado na hora para a carteira.",
      en: "Opening checkout reserves nothing. Whoever confirms payment first wins: each confirmation locks the raffle row in PostgreSQL with SELECT ... FOR UPDATE, and whoever paid and lost is refunded to their wallet right away.",
      es: "Abrir el checkout no reserva nada. Quien confirma el pago primero se lo lleva: cada confirmación bloquea la fila del sorteo en PostgreSQL con SELECT ... FOR UPDATE, y quien pagó y perdió recibe el reembolso al instante en su cartera.",
    },
    outcome: {
      pt: "Nenhum número fica preso por quem desistiu. Uma suíte dispara confirmações em paralelo contra um PostgreSQL de verdade, em Docker, a cada mudança no código.",
      en: "No number stays locked by someone who gave up. A test suite fires confirmations in parallel against a real PostgreSQL, in Docker, on every code change.",
      es: "Ningún número queda bloqueado por quien desistió. Una suite lanza confirmaciones en paralelo contra un PostgreSQL real, en Docker, en cada cambio en el código.",
    },
    lessons: {
      pt: [
        "Decida onde a disputa acontece e aceite o custo da escolha.",
        "Serialize a decisão no banco, não na aplicação.",
        "Lock testado só em mock não foi testado.",
      ],
      en: [
        "Decide where the race happens and accept the cost of that choice.",
        "Serialize the decision in the database, not in the application.",
        "A lock tested only with mocks hasn't been tested.",
      ],
      es: [
        "Decide dónde ocurre la disputa y acepta el costo de esa elección.",
        "Serializa la decisión en la base de datos, no en la aplicación.",
        "Un bloqueo probado solo con mocks no está probado.",
      ],
    },
    metrics: [
      {
        value: "1",
        label: {
          pt: "vencedor por número, garantido pelo banco",
          en: "winner per number, guaranteed by the database",
          es: "ganador por número, garantizado por la base de datos",
        },
      },
      {
        value: "10",
        label: {
          pt: "compras simultâneas no teste de esgotamento",
          en: "simultaneous purchases in the sell-out test",
          es: "compras simultáneas en la prueba de agotamiento",
        },
      },
    ],
  },
  {
    slug: "o-webhook-que-respondia-ok",
    project: "db-store",
    publishedAt: "2027-01-18",
    addedAt: "2026-11-24",
    stack: ["Pix", "PostgreSQL", "TypeScript"],
    title: {
      pt: "O webhook que respondia ok",
      en: "The webhook that answered OK",
      es: "El webhook que respondía ok",
    },
    summary: {
      pt: "O cliente pagou, o banco confirmou e o dinheiro não apareceu. O webhook respondia sucesso mesmo quando o processamento falhava.",
      en: "The customer paid, the bank confirmed and the money never showed up. The webhook answered success even when processing failed.",
      es: "El cliente pagó, el banco confirmó y el dinero no apareció. El webhook respondía éxito aunque el procesamiento fallara.",
    },
    problem: {
      pt: "Faltava uma credencial no serviço de pagamentos, e o webhook dizia ao gateway que estava tudo certo. O gateway, que reenvia quando recebe erro, simplesmente esquecia o pagamento. Nenhum alarme tocou.",
      en: "The payment service was missing a credential, and the webhook told the gateway everything was fine. The gateway, which retries on error, simply forgot the payment. No alarm went off.",
      es: "Al servicio de pagos le faltaba una credencial, y el webhook le decía al gateway que todo estaba bien. El gateway, que reenvía cuando recibe un error, simplemente olvidaba el pago. Ninguna alarma sonó.",
    },
    decision: {
      pt: "Em falha, o webhook devolve erro de propósito para o gateway reenviar. Cada item fica protegido por status, para reentrega não duplicar crédito; a compra é reconferida antes de expirar; e Pix que chega depois do prazo vira saldo.",
      en: "On failure, the webhook returns an error on purpose so the gateway retries. Each item is guarded by status so a redelivery never credits twice; purchases are rechecked before expiring; and late payments become wallet balance.",
      es: "Ante un fallo, el webhook devuelve un error a propósito para que el gateway reenvíe. Cada ítem queda protegido por estado para que un reenvío no duplique el crédito; la compra se revisa de nuevo antes de expirar; y el pago que llega tarde se convierte en saldo.",
    },
    outcome: {
      pt: "A mesma notificação pode chegar cinco vezes: a primeira credita e as outras quatro não encontram nada para fazer.",
      en: "The same notification can arrive five times: the first one credits and the other four find nothing to do.",
      es: "La misma notificación puede llegar cinco veces: la primera acredita y las otras cuatro no encuentran nada que hacer.",
    },
    lessons: {
      pt: [
        '"200" quer dizer "está resolvido". Só responda isso quando estiver.',
        "Processar pagamento tem de ser idempotente.",
        "Falha silenciosa é a pior falha: faça o erro aparecer.",
      ],
      en: [
        '"200" means "it\'s handled". Only answer that when it is.',
        "Payment processing has to be idempotent.",
        "Silent failure is the worst kind: make the error visible.",
      ],
      es: [
        '"200" significa "está resuelto". Responde eso solo cuando lo esté.',
        "Procesar pagos tiene que ser idempotente.",
        "El fallo silencioso es el peor: haz que el error se vea.",
      ],
    },
  },
  {
    slug: "90-ms-para-3-5-ms",
    project: "db-store",
    publishedAt: "2027-02-01",
    addedAt: "2026-11-24",
    stack: ["PostgreSQL", "Supabase", "RLS"],
    title: {
      pt: "90 ms para 3,5 ms sem tocar na consulta",
      en: "90 ms to 3.5 ms without touching the query",
      es: "De 90 ms a 3,5 ms sin tocar la consulta",
    },
    summary: {
      pt: "Uma consulta caiu de 90,7 ms para 3,5 ms. Não mexi nela: mexi nas políticas de RLS do PostgreSQL.",
      en: "A query dropped from 90.7 ms to 3.5 ms. I didn't touch it: I changed the PostgreSQL RLS policies.",
      es: "Una consulta bajó de 90,7 ms a 3,5 ms. No la toqué: cambié las políticas de RLS de PostgreSQL.",
    },
    problem: {
      pt: "As políticas de RLS chamavam auth.uid() e is_admin() soltas, uma vez por linha candidata. O OR piorava: toda linha alheia pagava uma consulta extra a outra tabela.",
      en: "The RLS policies called auth.uid() and is_admin() bare, once per candidate row. The OR made it worse: every row belonging to someone else paid for an extra lookup in another table.",
      es: "Las políticas de RLS llamaban a auth.uid() e is_admin() sueltas, una vez por fila candidata. El OR lo empeoraba: cada fila ajena pagaba una consulta extra a otra tabla.",
    },
    decision: {
      pt: "Embrulhar as chamadas num subselect, (SELECT auth.uid()), para o planner calcular uma vez por consulta. As 30 políticas foram reescritas a partir do pg_policies, medindo na staging dentro de uma transação com ROLLBACK.",
      en: "Wrap the calls in a subselect, (SELECT auth.uid()), so the planner evaluates them once per query. All 30 policies were rewritten from pg_policies, measured on staging inside a transaction with ROLLBACK.",
      es: "Envolver las llamadas en un subselect, (SELECT auth.uid()), para que el planner las calcule una vez por consulta. Las 30 políticas se reescribieron a partir de pg_policies, midiendo en staging dentro de una transacción con ROLLBACK.",
    },
    outcome: {
      pt: "Cotas de 90,7 para 3,5 ms, compras de 15,4 para 2,0 ms, carteira de 9,4 para 0,5 ms. Depois, 568 de 568 testes passando.",
      en: "Quotas from 90.7 to 3.5 ms, purchases from 15.4 to 2.0 ms, wallet from 9.4 to 0.5 ms. Then 568 of 568 tests passing.",
      es: "Cuotas de 90,7 a 3,5 ms, compras de 15,4 a 2,0 ms, cartera de 9,4 a 0,5 ms. Después, 568 de 568 pruebas pasando.",
    },
    lessons: {
      pt: [
        "RLS roda junto com cada consulta: o custo cresce com as linhas candidatas.",
        "Meça antes e depois, numa transação que você pode desfazer.",
        "Procure auth.uid() solto nas suas políticas.",
      ],
      en: [
        "RLS runs with every query: the cost grows with the candidate rows.",
        "Measure before and after, inside a transaction you can roll back.",
        "Look for bare auth.uid() calls in your policies.",
      ],
      es: [
        "RLS se ejecuta con cada consulta: el costo crece con las filas candidatas.",
        "Mide antes y después, dentro de una transacción que puedas deshacer.",
        "Busca auth.uid() suelto en tus políticas.",
      ],
    },
    metrics: [
      {
        value: "3,5 ms",
        label: {
          pt: "cotas, antes 90,7 ms",
          en: "quotas, down from 90.7 ms",
          es: "cuotas, antes 90,7 ms",
        },
      },
      {
        value: "2,0 ms",
        label: {
          pt: "compras, antes 15,4 ms",
          en: "purchases, down from 15.4 ms",
          es: "compras, antes 15,4 ms",
        },
      },
      {
        value: "0,5 ms",
        label: {
          pt: "carteira, antes 9,4 ms",
          en: "wallet, down from 9.4 ms",
          es: "cartera, antes 9,4 ms",
        },
      },
      {
        value: "568",
        label: {
          pt: "testes passando depois da mudança",
          en: "tests passing after the change",
          es: "pruebas pasando después del cambio",
        },
      },
    ],
  },
  {
    slug: "o-sorteio-que-girou-sozinho",
    project: "db-store",
    publishedAt: "2027-03-01",
    addedAt: "2026-11-24",
    stack: ["PostgreSQL", "Vercel", "Trigger.dev"],
    title: {
      pt: "O sorteio que girou sozinho",
      en: "The raffle that spun by itself",
      es: "El sorteo que giró solo",
    },
    summary: {
      pt: "Dia de deploy grande, tudo ensaiado, e o sistema girou um sorteio sozinho em produção. O caminho de volta já estava pronto.",
      en: "Big deploy day, everything rehearsed, and the system spun a raffle by itself in production. The way back was already ready.",
      es: "Día de deploy grande, todo ensayado, y el sistema giró un sorteo solo en producción. El camino de vuelta ya estaba listo.",
    },
    problem: {
      pt: "O ensaio copiou o schema de produção, aplicou 46 migrations e conferiu delta zero contra a staging. Provou que a mudança de banco era segura, mas não como a automação se comportaria com rifas reais.",
      en: "The rehearsal copied the production schema, applied 46 migrations and confirmed zero drift against staging. It proved the database change was safe, but not how the automation would behave with real raffles.",
      es: "El ensayo copió el schema de producción, aplicó 46 migrations y confirmó cero diferencias contra staging. Probó que el cambio de base de datos era seguro, pero no cómo se comportaría la automatización con rifas reales.",
    },
    decision: {
      pt: "Os apps voltaram no mesmo dia ao código estável de duas semanas antes. O banco ficou no schema novo, que era aditivo e compatível, e a funcionalidade seguiu sendo corrigida na staging.",
      en: "The apps went back the same day to the stable code from two weeks earlier. The database stayed on the new schema, which was additive and compatible, and the feature kept being fixed on staging.",
      es: "Las apps volvieron el mismo día al código estable de dos semanas antes. La base de datos quedó en el schema nuevo, que era aditivo y compatible, y la funcionalidad siguió corrigiéndose en staging.",
    },
    outcome: {
      pt: "Hoje o giro automático e a transmissão ficam atrás de uma chave única, desligada. Para religar, a regra escrita exige provar antes em produção com uma rifa de teste.",
      en: "Today automatic spins and streaming sit behind a single switch, turned off. Turning it back on requires proving it first in production with a test raffle.",
      es: "Hoy el giro automático y la transmisión están detrás de un único interruptor, apagado. Para volver a encenderlo, la regla escrita exige probarlo antes en producción con una rifa de prueba.",
    },
    lessons: {
      pt: [
        "Ensaiar reduz o risco. Não zera.",
        "Decida antes do deploy como voltar atrás.",
        "Migrations aditivas deixam o código voltar sem mexer no banco.",
      ],
      en: [
        "Rehearsing reduces risk. It doesn't remove it.",
        "Decide how to roll back before you deploy.",
        "Additive migrations let the code go back without touching the database.",
      ],
      es: [
        "Ensayar reduce el riesgo. No lo elimina.",
        "Decide antes del deploy cómo volver atrás.",
        "Las migrations aditivas permiten volver con el código sin tocar la base de datos.",
      ],
    },
    metrics: [
      {
        value: "46",
        label: {
          pt: "migrations ensaiadas numa cópia de produção",
          en: "migrations rehearsed on a copy of production",
          es: "migrations ensayadas en una copia de producción",
        },
      },
    ],
  },
  {
    slug: "parser-proprio-de-demos",
    project: "cs2-cortex",
    publishedAt: "2027-01-15",
    addedAt: "2026-12-01",
    stack: ["Rust", "WebAssembly", "Python"],
    title: {
      pt: "Documentar a demo antes de escrever o parser",
      en: "Documenting the demo before writing the parser",
      es: "Documentar la demo antes de escribir el parser",
    },
    summary: {
      pt: "Para ler as gravações de partida do CS2 com um parser nosso, documentei o formato byte a byte antes da primeira linha de código. Cada regra só valia se passasse nas 44 gravações do corpus.",
      en: "To read CS2 match recordings with our own parser, I documented the format byte by byte before writing the first line of code. Each rule only counted if it held across all 44 recordings in the corpus.",
      es: "Para leer las grabaciones de partida de CS2 con un parser propio, documenté el formato byte a byte antes de la primera línea de código. Cada regla solo valía si se cumplía en las 44 grabaciones del corpus.",
    },
    problem: {
      pt: "Tudo no produto nasce da demo: o replay, as estatísticas, o scouting. Um erro de leitura vira um replay errado ou um número falso. E os parsers abertos discordam entre si em vários pontos, então copiar um deles seria herdar as dúvidas dele.",
      en: "Everything in the product starts from the demo file: the replay, the stats, the scouting. A reading error becomes a wrong replay or a false number. And the open-source parsers disagree with each other on several points, so copying one would mean inheriting its doubts.",
      es: "Todo en el producto nace de la demo: el replay, las estadísticas, el scouting. Un error de lectura se convierte en un replay equivocado o un número falso. Y los parsers abiertos no coinciden entre sí en varios puntos, así que copiar uno sería heredar sus dudas.",
    },
    decision: {
      pt: "Antes do código, escrevi uma base de conhecimento em 22 documentos, do cabeçalho do arquivo até a detecção dos rounds. Cada número sai de um laboratório que roda no corpus inteiro e guarda o resultado para conferência. Onde os parsers de referência divergem, os bytes decidem. Só depois veio o parser, em Rust, compilando também para WebAssembly.",
      en: "Before any code, I wrote a knowledge base in 22 documents, from the file header to round detection. Every number comes from a lab that runs over the whole corpus and stores the result so it can be rechecked. Where the reference parsers disagree, the bytes decide. Only then came the parser, in Rust, also compiling to WebAssembly.",
      es: "Antes del código, escribí una base de conocimiento en 22 documentos, desde la cabecera del archivo hasta la detección de las rondas. Cada número sale de un laboratorio que corre sobre todo el corpus y guarda el resultado para verificarlo. Donde los parsers de referencia no coinciden, deciden los bytes. Solo después vino el parser, en Rust, que también compila a WebAssembly.",
    },
    outcome: {
      pt: "As 7.261.810 mensagens de entidades do corpus foram percorridas bit a bit, sem erro. Os 969.024 eventos de jogo bateram com duas referências independentes, com 0 diferenças. Uma semana depois do primeiro commit, o parser já alimentava o viewer 2D no navegador.",
      en: "All 7,261,810 entity messages in the corpus were walked bit by bit, with no errors. The 969,024 game events matched two independent references, with 0 differences. One week after the first commit, the parser was already feeding the 2D viewer in the browser.",
      es: "Los 7.261.810 mensajes de entidades del corpus se recorrieron bit a bit, sin errores. Los 969.024 eventos de juego coincidieron con dos referencias independientes, con 0 diferencias. Una semana después del primer commit, el parser ya alimentaba el visor 2D en el navegador.",
    },
    lessons: {
      pt: [
        "Escreva o que o formato é antes de escrever o código que o lê.",
        "Um arquivo só é exemplo. Prova é o corpus inteiro.",
        "Quando duas referências discordam, quem decide são os bytes.",
      ],
      en: [
        "Write down what the format is before writing the code that reads it.",
        "One file is just an example. Proof is the whole corpus.",
        "When two references disagree, the bytes decide.",
      ],
      es: [
        "Escribe qué es el formato antes de escribir el código que lo lee.",
        "Un archivo es solo un ejemplo. La prueba es el corpus entero.",
        "Cuando dos referencias no coinciden, deciden los bytes.",
      ],
    },
    metrics: [
      {
        value: "0",
        label: {
          pt: "diferenças em 969.024 eventos conferidos",
          en: "differences across 969,024 checked events",
          es: "diferencias en 969.024 eventos verificados",
        },
      },
      {
        value: "44",
        label: {
          pt: "gravações em que cada regra foi provada",
          en: "recordings each rule was proven on",
          es: "grabaciones en las que se probó cada regla",
        },
      },
    ],
  },
  {
    slug: "de-200-ms-para-30-ms-por-round",
    project: "cs2-cortex",
    publishedAt: "2027-01-22",
    addedAt: "2026-12-01",
    stack: ["Rust", "WebAssembly", "Web Workers"],
    title: {
      pt: "De 200 ms para 30 ms por round",
      en: "From 200 ms to 30 ms per round",
      es: "De 200 ms a 30 ms por ronda",
    },
    summary: {
      pt: "Ler um round inteiro de uma demo levava perto de 200 ms. Com 15 otimizações, cada uma medida antes de entrar, caiu para 30 ms, e as props conferidas continuaram idênticas.",
      en: "Reading a full round from a demo took close to 200 ms. With 15 optimizations, each one measured before going in, it dropped to 30 ms, and the checked props stayed identical.",
      es: "Leer una ronda entera de una demo tardaba cerca de 200 ms. Con 15 optimizaciones, cada una medida antes de entrar, bajó a 30 ms, y las props verificadas siguieron idénticas.",
    },
    problem: {
      pt: "O viewer 2D precisa do round inteiro para desenhar. O parser decodificava as 209 classes de entidades e guardava cada valor num mapa pelo nome do campo, copiando o nome a cada escrita. Um round custava de 184 a 202 ms.",
      en: "The 2D viewer needs the whole round to draw. The parser decoded all 209 entity classes and stored every value in a map keyed by field name, copying the name on every write. A round cost 184 to 202 ms.",
      es: "El visor 2D necesita la ronda entera para dibujar. El parser decodificaba las 209 clases de entidades y guardaba cada valor en un mapa por el nombre del campo, copiando el nombre en cada escritura. Una ronda costaba de 184 a 202 ms.",
    },
    decision: {
      pt: "Medi antes de mexer e empilhei provas de conceito, uma de cada vez, cada uma com seu benchmark. O ganho veio de escrever menos e ler mais depressa: só as props que o viewer lê, cada uma numa posição fixa; um leitor de bits que carrega 8 bytes de uma vez; descompressão com cópias de 16 bytes; cada campo achado a partir do anterior. Filtrar classes, sozinho, quase não ajudou: de 184 para 164 ms.",
      en: "I measured before touching anything and stacked proofs of concept one at a time, each with its own benchmark. The gain came from writing less and reading faster: only the props the viewer reads, each in a fixed slot; a bit reader that loads 8 bytes at once; decompression with 16-byte copies; each field found from the previous one. Filtering classes on its own barely helped: 184 down to 164 ms.",
      es: "Medí antes de tocar nada y apilé pruebas de concepto, una a una, cada una con su benchmark. La ganancia vino de escribir menos y leer más rápido: solo las props que lee el visor, cada una en una posición fija; un lector de bits que carga 8 bytes a la vez; descompresión con copias de 16 bytes; cada campo encontrado a partir del anterior. Filtrar clases, por sí solo, casi no ayudó: de 184 a 164 ms.",
    },
    outcome: {
      pt: "O round caiu para 30 ms numa passada só. As props comparadas com o caminho antigo deram 0 diferenças, 101.412 só num dos benchmarks. Hoje o viewer 2D lê cada round por esse caminho rápido.",
      en: "The round dropped to 30 ms in a single pass. The props compared against the old path showed 0 differences, 101,412 in just one of the benchmarks. Today the 2D viewer reads every round through that fast path.",
      es: "La ronda bajó a 30 ms en una sola pasada. Las props comparadas con el camino antiguo dieron 0 diferencias, 101.412 solo en uno de los benchmarks. Hoy el visor 2D lee cada ronda por ese camino rápido.",
    },
    lessons: {
      pt: [
        "Meça cada otimização sozinha. A intuição erra, como errou no filtro de classes.",
        "Escrever menos na memória costuma render mais do que calcular mais rápido.",
        "Otimização sem conferência de igualdade com o caminho antigo é aposta.",
      ],
      en: [
        "Measure each optimization on its own. Intuition gets it wrong, as it did with the class filter.",
        "Writing less to memory usually pays off more than computing faster.",
        "An optimization without an equality check against the old path is a gamble.",
      ],
      es: [
        "Mide cada optimización por separado. La intuición se equivoca, como pasó con el filtro de clases.",
        "Escribir menos en memoria suele rendir más que calcular más rápido.",
        "Una optimización sin verificación de igualdad con el camino antiguo es una apuesta.",
      ],
    },
    metrics: [
      {
        value: "30 ms",
        label: {
          pt: "por round, antes 184 a 202 ms",
          en: "per round, down from 184 to 202 ms",
          es: "por ronda, antes 184 a 202 ms",
        },
      },
      {
        value: "0",
        label: {
          pt: "diferenças nas props conferidas",
          en: "differences in the checked props",
          es: "diferencias en las props verificadas",
        },
      },
    ],
  },
  {
    slug: "trocar-de-round-em-0-1-s",
    project: "cs2-cortex",
    publishedAt: "2027-01-08",
    addedAt: "2026-12-01",
    stack: ["WebGPU", "JavaScript", "WebAssembly"],
    title: {
      pt: "Trocar de round em 0,1 s",
      en: "Switching rounds in 0.1 s",
      es: "Cambiar de ronda en 0,1 s",
    },
    summary: {
      pt: "No viewer 3D, trocar de round deixava a tela parada por 1,7 a 2,4 s. Passei a montar o round seguinte nos bastidores enquanto o atual toca, e a troca caiu para 0,1 a 0,2 s.",
      en: "In the 3D viewer, switching rounds froze the screen for 1.7 to 2.4 s. I started building the next round behind the scenes while the current one plays, and the switch dropped to 0.1 to 0.2 s.",
      es: "En el visor 3D, cambiar de ronda dejaba la pantalla parada de 1,7 a 2,4 s. Empecé a montar la ronda siguiente entre bastidores mientras la actual se reproduce, y el cambio bajó a 0,1 a 0,2 s.",
    },
    problem: {
      pt: "Cada round era montado do zero na hora da troca, recursos da GPU incluídos. Quem analisa uma partida pula de round em round o tempo todo, e cada pulo custava perto de dois segundos de espera.",
      en: "Each round was built from scratch at switch time, GPU resources included. Anyone analyzing a match jumps from round to round all the time, and each jump cost close to two seconds of waiting.",
      es: "Cada ronda se montaba desde cero en el momento del cambio, recursos de GPU incluidos. Quien analiza una partida salta de ronda en ronda todo el tiempo, y cada salto costaba cerca de dos segundos de espera.",
    },
    decision: {
      pt: "Enquanto um round toca, o seguinte é montado em segundo plano, numa página própria fora do documento e com os seus próprios recursos de GPU. Na troca, só se desmonta o round velho e se liga o novo. Para não engasgar na mão de quem está usando, a montagem cede um frame entre fases e espera meio segundo sem teclado nem mouse. O que não muda entre rounds passou a ficar guardado na sessão.",
      en: "While one round plays, the next is built in the background, on its own page outside the document and with its own GPU resources. At switch time, the old round is torn down and the new one is plugged in. To avoid stutter while someone is using it, the build yields a frame between phases and waits for half a second with no keyboard or mouse input. Whatever doesn't change between rounds is now kept for the session.",
      es: "Mientras una ronda se reproduce, la siguiente se monta en segundo plano, en una página propia fuera del documento y con sus propios recursos de GPU. En el cambio, solo se desmonta la ronda vieja y se conecta la nueva. Para no trabarse en manos de quien la usa, el montaje cede un frame entre fases y espera medio segundo sin teclado ni ratón. Lo que no cambia entre rondas pasó a guardarse en la sesión.",
    },
    outcome: {
      pt: "A troca caiu de 1,7 a 2,4 s para 0,1 a 0,2 s. No caminho apareceu uma falha antiga: o primeiro round ficava preso na memória, e agora é liberado na desmontagem. Num dos mapas, a física dos corpos passou a vir pré-calculada em arquivo, o que tirou de 1,4 a 2,4 s da carga.",
      en: "The switch went from 1.7 to 2.4 s down to 0.1 to 0.2 s. An old bug showed up along the way: the first round stayed stuck in memory, and now it's released on teardown. On one of the maps, the ragdoll physics now comes precomputed from a file, which cut 1.4 to 2.4 s from loading.",
      es: "El cambio bajó de 1,7 a 2,4 s a 0,1 a 0,2 s. En el camino apareció un fallo antiguo: la primera ronda quedaba retenida en memoria, y ahora se libera al desmontar. En uno de los mapas, la física de los cuerpos pasó a venir precalculada en archivo, lo que quitó de 1,4 a 2,4 s de la carga.",
    },
    lessons: {
      pt: [
        "O trabalho mais rápido é o que já foi feito antes de alguém pedir.",
        "Pré-carregar só vale se não roubar frames de quem está usando.",
        "O que é igual em todo round se calcula uma vez por sessão.",
      ],
      en: [
        "The fastest work is the work already done before anyone asks for it.",
        "Preloading only pays off if it doesn't steal frames from the user.",
        "Whatever is the same in every round gets computed once per session.",
      ],
      es: [
        "El trabajo más rápido es el que ya se hizo antes de que alguien lo pida.",
        "Precargar solo vale la pena si no le roba frames a quien lo está usando.",
        "Lo que es igual en cada ronda se calcula una vez por sesión.",
      ],
    },
    metrics: [
      {
        value: "0,1 s",
        label: {
          pt: "para trocar de round, antes 1,7 a 2,4 s",
          en: "to switch rounds, down from 1.7 to 2.4 s",
          es: "para cambiar de ronda, antes 1,7 a 2,4 s",
        },
      },
      {
        value: "2,4 s",
        label: {
          pt: "a menos na carga com a física pré-calculada (no mínimo 1,4 s)",
          en: "cut from loading with precomputed physics (at least 1.4 s)",
          es: "menos en la carga con la física precalculada (como mínimo 1,4 s)",
        },
      },
    ],
  },
  {
    slug: "sombras-eram-metade-do-frame",
    project: "cs2-cortex",
    publishedAt: "2027-01-29",
    addedAt: "2026-12-01",
    stack: ["WebGPU", "WGSL", "JavaScript"],
    title: {
      pt: "Sombras eram metade do frame",
      en: "Shadows were half the frame",
      es: "Las sombras eran la mitad del frame",
    },
    summary: {
      pt: "No viewer 3D, as sombras em tempo real custavam metade de cada frame. Fiz cada cascata desenhar só o que cai sobre ela, com a imagem igual pixel a pixel.",
      en: "In the 3D viewer, real-time shadows cost half of every frame. I made each cascade draw only what falls on it, with the image identical pixel for pixel.",
      es: "En el viewer 3D, las sombras en tiempo real costaban la mitad de cada frame. Hice que cada cascada dibujara solo lo que cae sobre ella, con la imagen igual píxel a píxel.",
    },
    problem: {
      pt: "O viewer 3D desenha os mapas do CS2 no navegador com WebGPU, com sombras do sol em cascatas. Cada cascata desenhava o mapa inteiro, inclusive o que nunca cai no seu quadrado. Na Dust2, o frame levava 48 ms com sombras e 22 ms sem elas. LOD não ajudava: a Dust2 tem 4,53 milhões de triângulos e nenhum com LOD.",
      en: "The 3D viewer renders CS2 maps in the browser with WebGPU, with cascaded sun shadows. Each cascade drew the whole map, including what never lands on its square. On Dust2, a frame took 48 ms with shadows and 22 ms without them. LODs didn't help: Dust2 has 4.53 million triangles and none of them have LODs.",
      es: "El viewer 3D dibuja los mapas de CS2 en el navegador con WebGPU, con sombras del sol en cascadas. Cada cascada dibujaba el mapa entero, incluso lo que nunca cae en su cuadrado. En Dust2, el frame tardaba 48 ms con sombras y 22 ms sin ellas. Los LOD no ayudaban: Dust2 tiene 4,53 millones de triángulos y ninguno con LOD.",
    },
    decision: {
      pt: "Agrupei os objetos que projetam sombra por célula, cada uma com o seu retângulo no plano do sol. Cada cascata passou a desenhar só as células sobre o seu quadrado. Com o sol ortográfico o corte é exato, e a imagem saiu com diferença zero por pixel. Junto vieram presets de qualidade, de Mínima a Máxima, e uma opção de sombras só dos jogadores, em que o mapa fica com as sombras pré-calculadas: na Dust2, 23 ms por frame contra 48.",
      en: "I grouped the shadow casters by cell, each with its own rectangle on the sun's plane. Each cascade now draws only the cells over its square. With an orthographic sun the cut is exact, and the image came out with zero per-pixel difference. Along with it came quality presets, from Minimum to Maximum, and a players-only shadows option where the map keeps its baked shadows: on Dust2, 23 ms per frame against 48.",
      es: "Agrupé los objetos que proyectan sombra por celda, cada una con su rectángulo en el plano del sol. Cada cascada pasó a dibujar solo las celdas sobre su cuadrado. Con el sol ortográfico el corte es exacto, y la imagen salió con diferencia cero por píxel. Junto llegaron presets de calidad, de Mínima a Máxima, y una opción de sombras solo de los jugadores, donde el mapa conserva las sombras precalculadas: en Dust2, 23 ms por frame contra 48.",
    },
    outcome: {
      pt: "Depois do corte, a Dust2 no preset Alta roda a 87 FPS, com 11,9 ms de GPU, e a Nuke a 63 FPS. No preset Mínima, a Dust2 chega a 141 FPS. Quem tem placa fraca escolhe um preset; quem tem placa boa não perde nada na imagem.",
      en: "After the cut, Dust2 on the High preset runs at 87 FPS, with 11.9 ms of GPU time, and Nuke at 63 FPS. On the Minimum preset, Dust2 reaches 141 FPS. People with a weak GPU pick a preset; people with a good one lose nothing in the image.",
      es: "Después del corte, Dust2 en el preset Alta corre a 87 FPS, con 11,9 ms de GPU, y Nuke a 63 FPS. En el preset Mínima, Dust2 llega a 141 FPS. Quien tiene una tarjeta débil elige un preset; quien tiene una buena no pierde nada en la imagen.",
    },
    lessons: {
      pt: [
        "Antes de baixar a qualidade, veja se a GPU não está desenhando o que ninguém vê.",
        "Otimização de render só vale se a imagem sair igual: compare pixel a pixel.",
        "Compare tempos dentro da mesma corrida; o relógio da placa muda entre uma e outra.",
      ],
      en: [
        "Before lowering quality, check whether the GPU is drawing things nobody sees.",
        "A rendering optimization only counts if the image stays the same: compare pixel by pixel.",
        "Compare timings within the same run; the GPU clock changes from one run to the next.",
      ],
      es: [
        "Antes de bajar la calidad, revisa si la GPU está dibujando lo que nadie ve.",
        "Una optimización de render solo vale si la imagen sale igual: compara píxel a píxel.",
        "Compara tiempos dentro de la misma corrida; el reloj de la tarjeta cambia entre una y otra.",
      ],
    },
    metrics: [
      {
        value: "87",
        label: {
          pt: "FPS na Dust2 em Alta, depois do corte",
          en: "FPS on Dust2 at High, after the cut",
          es: "FPS en Dust2 en Alta, después del corte",
        },
      },
      {
        value: "23 ms",
        label: {
          pt: "frame na Dust2 com sombras só dos jogadores, antes 48 ms",
          en: "Dust2 frame with players-only shadows, down from 48 ms",
          es: "frame en Dust2 con sombras solo de los jugadores, antes 48 ms",
        },
      },
    ],
  },
  {
    slug: "travamentos-fora-do-javascript",
    project: "cs2-cortex",
    publishedAt: "2027-02-19",
    addedAt: "2026-12-01",
    stack: ["WebGL", "WebGPU", "PixiJS"],
    title: {
      pt: "Travamentos fora do JavaScript",
      en: "Stutters outside JavaScript",
      es: "Tirones fuera de JavaScript",
    },
    summary: {
      pt: "Duas travadas no replay 2D, e nenhuma vinha do nosso código. As duas eram o navegador compilando programas para a placa de vídeo.",
      en: "Two freezes in the 2D replay, and neither came from our code. Both were the browser compiling programs for the graphics card.",
      es: "Dos congelamientos en el replay 2D, y ninguno venía de nuestro código. Los dos eran el navegador compilando programas para la tarjeta de video.",
    },
    problem: {
      pt: "Na primeira smoke de um round, o replay parava meio segundo: aquele frame levava de 468 a 533 ms, e os outros, 1,8 ms. Na janela das skins, a página inteira ficava sem quadros na primeira abertura: 587 e 771 ms somados, em duas medições. E o profiler não mostrava nenhuma long task.",
      en: "On the first smoke of a round, the replay froze for half a second: that frame took 468 to 533 ms, and the others 1.8 ms. In the skins window, the whole page went without frames on first open: 587 and 771 ms in total, across two measurements. And the profiler showed no long tasks at all.",
      es: "En la primera smoke de un round, el replay se detenía medio segundo: ese frame tardaba de 468 a 533 ms, y los demás 1,8 ms. En la ventana de skins, toda la página se quedaba sin cuadros en la primera apertura: 587 y 771 ms en total, en dos mediciones. Y el profiler no mostraba ninguna long task.",
    },
    decision: {
      pt: "Na smoke, o PixiJS compilava o shader no primeiro desenho e esperava o compilador no meio do frame. Passei a compilar os shaders na abertura da página, em outra thread, com KHR_parallel_shader_compile, e reescrevi três laços para o compilador não desenrolar: de 505 para 113 ms, com a imagem igual pixel a pixel. Nas skins, as pipelines WebGPU eram criadas de forma síncrona e paravam o processo da GPU do Chrome; passaram a assíncronas.",
      en: "For the smoke, PixiJS compiled the shader on first draw and waited for the compiler mid-frame. I moved shader compilation to page load, on another thread, with KHR_parallel_shader_compile, and rewrote three loops so the compiler couldn't unroll them: from 505 to 113 ms, with the image identical pixel for pixel. For the skins, WebGPU pipelines were created synchronously and stalled Chrome's GPU process; they became asynchronous.",
      es: "En la smoke, PixiJS compilaba el shader en el primer dibujo y esperaba al compilador en medio del frame. Pasé a compilar los shaders al abrir la página, en otro hilo, con KHR_parallel_shader_compile, y reescribí tres bucles para que el compilador no los desenrollara: de 505 a 113 ms, con la imagen igual píxel a píxel. En las skins, las pipelines WebGPU se creaban de forma síncrona y detenían el proceso de GPU de Chrome; pasaron a ser asíncronas.",
    },
    outcome: {
      pt: "Publicado, o pior frame no trecho da primeira smoke caiu para 17 ms num Chrome novo. Na janela das skins, a primeira abertura ficou com 376 ms sem quadros, num item mais pesado que o de antes, e nenhuma pipeline síncrona. Os testes e2e contam programas e pipelines criados durante o uso, em vez de medir tempo.",
      en: "Once published, the worst frame around the first smoke dropped to 17 ms in a fresh Chrome. In the skins window, first open went to 376 ms without frames, on a heavier item than before, and no synchronous pipelines. The e2e tests count programs and pipelines created during use instead of measuring time.",
      es: "Ya publicado, el peor frame en el tramo de la primera smoke bajó a 17 ms en un Chrome nuevo. En la ventana de skins, la primera apertura quedó en 376 ms sin cuadros, con un ítem más pesado que el de antes, y ninguna pipeline síncrona. Las pruebas e2e cuentan los programas y pipelines creados durante el uso, en lugar de medir tiempo.",
    },
    lessons: {
      pt: [
        "Zero long tasks não quer dizer página fluida: olhe também o processo da GPU.",
        "Meça num perfil novo do navegador; o cache de shaders esconde o problema.",
        "Em teste, conte o que não pode acontecer em vez de medir tempo.",
      ],
      en: [
        "Zero long tasks doesn't mean a smooth page: look at the GPU process too.",
        "Measure in a fresh browser profile; the shader cache hides the problem.",
        "In tests, count what must not happen instead of measuring time.",
      ],
      es: [
        "Cero long tasks no significa una página fluida: mira también el proceso de GPU.",
        "Mide en un perfil nuevo del navegador; la caché de shaders esconde el problema.",
        "En las pruebas, cuenta lo que no puede pasar en lugar de medir tiempo.",
      ],
    },
    metrics: [
      {
        value: "17 ms",
        label: {
          pt: "pior frame na primeira smoke, antes 468 a 533 ms",
          en: "worst frame on the first smoke, down from 468 to 533 ms",
          es: "peor frame en la primera smoke, antes 468 a 533 ms",
        },
      },
      {
        value: "376 ms",
        label: {
          pt: "sem quadros ao abrir as skins, antes 587 a 771 ms",
          en: "without frames when opening skins, down from 587 to 771 ms",
          es: "sin cuadros al abrir las skins, antes 587 a 771 ms",
        },
      },
    ],
  },
  {
    slug: "auditoria-do-viewer-com-11-agentes",
    project: "cs2-cortex",
    publishedAt: "2027-02-15",
    addedAt: "2026-12-01",
    stack: ["Claude", "PixiJS", "React"],
    title: {
      pt: "Auditoria do viewer com 11 agentes",
      en: "Auditing the viewer with 11 agents",
      es: "Auditoría del viewer con 11 agentes",
    },
    summary: {
      pt: "Antes de aposentar o viewer antigo, coloquei 11 agentes de IA para listar tudo o que ele fazia e procurar cada item no novo. Saíram 225 funcionalidades, cada uma com arquivo e linha.",
      en: "Before retiring the old viewer, I set 11 AI agents to list everything it did and look for each item in the new one. The result was 225 features, each with file and line.",
      es: "Antes de retirar el viewer antiguo, puse a 11 agentes de IA a listar todo lo que hacía y a buscar cada ítem en el nuevo. Salieron 225 funcionalidades, cada una con archivo y línea.",
    },
    problem: {
      pt: "O replay 2D foi reescrito do zero: saiu de React com Konva para um viewer novo em PixiJS, já em produção. Ninguém sabia ao certo o que tinha ficado para trás. Comparar dois viewers grandes de memória deixa passar justamente o que ninguém lembra que existia.",
      en: "The 2D replay was rewritten from scratch: it moved from React with Konva to a new PixiJS viewer, already in production. Nobody knew for sure what had been left behind. Comparing two large viewers from memory misses exactly what nobody remembers was there.",
      es: "El replay 2D se reescribió desde cero: pasó de React con Konva a un viewer nuevo en PixiJS, ya en producción. Nadie sabía con certeza qué había quedado atrás. Comparar dos viewers grandes de memoria deja pasar justo lo que nadie recuerda que existía.",
    },
    decision: {
      pt: 'Montei um fluxo com 11 agentes. Cinco leram o viewer antigo inteiro, em blocos, e procuraram cada funcionalidade no novo. Outros cinco, céticos, tentaram derrubar cada "falta", "diferente" e "removido de propósito". Um crítico procurou o que nenhum tinha lido. Cada item saiu com evidência de arquivo e linha nos dois viewers.',
      en: 'I set up a workflow with 11 agents. Five read the whole old viewer, in blocks, and looked for each feature in the new one. Another five, skeptics, tried to knock down every "missing", "different" and "removed on purpose". One critic looked for what nobody had read. Each item came with file and line evidence in both viewers.',
      es: 'Armé un flujo con 11 agentes. Cinco leyeron el viewer antiguo entero, por bloques, y buscaron cada funcionalidad en el nuevo. Otros cinco, escépticos, intentaron tumbar cada "falta", "diferente" y "quitado a propósito". Un crítico buscó lo que nadie había leído. Cada ítem salió con evidencia de archivo y línea en los dos viewers.',
    },
    outcome: {
      pt: "Das 225 funcionalidades, 99 estavam iguais, 75 diferentes, 45 em falta e 6 tinham sido tiradas de propósito. Os céticos refutaram 5 veredictos e deixaram 14 como incertos. As faltas viraram uma lista de 25 entradas por importância, e no mesmo dia 14 já estavam feitas, como os atalhos de teclado, os painéis no celular e o link para um momento da partida.",
      en: "Of the 225 features, 99 were the same, 75 different, 45 missing and 6 had been removed on purpose. The skeptics refuted 5 verdicts and left 14 as uncertain. The missing ones became a list of 25 entries by priority, and 14 were done the same day, including keyboard shortcuts, the mobile player panels and the link to a moment in the match.",
      es: "De las 225 funcionalidades, 99 estaban iguales, 75 diferentes, 45 en falta y 6 se habían quitado a propósito. Los escépticos refutaron 5 veredictos y dejaron 14 como inciertos. Las faltas se volvieron una lista de 25 entradas por importancia, y el mismo día 14 ya estaban hechas, como los atajos de teclado, los paneles en el celular y el enlace a un momento de la partida.",
    },
    lessons: {
      pt: [
        "Exija arquivo e linha; sem evidência, o agente só opina.",
        "Coloque um agente para refutar o outro antes de confiar na lista.",
        "Separe falta de escolha: diferença decidida de propósito não é bug.",
      ],
      en: [
        "Require file and line; without evidence, the agent is just giving an opinion.",
        "Have one agent try to refute another before trusting the list.",
        "Tell gaps apart from choices: a difference made on purpose isn't a bug.",
      ],
      es: [
        "Exige archivo y línea; sin evidencia, el agente solo opina.",
        "Pon a un agente a refutar a otro antes de confiar en la lista.",
        "Separa falta de elección: una diferencia decidida a propósito no es un bug.",
      ],
    },
    metrics: [
      {
        value: "225",
        label: {
          pt: "funcionalidades do viewer antigo conferidas no novo",
          en: "old viewer features checked against the new one",
          es: "funcionalidades del viewer antiguo comprobadas en el nuevo",
        },
      },
      {
        value: "45",
        label: {
          pt: "funcionalidades em falta no viewer novo",
          en: "features missing from the new viewer",
          es: "funcionalidades que faltaban en el viewer nuevo",
        },
      },
    ],
  },
  {
    slug: "tres-apps-uma-conta",
    project: "daisy",
    publishedAt: "2027-01-13",
    addedAt: "2026-12-01",
    stack: ["Next.js", "PostgreSQL", "Bun"],
    title: {
      pt: "Três apps, três logins, uma conta",
      en: "Three apps, three logins, one account",
      es: "Tres apps, tres logins, una cuenta",
    },
    summary: {
      pt: "Uma auditoria de segurança gerou 116 achados em três apps de um assistente de IA para a construção civil. Os mais graves nasciam da ponte entre os três logins, e a correção de raiz foi juntar tudo numa conta só.",
      en: "A security audit produced 116 findings across the three apps of an AI assistant for the construction industry. The worst ones came from the bridge between the three logins, and the root fix was merging everything into a single account.",
      es: "Una auditoría de seguridad generó 116 hallazgos en las tres apps de un asistente de IA para la construcción. Los más graves nacían del puente entre los tres logins, y la corrección de raíz fue juntarlo todo en una sola cuenta.",
    },
    problem: {
      pt: "O produto vivia em três apps Next.js separados: o assistente, o painel de conta e uma comunidade. Eram três logins, três tabelas de usuários e três formatos de hash de senha, ligados por uma ponte de tokens de serviço e cookie partilhado. Agrupados por causa, os 116 achados viraram 30 problemas, 5 deles críticos. Dois críticos nasciam da ponte: ela achava a conta por um contacto que ninguém tinha verificado.",
      en: "The product lived in three separate Next.js apps: the assistant, the account panel and a community. That meant three logins, three user tables and three password hash formats, tied together by a bridge of service tokens and a shared cookie. Grouped by cause, the 116 findings became 30 problems, 5 of them critical. Two critical ones came from the bridge: it found the account through a contact nobody had verified.",
      es: "El producto vivía en tres apps Next.js separadas: el asistente, el panel de cuenta y una comunidad. Eran tres logins, tres tablas de usuarios y tres formatos de hash de contraseña, unidos por un puente de tokens de servicio y una cookie compartida. Agrupados por causa, los 116 hallazgos se volvieron 30 problemas, 5 de ellos críticos. Dos críticos nacían del puente: encontraba la cuenta por un contacto que nadie había verificado.",
    },
    decision: {
      pt: "Primeiro fechei os problemas onde estavam: 28 no código, e os outros 2 eram ajustes de servidor. Depois ataquei a raiz: um app só, com um login, um cookie de sessão e um deploy. Fiz por fases, cada uma com testes, cópia antes de publicar e o caminho de volta escrito. As contas antigas só foram ligadas à conta central com prova, e cada correção da auditoria mudou de lugar junto com os testes dela.",
      en: "First I closed the problems where they were: 28 in code, while the other 2 were server settings. Then I went after the root: one app, with one login, one session cookie and one deploy. I did it in phases, each with tests, a backup before publishing and a written way back. Old accounts were linked to the central account only with proof, and every audit fix moved together with its tests.",
      es: "Primero cerré los problemas donde estaban: 28 en el código, y los otros 2 eran ajustes del servidor. Después fui a la raíz: una sola app, con un login, una cookie de sesión y un deploy. Lo hice por fases, cada una con pruebas, copia antes de publicar y el camino de vuelta escrito. Las cuentas antiguas solo se vincularon a la cuenta central con prueba, y cada corrección de la auditoría cambió de lugar junto con sus pruebas.",
    },
    outcome: {
      pt: "Em 22/10 a conta única entrou em produção: uma conta e uma senha para o assistente, a comunidade e o painel. As pontes saíram do código no mesmo dia e da produção depois de duas semanas sem nenhuma sessão antiga em uso. O caminho que gerava os críticos de login deixou de existir.",
      en: "On October 22 the single account went live: one account and one password for the assistant, the community and the panel. The bridges left the code the same day, and left production after two weeks with no old session in use. The path that produced the critical login flaws no longer exists.",
      es: "El 22/10 la cuenta única entró en producción: una cuenta y una contraseña para el asistente, la comunidad y el panel. Los puentes salieron del código el mismo día y de producción después de dos semanas sin ninguna sesión antigua en uso. El camino que generaba los críticos de login dejó de existir.",
    },
    lessons: {
      pt: [
        "Agrupe os achados por causa, não por sintoma.",
        "Se vários furos nascem da mesma peça, tire a peça.",
        "Mude o código de lugar junto com os testes que provam a correção.",
      ],
      en: [
        "Group findings by cause, not by symptom.",
        "If several holes come from the same piece, remove the piece.",
        "Move code together with the tests that prove the fix.",
      ],
      es: [
        "Agrupa los hallazgos por causa, no por síntoma.",
        "Si varios agujeros nacen de la misma pieza, quita la pieza.",
        "Mueve el código junto con las pruebas que demuestran la corrección.",
      ],
    },
    metrics: [
      {
        value: "30",
        label: {
          pt: "problemas, consolidados de 116 achados",
          en: "problems, consolidated from 116 findings",
          es: "problemas, consolidados de 116 hallazgos",
        },
      },
      {
        value: "28/30",
        label: {
          pt: "corrigidos no código; os outros 2 eram de servidor",
          en: "fixed in code; the other 2 were server-side",
          es: "corregidos en el código; los otros 2 eran del servidor",
        },
      },
    ],
  },
  {
    slug: "dois-bugs-pequenos-de-seguranca",
    project: "daisy",
    publishedAt: "2027-03-03",
    addedAt: "2026-12-01",
    stack: ["TypeScript", "Next.js", "bcrypt"],
    title: {
      pt: "Dois bugs pequenos de segurança",
      en: "Two small security bugs",
      es: "Dos bugs pequeños de seguridad",
    },
    summary: {
      pt: "Uma exportação em CSV que podia entregar uma fórmula a quem abrisse a planilha, e uma regra de senha que aceitava mais do que o bcrypt guarda. Nenhum dos dois derruba o sistema.",
      en: "A CSV export that could hand a formula to whoever opened the spreadsheet, and a password rule that accepted more than bcrypt keeps. Neither one brings the system down.",
      es: "Una exportación en CSV que podía entregar una fórmula a quien abriera la hoja de cálculo, y una regla de contraseña que aceptaba más de lo que bcrypt guarda. Ninguno de los dos tumba el sistema.",
    },
    problem: {
      pt: "O painel de administração exportava clientes em CSV, e o setor tinha acabado de passar a ser texto escrito pelo próprio cliente, como o nome já era. Texto que começa com certos caracteres vira fórmula quando a planilha abre o arquivo. Na mesma auditoria, a regra de senha nova aceitava 200 caracteres, mas o bcrypt da conta central só usa os primeiros 72 bytes. O resto de uma frase longa era ignorado sem aviso.",
      en: "The admin panel exported customers as CSV, and the sector field had just become text typed by the customer, like the name already was. Text that starts with certain characters turns into a formula when a spreadsheet opens the file. In the same audit, the new password rule accepted 200 characters, but the central account's bcrypt only uses the first 72 bytes. The rest of a long passphrase was silently ignored.",
      es: "El panel de administración exportaba clientes en CSV, y el sector acababa de pasar a ser texto escrito por el propio cliente, como ya lo era el nombre. Un texto que empieza con ciertos caracteres se vuelve fórmula cuando la hoja de cálculo abre el archivo. En la misma auditoría, la regla de contraseña nueva aceptaba 200 caracteres, pero el bcrypt de la cuenta central solo usa los primeros 72 bytes. El resto de una frase larga se ignoraba sin aviso.",
    },
    decision: {
      pt: "Toda célula de texto da exportação passou pela função que já protegia o extrato: se começa como fórmula, ganha um apóstrofo e a planilha mostra o texto como está. Os números, gerados pelo servidor, só são escapados. A senha passou a ter limite de 72 bytes em UTF-8, não de caracteres, porque letra com acento ocupa dois.",
      en: "Every text cell in the export now goes through the function that already protected the statement export: if it starts like a formula, it gets an apostrophe and the spreadsheet shows the text as is. Numbers, generated by the server, are only escaped. The password got a limit of 72 bytes in UTF-8, not characters, because an accented letter takes two.",
      es: "Toda celda de texto de la exportación pasa por la función que ya protegía el extracto: si empieza como fórmula, recibe un apóstrofo y la hoja de cálculo muestra el texto tal cual. Los números, generados por el servidor, solo se escapan. La contraseña pasó a tener un límite de 72 bytes en UTF-8, no de caracteres, porque una letra con acento ocupa dos.",
    },
    outcome: {
      pt: "A correção do CSV veio 45 minutos depois da mudança que abriu a brecha, antes da publicação seguinte. O teste da senha cobre 72 bytes, 73 bytes e uma senha com acentos que estoura o limite com só 39 caracteres.",
      en: "The CSV fix came 45 minutes after the change that opened the gap, before the next release. The password test covers 72 bytes, 73 bytes and an accented password that breaks the limit with only 39 characters.",
      es: "La corrección del CSV llegó 45 minutos después del cambio que abrió la brecha, antes de la siguiente publicación. La prueba de la contraseña cubre 72 bytes, 73 bytes y una contraseña con acentos que supera el límite con solo 39 caracteres.",
    },
    lessons: {
      pt: [
        "Texto do usuário que vai para uma planilha é entrada hostil.",
        "Quando um campo muda de origem, revise todos os lugares para onde ele vai.",
        "Limite em bytes quando o outro lado conta bytes.",
      ],
      en: [
        "User text that ends up in a spreadsheet is hostile input.",
        "When a field changes where it comes from, review everywhere it goes.",
        "Limit in bytes when the other side counts bytes.",
      ],
      es: [
        "El texto del usuario que termina en una hoja de cálculo es entrada hostil.",
        "Cuando un campo cambia de origen, revisa todos los lugares adonde va.",
        "Limita en bytes cuando el otro lado cuenta bytes.",
      ],
    },
    metrics: [
      {
        value: "72 bytes",
        label: {
          pt: "limite real do bcrypt, antes 200 caracteres",
          en: "bcrypt's real limit, down from 200 characters",
          es: "límite real de bcrypt, antes 200 caracteres",
        },
      },
      {
        value: "45 min",
        label: {
          pt: "entre a brecha no CSV e a correção",
          en: "between the CSV gap and the fix",
          es: "entre la brecha en el CSV y la corrección",
        },
      },
    ],
  },
  {
    slug: "o-admin-que-falhava-em-silencio",
    project: "db-connect",
    publishedAt: "2027-02-22",
    addedAt: "2026-12-01",
    stack: ["Supabase", "PostgreSQL", "RLS"],
    title: {
      pt: "O admin que falhava em silêncio",
      en: "The admin that failed silently",
      es: "El admin que fallaba en silencio",
    },
    summary: {
      pt: "O painel de administração não dava erro. Só não fazia nada, porque a política de RLS nunca reconhecia o admin.",
      en: "The admin panel never threw an error. It just did nothing, because the RLS policy never recognized the admin.",
      es: "El panel de administración no daba error. Simplemente no hacía nada, porque la política de RLS nunca reconocía al admin.",
    },
    problem: {
      pt: "Num app que liga profissionais da construção a empresas em Portugal, a revisão antes da produção achou o admin mudo: as operações sobre planos, assinaturas e pagamentos voltavam com zero linhas e nenhuma mensagem. A política comparava auth.jwt() ->> 'role' com 'admin'. No Supabase, esse claim é o papel do banco, e para usuário logado é sempre 'authenticated'. A condição nunca era verdadeira, e RLS não reclama: filtra.",
      en: "In an app that connects construction professionals with companies in Portugal, the pre-production review found the admin mute: operations on plans, subscriptions and payments came back with zero rows and no message. The policy compared auth.jwt() ->> 'role' with 'admin'. In Supabase that claim is the database role, and for a logged-in user it is always 'authenticated'. The condition was never true, and RLS doesn't complain: it filters.",
      es: "En una app que conecta profesionales de la construcción con empresas en Portugal, la revisión antes de producción encontró al admin mudo: las operaciones sobre planes, suscripciones y pagos volvían con cero filas y ningún mensaje. La política comparaba auth.jwt() ->> 'role' con 'admin'. En Supabase ese claim es el rol de la base de datos, y para un usuario con sesión es siempre 'authenticated'. La condición nunca era verdadera, y RLS no se queja: filtra.",
    },
    decision: {
      pt: "Troquei a checagem por is_admin(), que lê o papel em app_metadata, um campo que o usuário não edita. Na mesma migration criei as políticas de admin que faltavam em trabalhos, candidaturas e visitas, todas permissivas para não tirar acesso de ninguém. O bloqueio no chat tinha um parente desse bug: a checagem rodava sob a RLS de quem enviava, que não enxerga a linha de bloqueio do outro. Resolvi com uma função SECURITY DEFINER que só responde se a conversa está bloqueada.",
      en: "I replaced the check with is_admin(), which reads the role from app_metadata, a field users can't edit. In the same migration I added the missing admin policies on jobs, applications and profile visits, all permissive so no one loses access. Chat blocking had a cousin of this bug: the check ran under the sender's RLS, which can't see the other person's block row. I fixed it with a SECURITY DEFINER function that only answers whether the conversation is blocked.",
      es: "Cambié la comprobación por is_admin(), que lee el rol en app_metadata, un campo que el usuario no edita. En la misma migration creé las políticas de admin que faltaban en trabajos, candidaturas y visitas, todas permisivas para no quitarle acceso a nadie. El bloqueo del chat tenía un pariente de este bug: la comprobación corría bajo la RLS de quien enviaba, que no ve la fila de bloqueo del otro. Lo resolví con una función SECURITY DEFINER que solo responde si la conversación está bloqueada.",
    },
    outcome: {
      pt: "Os painéis passaram a ler e alterar os dados reais, e a mensagem para uma conversa bloqueada é recusada no INSERT. O login do admin e as rotas da API também passaram a exigir o papel de admin. Nos dois bugs, nenhuma exceção tinha aparecido antes.",
      en: "The dashboards now read and change the real data, and a message to a blocked conversation is rejected on INSERT. The admin login and the API routes now require the admin role too. In both bugs, no exception had ever shown up.",
      es: "Los paneles pasaron a leer y modificar los datos reales, y el mensaje a una conversación bloqueada se rechaza en el INSERT. El login del admin y las rutas de la API también pasaron a exigir el rol de admin. En los dos bugs, nunca había aparecido ninguna excepción.",
    },
    lessons: {
      pt: [
        "Em autorização, o bug mais difícil é a lista vazia com status 200.",
        "Teste a política com o papel real, nunca só como superusuário.",
        "SECURITY DEFINER pequena: devolva só um booleano e fixe o search_path.",
      ],
      en: [
        "In authorization, the hardest bug is the empty list with status 200.",
        "Test the policy with the real role, never only as a superuser.",
        "Keep SECURITY DEFINER small: return only a boolean and pin the search_path.",
      ],
      es: [
        "En autorización, el bug más difícil es la lista vacía con status 200.",
        "Prueba la política con el rol real, nunca solo como superusuario.",
        "SECURITY DEFINER pequeña: devuelve solo un booleano y fija el search_path.",
      ],
    },
    metrics: [
      {
        value: "0",
        label: {
          pt: "linhas devolvidas ao admin, sem nenhum erro",
          en: "rows returned to the admin, with no error",
          es: "filas devueltas al admin, sin ningún error",
        },
      },
      {
        value: "6",
        label: {
          pt: "tabelas com política de admin via is_admin()",
          en: "tables with an admin policy through is_admin()",
          es: "tablas con política de admin vía is_admin()",
        },
      },
    ],
  },
  {
    slug: "a-landing-de-7-9-mb",
    project: "db-store",
    publishedAt: "2027-01-25",
    addedAt: "2026-12-01",
    stack: ["Next.js", "three.js", "gltf-transform"],
    title: {
      pt: "A landing de 7,9 MB",
      en: "The 7.9 MB landing page",
      es: "La landing de 7,9 MB",
    },
    summary: {
      pt: "A página de entrada de uma plataforma de sorteios pesava 7,9 MB e tirava 49 no Lighthouse mobile. Saiu com 811 KB e 87.",
      en: "The landing page of a raffle platform weighed 7.9 MB and scored 49 on Lighthouse mobile. It came out at 811 KB and 87.",
      es: "La página de entrada de una plataforma de sorteos pesaba 7,9 MB y sacaba 49 en Lighthouse mobile. Salió con 811 KB y 87.",
    },
    problem: {
      pt: "O gargalo era o hero 3D. Ele baixava modelos GLB de até 4,2 MB, um HDRI de 1,5 MB de um servidor externo e o three.js inteiro, que custava uns 2 s de script no celular. O TBT chegava a 850 ms e o LCP a 9,7 s.",
      en: "The bottleneck was the 3D hero. It downloaded GLB models of up to 4.2 MB, a 1.5 MB HDRI from an external server and all of three.js, which cost about 2 s of script on a phone. TBT reached 850 ms and LCP 9.7 s.",
      es: "El cuello de botella era el hero 3D. Descargaba modelos GLB de hasta 4,2 MB, un HDRI de 1,5 MB de un servidor externo y todo three.js, que costaba unos 2 s de script en el móvil. El TBT llegaba a 850 ms y el LCP a 9,7 s.",
    },
    decision: {
      pt: "Recomprimi os modelos com gltf-transform, com meshopt e texturas WebP de 1024 px. Troquei o HDRI baixado por um ambiente gerado no próprio navegador. O hero passou a mostrar uma imagem pré-renderizada da mesma cena: no celular ela é o visual final, e no desktop o canvas só monta depois, quando o navegador fica ocioso.",
      en: "I recompressed the models with gltf-transform, using meshopt and 1024 px WebP textures. I replaced the downloaded HDRI with an environment generated in the browser itself. The hero now shows a pre-rendered image of the same scene: on phones it is the final look, and on desktop the canvas only mounts later, once the browser is idle.",
      es: "Recomprimí los modelos con gltf-transform, con meshopt y texturas WebP de 1024 px. Cambié el HDRI descargado por un entorno generado en el propio navegador. El hero pasó a mostrar una imagen prerenderizada de la misma escena: en el móvil es el aspecto final, y en el escritorio el canvas se monta después, cuando el navegador está libre.",
    },
    outcome: {
      pt: "Num build de produção, a landing caiu de 7,9 MB para 811 KB, o TBT de 850 para 10 ms e o Lighthouse mobile subiu de 49 para 87. No dia seguinte, o mesmo processo levou os emblemas 3D do perfil de 79 MB para 2,7 MB. O peso não era a malha, era textura, e virou um script para todo modelo novo.",
      en: "On a production build, the landing dropped from 7.9 MB to 811 KB, TBT from 850 to 10 ms, and Lighthouse mobile went from 49 to 87. The next day, the same process took the profile's 3D badges from 79 MB to 2.7 MB. The weight wasn't the mesh, it was texture, and it became a script for every new model.",
      es: "En un build de producción, la landing bajó de 7,9 MB a 811 KB, el TBT de 850 a 10 ms y Lighthouse mobile subió de 49 a 87. Al día siguiente, el mismo proceso llevó los emblemas 3D del perfil de 79 MB a 2,7 MB. El peso no era la malla, era textura, y se convirtió en un script para todo modelo nuevo.",
    },
    lessons: {
      pt: [
        "Num modelo 3D, olhe a textura antes da malha.",
        "O celular não precisa do mesmo hero que o desktop.",
        "Otimização que depende de lembrar flags vira script.",
      ],
      en: [
        "In a 3D model, check the texture before the mesh.",
        "Phones don't need the same hero as desktop.",
        "An optimization that depends on remembering flags should become a script.",
      ],
      es: [
        "En un modelo 3D, mira la textura antes que la malla.",
        "El móvil no necesita el mismo hero que el escritorio.",
        "Una optimización que depende de recordar flags debe ser un script.",
      ],
    },
    metrics: [
      {
        value: "87",
        label: {
          pt: "Lighthouse mobile, antes 49",
          en: "Lighthouse mobile, up from 49",
          es: "Lighthouse mobile, antes 49",
        },
      },
      {
        value: "811 KB",
        label: {
          pt: "peso da landing, antes 7,9 MB",
          en: "landing page weight, down from 7.9 MB",
          es: "peso de la landing, antes 7,9 MB",
        },
      },
    ],
  },
  {
    slug: "o-e-mail-que-parava-o-servidor",
    project: "elos-imobiliaria",
    publishedAt: "2027-02-24",
    addedAt: "2026-12-01",
    stack: ["Node.js", "TypeScript", "Vitest"],
    title: {
      pt: "O e-mail que parava o servidor",
      en: "The email that stopped the server",
      es: "El correo que paraba el servidor",
    },
    summary: {
      pt: "Um único e-mail de um desconhecido podia travar o painel de uma imobiliária para todos. O culpado era uma expressão regular de custo quadrático.",
      en: "A single email from a stranger could freeze a real estate agency's dashboard for everyone. The culprit was a regular expression with quadratic cost.",
      es: "Un solo correo de un desconocido podía congelar el panel de una inmobiliaria para todos. El culpable era una expresión regular de costo cuadrático.",
    },
    problem: {
      pt: "O workspace interno tira o HTML dos e-mails da caixa de entrada para mostrar o texto, a cada abertura da lista, num único processo Node. As expressões usadas faziam backtracking quando uma etiqueta ou um bloco não fechava. Com 64 KB de HTML hostil, a limpeza de um e-mail levava 3,5 s, e o servidor parava para todos os utilizadores. Bastava enviar o e-mail, sem conta no painel.",
      en: "The internal workspace strips the HTML from inbox emails to show the text, every time the list opens, in a single Node process. The expressions it used backtracked when a tag or a block was never closed. With 64 KB of hostile HTML, cleaning one email took 3.5 s, and the server stopped for every user. Sending the email was enough, no account needed.",
      es: "El workspace interno quita el HTML de los correos de la bandeja de entrada para mostrar el texto, cada vez que se abre la lista, en un único proceso Node. Las expresiones usadas hacían backtracking cuando una etiqueta o un bloque no se cerraba. Con 64 KB de HTML hostil, limpiar un correo tardaba 3,5 s, y el servidor se detenía para todos los usuarios. Bastaba enviar el correo, sin cuenta en el panel.",
    },
    decision: {
      pt: "Reescrevi as expressões para serem lineares: uma etiqueta não pode conter o início de outra, e um bloco sem fecho vai até ao fim, como faz o navegador. A expressão que valida endereços ganhou o teto de 254 caracteres do RFC 5321. Os testes passaram a medir tempo, com oito tipos de entrada hostil.",
      en: "I rewrote the expressions to be linear: a tag can't contain the start of another, and an unclosed block runs to the end, like the browser does. The expression that validates addresses got the 254-character cap from RFC 5321. The tests now measure time, with eight kinds of hostile input.",
      es: "Reescribí las expresiones para que fueran lineales: una etiqueta no puede contener el inicio de otra, y un bloque sin cierre llega hasta el final, como hace el navegador. La expresión que valida direcciones recibió el tope de 254 caracteres del RFC 5321. Las pruebas pasaron a medir tiempo, con ocho tipos de entrada hostil.",
    },
    outcome: {
      pt: "Os mesmos 64 KB hostis agora são lidos em menos de meio segundo, e o teste falha se isso mudar. De quebra, o texto de um script sem fecho deixou de vazar para a pré-visualização.",
      en: "The same 64 KB of hostile input is now read in under half a second, and the test fails if that changes. As a bonus, the text of an unclosed script no longer leaks into the preview.",
      es: "Los mismos 64 KB hostiles ahora se leen en menos de medio segundo, y la prueba falla si eso cambia. De paso, el texto de un script sin cierre dejó de filtrarse a la vista previa.",
    },
    lessons: {
      pt: [
        "Regex aplicada a texto de fora é superfície de ataque.",
        "Teste o tempo, não só o resultado.",
        "Ponha teto no tamanho de toda entrada externa.",
      ],
      en: [
        "A regex applied to outside text is attack surface.",
        "Test the time, not just the result.",
        "Cap the size of every external input.",
      ],
      es: [
        "Una regex aplicada a texto de fuera es superficie de ataque.",
        "Prueba el tiempo, no solo el resultado.",
        "Pon un tope al tamaño de toda entrada externa.",
      ],
    },
    metrics: [
      {
        value: "< 0,5 s",
        label: {
          pt: "para ler 64 KB hostis, antes 3,5 s",
          en: "to read 64 KB of hostile input, down from 3.5 s",
          es: "para leer 64 KB hostiles, antes 3,5 s",
        },
      },
      {
        value: "8",
        label: {
          pt: "tipos de entrada hostil nos testes de tempo",
          en: "kinds of hostile input in the timing tests",
          es: "tipos de entrada hostil en las pruebas de tiempo",
        },
      },
    ],
  },
  {
    slug: "dois-livros-caixa",
    project: "esplendido",
    publishedAt: "2027-02-03",
    addedAt: "2026-12-01",
    stack: ["NestJS", "Stripe Connect", "Next.js"],
    title: {
      pt: "Dois livros-caixa que não batiam",
      en: "Two ledgers that didn't match",
      es: "Dos libros de caja que no cuadraban",
    },
    summary: {
      pt: "O painel calculava quanto a plataforma devia aos profissionais pelo próprio registro de saques, mas o dinheiro se movia na Stripe. Fiz os dois livros se conferirem.",
      en: "The dashboard worked out how much the platform owed its professionals from its own payout records, but the money moved in Stripe. I made the two ledgers check each other.",
      es: "El panel calculaba cuánto debía la plataforma a los profesionales con su propio registro de retiros, pero el dinero se movía en Stripe. Hice que los dos libros se compararan.",
    },
    problem: {
      pt: "Num marketplace de limpezas em Portugal, cada saque vira uma transferência na Stripe e um registro marcado como pago no banco da aplicação. Entre os dois há uma janela de falha em cada sentido, e nenhuma dava erro. Se a transferência passa e o registro não grava, o painel mostra uma dívida maior que a real. Se o registro diz pago e a Stripe não tem a transferência, ou a reverteu, a dívida aparece menor, e o admin pode sacar uma comissão que é do profissional.",
      en: "In a cleaning marketplace in Portugal, each payout becomes a Stripe transfer and a record marked as paid in the app's database. There is a failure window in each direction between the two, and neither raised an error. If the transfer goes through and the record isn't saved, the dashboard shows a larger debt than the real one. If the record says paid and Stripe has no transfer, or reversed it, the debt looks smaller, and the admin may withdraw a commission that belongs to the professional.",
      es: "En un marketplace de limpiezas en Portugal, cada retiro se convierte en una transferencia en Stripe y un registro marcado como pagado en la base de datos de la aplicación. Entre los dos hay una ventana de fallo en cada sentido, y ninguna daba error. Si la transferencia pasa y el registro no se guarda, el panel muestra una deuda mayor que la real. Si el registro dice pagado y Stripe no tiene la transferencia, o la revirtió, la deuda parece menor, y el admin puede retirar una comisión que es del profesional.",
    },
    decision: {
      pt: "O vínculo é duplo de propósito: o registro guarda a referência da transferência e a transferência guarda a do registro, para o par se encontrar mesmo quando só um lado sobreviveu. A conciliação separa seis classes: par certo, valor diferente, pago sem transferência conhecida, pago à mão sem transferência, transferência sem registro pago e transferência sem origem na aplicação. A comparação é uma função pura, com um teste para cada modo de divergência.",
      en: "The link goes both ways on purpose: the record stores the transfer's reference and the transfer stores the record's, so the pair can be found even when only one side survived. Reconciliation sorts six classes: matching pair, different amount, paid with no known transfer, paid by hand with no transfer, transfer with no paid record, and transfer with no origin in the app. The comparison is a pure function, with one test per divergence mode.",
      es: "El vínculo es doble a propósito: el registro guarda la referencia de la transferencia y la transferencia guarda la del registro, para que el par se encuentre aunque solo un lado haya sobrevivido. La conciliación separa seis clases: par correcto, importe distinto, pagado sin transferencia conocida, pagado a mano sin transferencia, transferencia sin registro pagado y transferencia sin origen en la aplicación. La comparación es una función pura, con una prueba por cada modo de divergencia.",
    },
    outcome: {
      pt: "O número que decide se dá para sacar é quanto a dívida está subestimada. No backoffice, um botão confere com a Stripe e mostra que os livros batem certo ou quantas divergências há, com o aviso de não sacar antes de resolver. É por botão, e não a cada carregamento, porque cada conferência é uma leitura na Stripe.",
      en: "The number that decides whether a withdrawal is safe is how much the debt is understated. In the back office, a button checks against Stripe and shows either that the ledgers match or how many divergences there are, with a warning not to withdraw until they're resolved. It's a button, not on every page load, because each check is a read from Stripe.",
      es: "El número que decide si se puede retirar es cuánto está subestimada la deuda. En el backoffice, un botón compara con Stripe y muestra que los libros cuadran o cuántas divergencias hay, con el aviso de no retirar antes de resolverlas. Es un botón, y no en cada carga, porque cada comparación es una lectura en Stripe.",
    },
    lessons: {
      pt: [
        "Se o dinheiro vive em dois sistemas, você tem dois livros. Confira um contra o outro.",
        "Guarde o vínculo nos dois lados: o par precisa se achar mesmo quando um lado falhou.",
        "Classifique a divergência pelo risco. Dever a menos é mais perigoso que dever a mais.",
      ],
      en: [
        "If money lives in two systems, you have two ledgers. Check one against the other.",
        "Store the link on both sides: the pair must be findable even when one side failed.",
        "Rank divergences by risk. Understating a debt is more dangerous than overstating it.",
      ],
      es: [
        "Si el dinero vive en dos sistemas, tienes dos libros. Compara uno con el otro.",
        "Guarda el vínculo en los dos lados: el par tiene que encontrarse aunque un lado haya fallado.",
        "Clasifica la divergencia por riesgo. Deber de menos es más peligroso que deber de más.",
      ],
    },
    metrics: [
      {
        value: "6",
        label: {
          pt: "classes de divergência na conciliação",
          en: "divergence classes in reconciliation",
          es: "clases de divergencia en la conciliación",
        },
      },
      {
        value: "7",
        label: {
          pt: "testes na função de comparação",
          en: "tests on the comparison function",
          es: "pruebas en la función de comparación",
        },
      },
    ],
  },
  {
    slug: "sem-perfil-nao-e-sem-restricao",
    project: "esplendido",
    publishedAt: "2027-03-05",
    addedAt: "2026-12-01",
    stack: ["NestJS", "PostgreSQL", "TypeORM"],
    title: {
      pt: '"Sem perfil" não é "sem restrição"',
      en: '"No profile" doesn\'t mean "no restrictions"',
      es: '"Sin perfil" no es "sin restricción"',
    },
    summary: {
      pt: "Os filtros que decidiam quem podia aceitar um pedido tratavam a falta de perfil como falta de regra. Somado a uma aprovação que ninguém conferia, isso deixava passar quem ainda não tinha sido verificado.",
      en: "The filters that decided who could accept a job treated a missing profile as a missing rule. Together with an approval nobody checked, that let through people who hadn't been vetted yet.",
      es: "Los filtros que decidían quién podía aceptar un pedido trataban la falta de perfil como falta de regla. Sumado a una aprobación que nadie comprobaba, eso dejaba pasar a quien aún no había sido verificado.",
    },
    problem: {
      pt: 'Num marketplace de limpezas em Portugal, o papel de profissional era dado no cadastro, antes da entrevista, da formação e do quiz. A busca de pedidos e o aceite conferiam só esse papel, nunca a aprovação. E os filtros de zona, raio, agenda, férias e medalha seguiam o padrão "campo é nulo OU condição": sem perfil, todas passavam ao mesmo tempo.',
      en: 'In a cleaning marketplace in Portugal, the professional role was granted at sign-up, before the interview, training and quiz. Job search and acceptance checked only that role, never the approval. And the zone, radius, schedule, holiday and badge filters followed the pattern "field is null OR condition": with no profile, all of them passed at once.',
      es: 'En un marketplace de limpiezas en Portugal, el rol de profesional se asignaba en el registro, antes de la entrevista, la formación y el quiz. La búsqueda de pedidos y la aceptación comprobaban solo ese rol, nunca la aprobación. Y los filtros de zona, radio, agenda, vacaciones y medalla seguían el patrón "campo es nulo O condición": sin perfil, todos pasaban a la vez.',
    },
    decision: {
      pt: 'As duas condições novas, aprovado e com perfil, são absolutas, sem o "é nulo OU". Três testes provam que a porta fecha para quem não foi aprovado, não fez o quiz ou não tem perfil, e que o aceite nunca chega ao banco. Na mesma leva fechei outras cinco falhas de uma auditoria com agentes, todas confirmadas no código antes de mexer, entre elas uma rota que devolvia dados pessoais de outros profissionais.',
      en: 'The two new conditions, approved and with a profile, are absolute, with no "is null OR". Three tests prove the door closes for anyone not approved, without the quiz or without a profile, and that acceptance never reaches the database. In the same batch I closed five other flaws from an audit run with agents, each one confirmed in the code before touching it, among them a route that returned other professionals\' personal data.',
      es: 'Las dos condiciones nuevas, aprobado y con perfil, son absolutas, sin el "es nulo O". Tres pruebas demuestran que la puerta se cierra para quien no fue aprobado, no hizo el quiz o no tiene perfil, y que la aceptación nunca llega a la base de datos. En la misma tanda cerré otros cinco fallos de una auditoría con agentes, todos confirmados en el código antes de tocar nada, entre ellos una ruta que devolvía datos personales de otros profesionales.',
    },
    outcome: {
      pt: "As seis falhas saíram corrigidas, três delas críticas, com 177 testes verdes. Três semanas depois, uma segunda rodada fechou o que tinha ficado anotado: a confirmação de pagamento passou a ser validada na Stripe em vez de confiar no cliente, e entrou o limite de tentativas por conta. Fechou com 354 testes verdes.",
      en: "All six flaws were fixed, three of them critical, with 177 tests green. Three weeks later, a second round closed what had been written down: payment confirmation became validated with Stripe instead of trusting the client, and a per-account attempt limit went in. It closed with 354 tests green.",
      es: "Los seis fallos quedaron corregidos, tres de ellos críticos, con 177 pruebas en verde. Tres semanas después, una segunda ronda cerró lo que había quedado anotado: la confirmación de pago pasó a validarse en Stripe en lugar de confiar en el cliente, y entró el límite de intentos por cuenta. Cerró con 354 pruebas en verde.",
    },
    lessons: {
      pt: [
        "NULL num filtro é uma regra de negócio. Escreva de propósito o que ele significa.",
        "O papel no token diz quem a pessoa é, não o que ela já pode fazer.",
        "Confirme cada achado da auditoria no código antes de corrigir.",
      ],
      en: [
        "NULL in a filter is a business rule. Decide on purpose what it means.",
        "The role in the token says who someone is, not what they're allowed to do yet.",
        "Confirm every audit finding in the code before fixing it.",
      ],
      es: [
        "NULL en un filtro es una regla de negocio. Decide a propósito qué significa.",
        "El rol en el token dice quién es la persona, no lo que ya puede hacer.",
        "Confirma cada hallazgo de la auditoría en el código antes de corregirlo.",
      ],
    },
    metrics: [
      {
        value: "6",
        label: {
          pt: "falhas fechadas numa leva",
          en: "flaws closed in one batch",
          es: "fallos cerrados en una tanda",
        },
      },
      {
        value: "3",
        label: {
          pt: "delas críticas",
          en: "of them critical",
          es: "de ellos críticos",
        },
      },
    ],
  },
  {
    slug: "herdar-um-sistema-em-producao",
    project: "esplendido",
    publishedAt: "2027-01-20",
    addedAt: "2026-12-01",
    stack: ["AWS App Runner", "NestJS", "TypeORM"],
    title: {
      pt: "Herdar um sistema em produção",
      en: "Inheriting a system in production",
      es: "Heredar un sistema en producción",
    },
    summary: {
      pt: "Nos meus primeiros dias num projeto herdado, todo deploy da API voltava atrás sozinho. A causa não estava no código novo.",
      en: "In my first days on an inherited project, every API deploy rolled itself back. The cause wasn't in the new code.",
      es: "En mis primeros días en un proyecto heredado, cada deploy de la API se revertía solo. La causa no estaba en el código nuevo.",
    },
    problem: {
      pt: "Era um marketplace de limpezas em Portugal com 5 repositórios: uma API NestJS, dois Next.js e dois apps Flutter, feitos por outra equipe. A senha do banco no cofre de segredos da AWS estava errada. E o schema de produção estava 18 migrations atrasado.",
      en: "It was a cleaning marketplace in Portugal with 5 repositories: a NestJS API, two Next.js apps and two Flutter apps, built by another team. The database password in the AWS secrets vault was wrong. And the production schema was 18 migrations behind.",
      es: "Era un marketplace de limpiezas en Portugal con 5 repositorios: una API NestJS, dos Next.js y dos apps Flutter, hechos por otro equipo. La contraseña de la base de datos en el almacén de secretos de AWS estaba mal. Y el schema de producción iba 18 migrations atrasado.",
    },
    decision: {
      pt: "Troquei a senha do banco, corrigi o segredo e apliquei as 18 migrations. Atualizei 11 segredos e troquei chaves vazadas por uma credencial que só acessa o S3. Os deploys voltaram a passar, mas faltava entender como o schema tinha ficado para trás.",
      en: "I rotated the database password, fixed the secret and applied the 18 migrations. I updated 11 secrets and replaced leaked keys with a credential that can only reach S3. Deploys passed again, but I still had to understand how the schema had fallen behind.",
      es: "Cambié la contraseña de la base de datos, corregí el secreto y apliqué las 18 migrations. Actualicé 11 secretos y cambié claves filtradas por una credencial que solo accede a S3. Los deploys volvieron a pasar, pero faltaba entender cómo el schema se había quedado atrás.",
    },
    outcome: {
      pt: "A resposta veio semanas depois, quando o problema voltou: o build empacotava a API inteira num único arquivo, e as migrations nunca iam no pacote enviado ao servidor. A API mandava rodá-las ao subir, não achava nenhuma e subia assim mesmo, então o deploy passava. Voltei ao build padrão do Nest, e as migrations passaram a chegar e rodar em cada deploy.",
      en: "The answer came weeks later, when the problem returned: the build bundled the whole API into a single file, and the migrations never made it into the package sent to the server. The API was told to run them on startup, found none and started anyway, so the deploy passed. I went back to Nest's standard build, and the migrations started arriving and running on every deploy.",
      es: "La respuesta llegó semanas después, cuando el problema volvió: el build empaquetaba toda la API en un único archivo, y las migrations nunca iban en el paquete enviado al servidor. La API tenía la orden de ejecutarlas al arrancar, no encontraba ninguna y arrancaba igual, así que el deploy pasaba. Volví al build estándar de Nest, y las migrations empezaron a llegar y ejecutarse en cada deploy.",
    },
    lessons: {
      pt: [
        "Ao assumir um sistema, comece pelo caminho até produção, não pelo código.",
        "Confira o estado real: versão do schema, segredos e variáveis.",
        '"O deploy passou" não prova que a mudança chegou inteira.',
      ],
      en: [
        "When you take over a system, start with the path to production, not the code.",
        "Check the real state: schema version, secrets and variables.",
        '"The deploy passed" doesn\'t prove the change arrived whole.',
      ],
      es: [
        "Al asumir un sistema, empieza por el camino hasta producción, no por el código.",
        "Comprueba el estado real: versión del schema, secretos y variables.",
        '"El deploy pasó" no prueba que el cambio llegó entero.',
      ],
    },
    metrics: [
      {
        value: "18",
        label: {
          pt: "migrations atrasadas em produção",
          en: "migrations behind in production",
          es: "migrations atrasadas en producción",
        },
      },
      {
        value: "11",
        label: {
          pt: "segredos atualizados",
          en: "secrets updated",
          es: "secretos actualizados",
        },
      },
    ],
  },
  {
    slug: "as-rejeicoes-da-apple",
    project: "esplendido",
    publishedAt: "2027-03-08",
    addedAt: "2026-12-01",
    stack: ["Flutter", "GitHub Actions", "NestJS"],
    title: {
      pt: "As rejeições da Apple",
      en: "Apple's rejections",
      es: "Los rechazos de Apple",
    },
    summary: {
      pt: "A Apple rejeitou o app porque as capturas de tela tinham a barra de status do Android. Foi só a primeira, e publicar deixou de depender da memória de alguém.",
      en: "Apple rejected the app because the screenshots had the Android status bar. It was only the first one, and publishing stopped depending on anyone's memory.",
      es: "Apple rechazó la app porque las capturas de pantalla tenían la barra de estado de Android. Fue solo el primero, y publicar dejó de depender de la memoria de alguien.",
    },
    problem: {
      pt: "Num marketplace de limpezas em Portugal, os dois apps Flutter voltaram da revisão mais de uma vez: capturas tiradas no emulador Android (2.3.10), capturas que começavam na tela de login (2.3.3) e eliminação de conta (5.1.1(v)). Cada envio é um ciclo de revisão, e cada ciclo custa dias. E publicar dependia de alguém lembrar de todos os passos.",
      en: "In a cleaning services marketplace in Portugal, both Flutter apps came back from review more than once: screenshots taken on the Android emulator (2.3.10), screenshots starting on the login screen (2.3.3) and account deletion (5.1.1(v)). Every submission is a review cycle, and every cycle costs days. And publishing depended on someone remembering every step.",
      es: "En un marketplace de limpiezas en Portugal, las dos apps Flutter volvieron de la revisión más de una vez: capturas tomadas en el emulador de Android (2.3.10), capturas que empezaban en la pantalla de inicio de sesión (2.3.3) y eliminación de cuenta (5.1.1(v)). Cada envío es un ciclo de revisión, y cada ciclo cuesta días. Y publicar dependía de que alguien recordara todos los pasos.",
    },
    decision: {
      pt: "Levei a loja para o GitHub Actions. As capturas saem de um iPhone simulado a partir do app real, o build assinado vai sozinho para o TestFlight e é distribuído por grupos, um workflow grava o vídeo de eliminação de conta que a revisão pede, e a publicação passa pela App Store Connect API, em modo seco por padrão. Para a 5.1.1(v), eliminar a conta passou a apagar os dados de verdade e a revogar o token do Sign in with Apple no mesmo momento.",
      en: "I moved the store into GitHub Actions. Screenshots come from a simulated iPhone running the real app, the signed build goes to TestFlight on its own and is distributed by groups, one workflow records the account deletion video that review asks for, and publishing goes through the App Store Connect API, in dry-run mode by default. For 5.1.1(v), deleting the account now really erases the data and revokes the Sign in with Apple token at the same moment.",
      es: "Llevé la tienda a GitHub Actions. Las capturas salen de un iPhone simulado con la app real, el build firmado va solo a TestFlight y se distribuye por grupos, un workflow graba el video de eliminación de cuenta que pide la revisión, y la publicación pasa por la App Store Connect API, en modo de prueba por defecto. Para la 5.1.1(v), eliminar la cuenta pasó a borrar los datos de verdad y a revocar el token de Sign in with Apple en el mismo momento.",
    },
    outcome: {
      pt: "Hoje são 12 workflows nos dois apps. A revogação falha em silêncio de propósito: sem configuração, sem rede, com recusa ou com exceção da Apple, ninguém deixa de conseguir eliminar a conta, e há teste para os quatro caminhos. Outra surpresa ficou registrada: os apps são só para iPhone e a Apple revisou num iPad. Ser só iPhone dispensa capturas de iPad, não dispensa funcionar nele.",
      en: "Today there are 12 workflows across both apps. Revocation fails silently on purpose: with no configuration, no network, a refusal or an exception from Apple, nobody loses the ability to delete their account, and there's a test for each of the four paths. Another surprise was written down: the apps are iPhone only and Apple reviewed them on an iPad. Being iPhone only spares you iPad screenshots, not working on one.",
      es: "Hoy son 12 workflows entre las dos apps. La revocación falla en silencio a propósito: sin configuración, sin red, con un rechazo o con una excepción de Apple, nadie pierde la posibilidad de eliminar su cuenta, y hay una prueba para cada uno de los cuatro caminos. Otra sorpresa quedó registrada: las apps son solo para iPhone y Apple las revisó en un iPad. Ser solo para iPhone te ahorra las capturas de iPad, no que funcione en uno.",
    },
    lessons: {
      pt: [
        "A loja é parte do produto: trate a publicação como código.",
        "Publicar é irreversível. Rode em seco por padrão.",
        "Só iPhone não impede a revisão de abrir o app num iPad.",
      ],
      en: [
        "The store is part of the product: treat publishing as code.",
        "Publishing can't be undone. Make dry-run the default.",
        "iPhone only doesn't stop review from opening the app on an iPad.",
      ],
      es: [
        "La tienda es parte del producto: trata la publicación como código.",
        "Publicar es irreversible. Ejecuta en modo de prueba por defecto.",
        "Solo iPhone no impide que la revisión abra la app en un iPad.",
      ],
    },
    metrics: [
      {
        value: "12",
        label: {
          pt: "workflows de GitHub Actions nos dois apps",
          en: "GitHub Actions workflows across both apps",
          es: "workflows de GitHub Actions entre las dos apps",
        },
      },
      {
        value: "4",
        label: {
          pt: "caminhos de falha da Apple testados na eliminação",
          en: "Apple failure paths tested on deletion",
          es: "caminos de fallo de Apple probados en la eliminación",
        },
      },
    ],
  },
  {
    slug: "pedidos-invisiveis-por-uma-hora",
    project: "esplendido",
    publishedAt: "2027-02-17",
    addedAt: "2026-12-01",
    stack: ["PostgreSQL", "TypeORM", "NestJS"],
    title: {
      pt: "Pedidos invisíveis por uma hora",
      en: "Orders invisible for an hour",
      es: "Pedidos invisibles durante una hora",
    },
    summary: {
      pt: "Todo pedido pago ficava invisível para os profissionais na primeira hora. A sessão do PostgreSQL estava num fuso e a aplicação noutro.",
      en: "Every paid order was invisible to professionals for its first hour. The PostgreSQL session was in one time zone and the application in another.",
      es: "Todo pedido pagado quedaba invisible para los profesionales durante su primera hora. La sesión de PostgreSQL estaba en un huso horario y la aplicación en otro.",
    },
    problem: {
      pt: "Num marketplace de limpezas em Portugal, o pedido pago existia no banco, mas nenhum profissional o via na lista. Uma hora depois, aparecia sozinho. O backend rodava no fuso de Dublin, uma hora à frente do UTC no verão, e gravava a hora em colunas timestamp sem fuso. A sessão do PostgreSQL lia esses valores como UTC, e para o banco o pedido só ficava disponível uma hora no futuro.",
      en: "In a cleaning services marketplace in Portugal, the paid order existed in the database, but no professional could see it in the list. An hour later, it showed up on its own. The backend ran on Dublin time, one hour ahead of UTC in summer, and stored times in timestamp columns without a time zone. The PostgreSQL session read those values as UTC, so to the database the order only became available one hour in the future.",
      es: "En un marketplace de limpiezas en Portugal, el pedido pagado existía en la base de datos, pero ningún profesional lo veía en la lista. Una hora después, aparecía solo. El backend corría con la hora de Dublín, una hora por delante de UTC en verano, y guardaba la hora en columnas timestamp sin huso horario. La sesión de PostgreSQL leía esos valores como UTC, y para la base de datos el pedido solo quedaba disponible una hora en el futuro.",
    },
    decision: {
      pt: "A pista era o próprio intervalo: uma hora exata quase nunca é carga ou rede. A correção foi fixar o fuso da sessão do banco em Europe/Dublin, que segue o mesmo relógio de Lisboa, na conexão da aplicação e na das migrations. No banco de produção, o mesmo fuso virou padrão, para cobrir conexões fora do ORM.",
      en: "The clue was the interval itself: an exact hour is almost never load or network. The fix was pinning the database session time zone to Europe/Dublin, which keeps the same clock as Lisbon, in the application connection and in the migrations connection. On the production database, the same time zone became the default, to cover connections outside the ORM.",
      es: "La pista era el propio intervalo: una hora exacta casi nunca es carga ni red. La corrección fue fijar el huso horario de la sesión de la base de datos en Europe/Dublin, que sigue el mismo reloj de Lisboa, en la conexión de la aplicación y en la de las migrations. En la base de datos de producción, el mismo huso pasó a ser el predeterminado, para cubrir conexiones fuera del ORM.",
    },
    outcome: {
      pt: "O pedido pago volta a aparecer na hora, conferido em produção numa sessão nova. Depois, no painel de administração, as datas também deixaram de seguir o fuso do computador de quem abre e passaram a ser mostradas em Europe/Lisbon.",
      en: "The paid order shows up right away again, checked in production on a fresh session. Later, in the admin panel, dates also stopped following the time zone of whoever opens it and are now shown in Europe/Lisbon.",
      es: "El pedido pagado vuelve a aparecer al momento, comprobado en producción en una sesión nueva. Después, en el panel de administración, las fechas también dejaron de seguir el huso horario del ordenador de quien lo abre y pasaron a mostrarse en Europe/Lisbon.",
    },
    lessons: {
      pt: [
        "Bug que some depois de um intervalo exato? Desconfie do relógio.",
        "Defina o fuso na conexão. Não confie no padrão do servidor.",
        "Prefira timestamptz: data sem fuso depende de quem lê.",
      ],
      en: [
        "A bug that goes away after an exact interval? Suspect the clock.",
        "Set the time zone on the connection. Don't trust the server default.",
        "Prefer timestamptz: a date without a time zone depends on who reads it.",
      ],
      es: [
        "¿Un bug que desaparece tras un intervalo exacto? Sospecha del reloj.",
        "Define el huso horario en la conexión. No confíes en el predeterminado del servidor.",
        "Prefiere timestamptz: una fecha sin huso horario depende de quién la lee.",
      ],
    },
    metrics: [
      {
        value: "1 h",
        label: {
          pt: "de atraso fixo em cada pedido pago",
          en: "fixed delay on every paid order",
          es: "de retraso fijo en cada pedido pagado",
        },
      },
      {
        value: "2",
        label: {
          pt: "camadas na correção: conexão e banco",
          en: "layers in the fix: connection and database",
          es: "capas en la corrección: conexión y base de datos",
        },
      },
    ],
  },
  {
    slug: "seis-semanas-sem-causa",
    project: "esplendido",
    publishedAt: "2027-01-27",
    addedAt: "2026-12-01",
    stack: ["NestJS", "Flutter", "Jest"],
    title: {
      pt: "Seis semanas sem causa",
      en: "Six weeks without a cause",
      es: "Seis semanas sin causa",
    },
    summary: {
      pt: "Uma pessoa ficou trancada fora do próprio app por seis semanas, e ninguém sabia por quê. O app e a API tinham deixado de concordar sobre o cadastro.",
      en: "A person was locked out of their own app for six weeks, and nobody knew why. The app and the API no longer agreed on how sign-up worked.",
      es: "Una persona quedó fuera de su propia app durante seis semanas, y nadie sabía por qué. La app y la API habían dejado de estar de acuerdo sobre el registro.",
    },
    problem: {
      pt: "A API passou a criar a conta, mandar um código por e-mail e só entregar a sessão depois da confirmação. A mudança do app que acompanhava isso ficou num ramo e nunca entrou na main. O app esperava o token na resposta e quebrava com a conta já criada. Daí em diante, cadastrar de novo dava 409, entrar dava 403 por e-mail não confirmado, e a tela mostrava um erro genérico. Numa auditoria de fecho, vi que isso valia para todo cliente novo.",
      en: "The API started creating the account, emailing a code and only handing over the session after confirmation. The app change that went with it stayed on a branch and never reached main. The app expected the token in the response and crashed with the account already created. From then on, signing up again returned 409, logging in returned 403 for an unconfirmed email, and the screen showed a generic error. In a closing audit, I found this hit every new customer.",
      es: "La API pasó a crear la cuenta, enviar un código por e-mail y entregar la sesión solo después de la confirmación. El cambio de la app que acompañaba eso quedó en una rama y nunca entró en main. La app esperaba el token en la respuesta y fallaba con la cuenta ya creada. A partir de ahí, registrarse de nuevo daba 409, iniciar sesión daba 403 por e-mail sin confirmar, y la pantalla mostraba un error genérico. En una auditoría de cierre, vi que eso afectaba a todo cliente nuevo.",
    },
    decision: {
      pt: "No app, levei para a main a tela do código, o reenvio e o login recusado abrindo a mesma tela. Na API, a correção óbvia era deixar cadastrar de novo quem não confirmou. Mas se o segundo cadastro trocasse a senha, alguém poderia registrar o e-mail de outra pessoa e entrar depois que ela confirmasse. Então a API só reenvia o código, que vai para a caixa do dono do e-mail, sem tocar em senha, perfil ou nome.",
      en: "In the app, I brought the code screen, the resend and the rejected login opening that same screen into main. In the API, the obvious fix was letting unconfirmed users sign up again. But if the second sign-up changed the password, someone could register another person's email and get in after that person confirmed. So the API only resends the code, which goes to the email owner's inbox, without touching password, profile or name.",
      es: "En la app, llevé a main la pantalla del código, el reenvío y el inicio de sesión rechazado abriendo esa misma pantalla. En la API, la corrección obvia era dejar que quien no confirmó se registrara de nuevo. Pero si el segundo registro cambiaba la contraseña, alguien podría registrar el e-mail de otra persona y entrar después de que ella confirmara. Así que la API solo reenvía el código, que va al buzón del dueño del e-mail, sin tocar contraseña, perfil ni nombre.",
    },
    outcome: {
      pt: "Quem ficou a meio segue para a tela do código e termina o cadastro. Três testes garantem que a senha fica intacta, que não nasce perfil novo e que o nome não é reescrito, e conferi que os três falham contra o código anterior. Conta já confirmada continua a dar 409.",
      en: "Anyone stuck halfway goes to the code screen and finishes signing up. Three tests guarantee the password stays intact, no new profile is created and the name isn't rewritten, and I checked that all three fail against the previous code. An already confirmed account still returns 409.",
      es: "Quien quedó a medias pasa a la pantalla del código y termina el registro. Tres pruebas garantizan que la contraseña queda intacta, que no se crea un perfil nuevo y que el nombre no se reescribe, y comprobé que las tres fallan contra el código anterior. Una cuenta ya confirmada sigue dando 409.",
    },
    lessons: {
      pt: [
        "Mudança de contrato na API quebra quem você não está olhando.",
        "A correção rápida de um bug pode abrir outro bem pior.",
        "Teste de segurança só vale se falhar contra o código antigo.",
      ],
      en: [
        "An API contract change breaks whoever you're not watching.",
        "The quick fix for one bug can open a much worse one.",
        "A security test only counts if it fails against the old code.",
      ],
      es: [
        "Un cambio de contrato en la API rompe a quien no estás mirando.",
        "La corrección rápida de un bug puede abrir otro mucho peor.",
        "Una prueba de seguridad solo vale si falla contra el código antiguo.",
      ],
    },
    metrics: [
      {
        value: "3",
        label: {
          pt: "testes que protegem a conta do dono do e-mail",
          en: "tests protecting the email owner's account",
          es: "pruebas que protegen la cuenta del dueño del e-mail",
        },
      },
      {
        value: "972",
        label: {
          pt: "testes da API passando depois da correção",
          en: "API tests passing after the fix",
          es: "pruebas de la API pasando después de la corrección",
        },
      },
    ],
  },
  {
    slug: "o-11-visitante",
    project: "esplendido",
    publishedAt: "2027-03-10",
    addedAt: "2026-12-01",
    stack: ["NestJS", "Next.js", "PostgreSQL"],
    title: {
      pt: "O 11.º visitante",
      en: "The 11th visitor",
      es: "El visitante número 11",
    },
    summary: {
      pt: "O 11.º visitante do minuto levava erro 429 por causa dos outros dez. Para o limitador da API, todos os visitantes tinham o mesmo IP.",
      en: "The 11th visitor of the minute got a 429 error because of the other ten. To the API rate limiter, every visitor had the same IP.",
      es: "El visitante número 11 del minuto recibía un error 429 por culpa de los otros diez. Para el limitador de la API, todos los visitantes tenían la misma IP.",
    },
    problem: {
      pt: "O formulário de pedido de acesso do site chamava a API a partir do servidor do próprio site, não do navegador. O limitador contava 10 pedidos por minuto por IP, e o IP era sempre o do servidor. Numa campanha por convite, passar de dez num minuto é banal.",
      en: "The site's access request form called the API from the site's own server, not from the browser. The limiter allowed 10 requests per minute per IP, and the IP was always the server's. In an invite-only campaign, going past ten in a minute is ordinary.",
      es: "El formulario de solicitud de acceso del sitio llamaba a la API desde el servidor del propio sitio, no desde el navegador. El limitador contaba 10 solicitudes por minuto por IP, y la IP era siempre la del servidor. En una campaña por invitación, pasar de diez en un minuto es lo normal.",
    },
    decision: {
      pt: "Mandar o IP real do visitante no X-Forwarded-For não resolve: a API confia em um só salto de proxy de propósito, para ninguém forjar o cabeçalho e escapar do limitador. Confiar nele abriria essa porta em todos os endpoints. Subi a rota para 60 por minuto e mantive a proteção real onde já estava: um pedido pendente por e-mail, garantido por um índice único parcial no PostgreSQL.",
      en: "Sending the visitor's real IP in X-Forwarded-For doesn't work: the API trusts a single proxy hop on purpose, so nobody can forge the header and dodge the limiter. Trusting it would open that door on every endpoint. I raised the route to 60 per minute and kept the real protection where it already was: one pending request per email, enforced by a partial unique index in PostgreSQL.",
      es: "Enviar la IP real del visitante en X-Forwarded-For no lo resuelve: la API confía en un solo salto de proxy a propósito, para que nadie falsifique la cabecera y escape del limitador. Confiar en ella abriría esa puerta en todos los endpoints. Subí la ruta a 60 por minuto y mantuve la protección real donde ya estaba: una solicitud pendiente por e-mail, garantizada por un índice único parcial en PostgreSQL.",
    },
    outcome: {
      pt: "Um e-mail repetido devolve o pedido que já existe e não dispara outro e-mail. Na auditoria de fecho, as outras três rotas chamadas pelo servidor do site subiram de 20 para 60 pela mesma razão, com o porquê escrito ao lado de cada número. E o próprio site deixou de confiar num cabeçalho de IP que o cliente podia escrever e que contornava o seu limite.",
      en: "A repeated email returns the request that already exists and doesn't send another email. In the closing audit, the other three routes called by the site's server went from 20 to 60 for the same reason, with the why written next to each number. And the site itself stopped trusting an IP header the client could write, which got around its own limit.",
      es: "Un e-mail repetido devuelve la solicitud que ya existe y no envía otro e-mail. En la auditoría de cierre, las otras tres rutas llamadas por el servidor del sitio subieron de 20 a 60 por la misma razón, con el porqué escrito junto a cada número. Y el propio sitio dejó de confiar en una cabecera de IP que el cliente podía escribir y que eludía su límite.",
    },
    lessons: {
      pt: [
        "Quando o rate limit parece errado, pergunte que IP a API está vendo.",
        "O limite por IP segura o excesso. Quem impede o abuso é o banco.",
        "Escreva o porquê ao lado do número, senão alguém o baixa de novo.",
      ],
      en: [
        "When the rate limit looks wrong, ask which IP the API is seeing.",
        "A per-IP limit holds back excess. The database is what stops abuse.",
        "Write the why next to the number, or someone will lower it again.",
      ],
      es: [
        "Cuando el rate limit parece estar mal, pregunta qué IP está viendo la API.",
        "El límite por IP frena el exceso. Quien impide el abuso es la base de datos.",
        "Escribe el porqué junto al número, o alguien lo volverá a bajar.",
      ],
    },
    metrics: [
      {
        value: "60/min",
        label: {
          pt: "limite da rota, antes 10",
          en: "route limit, up from 10",
          es: "límite de la ruta, antes 10",
        },
      },
      {
        value: "1",
        label: {
          pt: "pedido pendente por e-mail, garantido pelo banco",
          en: "pending request per email, enforced by the database",
          es: "solicitud pendiente por e-mail, garantizada por la base de datos",
        },
      },
    ],
  },
]

export const cases: Case[] = parseCollection(caseSchema, {
  items: raw,
  source: "src/data/cases.ts",
}).sort((a, b) => a.publishedAt.localeCompare(b.publishedAt))

export function caseBySlug(slug: string): Case | undefined {
  return cases.find((item) => item.slug === slug)
}
