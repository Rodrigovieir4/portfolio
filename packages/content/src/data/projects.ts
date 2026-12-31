import { type Project, parseCollection, projectSchema } from "../schema"

/**
 * Projetos.
 *
 * Só produtos de cliente, pela DBC Software ou por freelance (os próprios e
 * acadêmicos saíram do site em 29/11, pedido do Rodrigo). Todos têm código
 * fechado, então o card marca isso e leva ao produto no ar quando existe, em
 * vez de exibir um botão de repositório que ninguém consegue abrir.
 *
 * Os números em `metrics` foram contados no próprio repositório com git e grep,
 * não estimados. Ao atualizar um projeto, recontar é melhor que arredondar.
 *
 * `featured: true` promove o projeto para a grade principal da home.
 */
const raw = [
  {
    slug: "esplendido",
    cover: "/projetos/esplendido/arte-v4.webp",
    video: "/projetos/esplendido/apresentacao.mp4",
    presentation: "/projetos/esplendido/apresentacao-completa.mp4",
    // Irlanda era só plano (o Rodrigo confirmou em 29/12).
    markets: ["PT"],
    name: "Esplêndido",
    gallery: [
      "/projetos/esplendido/galeria/01.webp",
      "/projetos/esplendido/galeria/02.webp",
      "/projetos/esplendido/galeria/03.webp",
      "/projetos/esplendido/galeria/04.webp",
      "/projetos/esplendido/galeria/05.webp",
      "/projetos/esplendido/galeria/06.webp",
      "/projetos/esplendido/galeria/07.webp",
      "/projetos/esplendido/galeria/08.webp",
      "/projetos/esplendido/galeria/09.webp",
      "/projetos/esplendido/galeria/10.webp",
      "/projetos/esplendido/galeria/11.webp",
      "/projetos/esplendido/galeria/12.webp",
      "/projetos/esplendido/galeria/13.webp",
      "/projetos/esplendido/galeria/14.webp",
      "/projetos/esplendido/galeria/15.webp",
    ],
    // Os prints de celular (02 a 12) juntos, três por quadro 16:10.
    frames: [
      "/projetos/esplendido/galeria/01.webp",
      "/projetos/esplendido/galeria/quadro-1.webp",
      "/projetos/esplendido/galeria/quadro-2.webp",
      "/projetos/esplendido/galeria/quadro-3.webp",
      "/projetos/esplendido/galeria/quadro-4.webp",
      "/projetos/esplendido/galeria/13.webp",
      "/projetos/esplendido/galeria/14.webp",
      "/projetos/esplendido/galeria/15.webp",
    ],
    year: "2026",
    start: "2026-07",
    end: null,
    client: "DBC Software",
    engagement: "dbc",
    status: "live",
    codeVisibility: "private",
    featured: true,
    accent: "signal",
    role: {
      pt: "Full Stack e infraestrutura",
      en: "Full Stack and infrastructure",
      es: "Full Stack e infraestructura",
    },
    summary: {
      pt: "Marketplace de serviços de limpeza operando em Portugal, com backend NestJS, dois apps Flutter e infraestrutura própria na AWS.",
      en: "A cleaning services marketplace operating in Portugal, with a NestJS backend, two Flutter apps and its own AWS infrastructure.",
      es: "Marketplace de servicios de limpieza operando en Portugal, con backend NestJS, dos apps Flutter e infraestructura propia en AWS.",
    },
    description: {
      pt: [
        "Assumi com outros dois desenvolvedores a manutenção de um sistema já em produção, distribuído em cinco repositórios: o backend NestJS, dois aplicativos Flutter para cliente e colaborador, o backoffice e a landing em Next.js.",
        "Restabeleci a produção na AWS depois de uma sequência de deploys em rollback. Eram duas causas: a senha do banco estava fora de sincronia com o cofre de segredos, e o schema tinha ficado dezoito migrations para trás. Rotacionei os segredos, apliquei as migrations e troquei chaves de acesso expostas por uma role restrita ao armazenamento. Os dois deploys seguintes concluíram.",
        "Também corrigi uma falha de fuso que mantinha pedidos invisíveis por uma hora, fixando a sessão do banco no fuso de Dublin. É o tipo de bug que não aparece em teste e só se manifesta com usuário real, no horário errado.",
      ],
      en: [
        "Together with two other developers I took over maintenance of a system already in production, spread across five repositories: the NestJS backend, two Flutter apps for customer and worker, the back office and the landing page in Next.js.",
        "I brought production on AWS back up after a run of rolled-back deploys. There were two causes: the database password was out of sync with the secrets vault, and the schema had fallen eighteen migrations behind. I rotated the secrets, applied the migrations and replaced exposed access keys with a role restricted to storage. The next two deploys went through.",
        "I also fixed a timezone bug that kept orders invisible for an hour, by pinning the database session to the Dublin timezone. That is the kind of bug tests never catch and only shows up with a real user, at the wrong time of day.",
      ],
      es: [
        "Asumí junto a otros dos desarrolladores el mantenimiento de un sistema ya en producción, repartido en cinco repositorios: el backend NestJS, dos aplicaciones Flutter para cliente y colaborador, el backoffice y la landing en Next.js.",
        "Restablecí la producción en AWS tras una serie de deploys en rollback. Eran dos causas: la contraseña de la base estaba desincronizada del gestor de secretos, y el esquema había quedado dieciocho migrations atrás. Roté los secretos, apliqué las migrations y cambié claves de acceso expuestas por un rol restringido al almacenamiento. Los dos deploys siguientes concluyeron.",
        "También corregí un fallo de huso horario que mantenía pedidos invisibles durante una hora, fijando la sesión de la base en el huso de Dublín. Es el tipo de bug que no aparece en pruebas y solo se manifiesta con usuario real, a la hora equivocada.",
      ],
    },
    highlights: {
      pt: [
        "Infraestrutura AWS em operação: App Runner, RDS PostgreSQL, S3 com URLs assinadas, Secrets Manager, ECR, IAM e VPC",
        "API REST de 42 controllers com praticamente todo endpoint documentado em Swagger",
        "Controle de acesso por papel aplicado em quase duzentos pontos da API",
        "Pagamento de marketplace com Stripe Connect, cobrindo dez eventos de webhook, do pagamento ao repasse",
      ],
      en: [
        "Live AWS infrastructure: App Runner, RDS PostgreSQL, S3 with signed URLs, Secrets Manager, ECR, IAM and VPC",
        "A 42-controller REST API with virtually every endpoint documented in Swagger",
        "Role-based access control applied at nearly two hundred points across the API",
        "Marketplace payments with Stripe Connect, covering ten webhook events from charge to payout",
      ],
      es: [
        "Infraestructura AWS en operación: App Runner, RDS PostgreSQL, S3 con URLs firmadas, Secrets Manager, ECR, IAM y VPC",
        "API REST de 42 controllers con prácticamente todo endpoint documentado en Swagger",
        "Control de acceso por rol aplicado en casi doscientos puntos de la API",
        "Pago de marketplace con Stripe Connect, cubriendo diez eventos de webhook, del cobro al pago",
      ],
    },
    metrics: [
      {
        value: "286",
        label: {
          pt: "Endpoints REST",
          en: "REST endpoints",
          es: "Endpoints REST",
        },
      },
      {
        value: "590",
        label: {
          pt: "Casos de teste",
          en: "Test cases",
          es: "Casos de prueba",
        },
      },
      {
        value: "50",
        label: {
          pt: "Entidades de domínio",
          en: "Domain entities",
          es: "Entidades de dominio",
        },
      },
      {
        value: "5",
        label: { pt: "Repositórios", en: "Repositories", es: "Repositorios" },
      },
    ],
    stack: [
      "TypeScript",
      "NestJS",
      "TypeORM",
      "PostgreSQL",
      "Next.js",
      "Flutter",
      "AWS",
      "Docker",
      "Stripe Connect",
    ],
    links: { demo: "https://esplendidoapp.com" },
  },

  {
    slug: "db-store",
    cover: "/projetos/db-store/arte-v15.webp",
    video: "/projetos/db-store/apresentacao.mp4",
    presentation: "/projetos/db-store/apresentacao-completa.mp4",
    gallery: [
      "/projetos/db-store/galeria/01.webp",
      "/projetos/db-store/galeria/02.webp",
      "/projetos/db-store/galeria/03.webp",
      "/projetos/db-store/galeria/04.webp",
      "/projetos/db-store/galeria/05.webp",
      "/projetos/db-store/galeria/06.webp",
      "/projetos/db-store/galeria/07.webp",
    ],
    markets: ["BR"],
    name: "DB Store",
    year: "2026",
    start: "2026-05",
    end: null,
    client: "DBC Software",
    // Freela que levou o Rodrigo à DBC (ele confirmou em 29/11).
    engagement: "freelance",
    status: "live",
    codeVisibility: "private",
    featured: true,
    accent: "plasma",
    role: {
      pt: "Full Stack, pagamentos e segurança",
      en: "Full Stack, payments and security",
      es: "Full Stack, pagos y seguridad",
    },
    summary: {
      pt: "Plataforma transacional de sorteios de skins, no ar com usuários reais, construída sobre um modelo de permissões dentro do próprio banco.",
      en: "A transactional raffle platform for game skins, live with real users, built on a permission model that lives inside the database itself.",
      es: "Plataforma transaccional de sorteos de skins, en vivo con usuarios reales, construida sobre un modelo de permisos dentro de la propia base de datos.",
    },
    description: {
      pt: [
        "Uma plataforma onde entra dinheiro de verdade. Isso muda a régua: cada confirmação de pagamento precisa chegar exatamente uma vez, nem zero nem duas, mesmo quando o gateway reenvia o mesmo evento.",
        "Integrei o pagamento por Pix de ponta a ponta. São três endpoints de webhook que tratam reentrega como situação normal, não como exceção: o processamento é idempotente e uma falha parcial devolve erro de propósito, para o gateway tentar de novo em vez de dar o pagamento por perdido.",
        "A autorização mora no banco, não só na aplicação. São dezenas de regras de acesso por linha cobrindo as tabelas sensíveis, e a lógica de negócio roda em funções do PostgreSQL chamadas por RPC. Encontrei e fechei uma permissão que expunha o ajuste de saldo administrativo, com auditoria do extrato confirmando que nunca tinha sido usada.",
      ],
      en: [
        "A platform where real money changes hands. That raises the bar: every payment confirmation has to arrive exactly once, not zero times and not twice, even when the gateway resends the same event.",
        "I integrated Pix payments end to end. Three webhook endpoints treat redelivery as normal rather than exceptional: processing is idempotent, and a partial failure returns an error on purpose so the gateway retries instead of writing the payment off.",
        "Authorization lives in the database, not only in the application. Dozens of row-level access rules cover the sensitive tables, and business logic runs in PostgreSQL functions called over RPC. I found and closed a permission that exposed administrative balance adjustment, with a ledger audit confirming it had never been used.",
      ],
      es: [
        "Una plataforma donde entra dinero real. Eso sube el listón: cada confirmación de pago tiene que llegar exactamente una vez, ni cero ni dos, incluso cuando la pasarela reenvía el mismo evento.",
        "Integré el pago por Pix de punta a punta. Son tres endpoints de webhook que tratan el reenvío como situación normal, no como excepción: el procesamiento es idempotente y un fallo parcial devuelve error a propósito, para que la pasarela reintente en vez de dar el pago por perdido.",
        "La autorización vive en la base de datos, no solo en la aplicación. Decenas de reglas de acceso por fila cubren las tablas sensibles, y la lógica de negocio corre en funciones de PostgreSQL llamadas por RPC. Encontré y cerré un permiso que exponía el ajuste de saldo administrativo, con auditoría del extracto confirmando que nunca se había usado.",
      ],
    },
    highlights: {
      pt: [
        "Pix pelo gateway EFI com três webhooks idempotentes, conciliação e reprocessamento automático",
        "Setenta e três regras de acesso por linha cobrindo sessenta e quatro tabelas",
        "Integração contínua que roda a suíte contra um PostgreSQL de verdade a cada pull request",
        "Falha de permissão no ajuste de saldo encontrada, corrigida e auditada",
      ],
      en: [
        "Pix via the EFI gateway with three idempotent webhooks, reconciliation and automatic reprocessing",
        "Seventy-three row-level access rules covering sixty-four tables",
        "Continuous integration that runs the suite against a real PostgreSQL on every pull request",
        "A permission flaw in balance adjustment found, fixed and audited",
      ],
      es: [
        "Pix por la pasarela EFI con tres webhooks idempotentes, conciliación y reprocesamiento automático",
        "Setenta y tres reglas de acceso por fila cubriendo sesenta y cuatro tablas",
        "Integración continua que corre la suite contra un PostgreSQL real en cada pull request",
        "Fallo de permiso en el ajuste de saldo encontrado, corregido y auditado",
      ],
    },
    metrics: [
      {
        value: "313",
        label: {
          pt: "Migrations de banco",
          en: "Database migrations",
          es: "Migrations de base",
        },
      },
      {
        value: "491",
        label: {
          pt: "Casos de teste",
          en: "Test cases",
          es: "Casos de prueba",
        },
      },
      {
        value: "145",
        label: { pt: "Rotas de API", en: "API routes", es: "Rutas de API" },
      },
      {
        value: "110",
        label: { pt: "Páginas", en: "Pages", es: "Páginas" },
      },
    ],
    stack: [
      "TypeScript",
      "Next.js",
      "React",
      "Supabase",
      "PostgreSQL",
      "Trigger.dev",
      "Pix (EFI)",
      "Vitest",
      "Turborepo",
    ],
    links: { demo: "https://www.dbstore.com.br" },
  },

  {
    slug: "db-connect",
    cover: "/projetos/db-connect/arte-v11.webp",
    video: "/projetos/db-connect/apresentacao.mp4",
    presentation: "/projetos/db-connect/apresentacao-completa.mp4",
    gallery: [
      "/projetos/db-connect/galeria/01.webp",
      "/projetos/db-connect/galeria/02.webp",
      "/projetos/db-connect/galeria/03.webp",
      "/projetos/db-connect/galeria/04.webp",
      "/projetos/db-connect/galeria/05.webp",
      "/projetos/db-connect/galeria/06.webp",
      "/projetos/db-connect/galeria/07.webp",
    ],
    // Três prints por quadro; o 07 ("Meus trabalhos") repetia a home.
    frames: [
      "/projetos/db-connect/galeria/quadro-1.webp",
      "/projetos/db-connect/galeria/quadro-2.webp",
    ],
    markets: ["EU"],
    name: "DB Connect",
    year: "2026",
    // Freela, antes da DBC: commits de 18/11/2025 a 05/06/2026, com o e-mail
    // pessoal (git do dbconnect, conferido em 29/12).
    start: "2025-11",
    end: "2026-06",
    client: "DBC Software",
    engagement: "freelance",
    status: "live",
    codeVisibility: "private",
    featured: true,
    accent: "ember",
    role: {
      pt: "Principal contribuidor, mobile e web",
      en: "Lead contributor, mobile and web",
      es: "Principal contribuidor, mobile y web",
    },
    summary: {
      pt: "Marketplace que conecta empreiteiros e empresas de construção civil, com app mobile e painel web compartilhando o mesmo monorepo.",
      en: "A marketplace connecting contractors and construction companies, with a mobile app and a web panel sharing the same monorepo.",
      es: "Marketplace que conecta contratistas y empresas de construcción, con app móvil y panel web compartiendo el mismo monorepo.",
    },
    description: {
      pt: [
        "O produto é um portfólio em formato de aplicativo: o empreiteiro publica os trabalhos que já fez, e a empresa busca por categoria, localização e modalidade de contratação.",
        "Construí o chat em tempo real com notificação dentro do app, o sistema de suporte e a verificação de perfis que virou o Selo DB, o sinal de confiança que a empresa procura antes de contratar alguém que nunca viu.",
        "Cuidei bastante dos fluxos de autenticação, que é onde marketplace perde usuário calado: reenvio de confirmação de e-mail, detecção de perda de conexão e recuperação de sessão. Um cadastro que falha em silêncio custa o usuário inteiro.",
      ],
      en: [
        "The product is a portfolio in app form: contractors publish the jobs they have done, and companies search by category, location and hiring model.",
        "I built the real-time chat with in-app notifications, the support system, and the profile verification that became the DB Seal, the trust signal a company looks for before hiring someone it has never met.",
        "I spent real effort on the authentication flows, which is where marketplaces lose users quietly: resending email confirmation, detecting dropped connections and restoring sessions. A signup that fails silently costs you the whole user.",
      ],
      es: [
        "El producto es un portafolio en formato de aplicación: el contratista publica los trabajos que ya hizo, y la empresa busca por categoría, ubicación y modalidad de contratación.",
        "Construí el chat en tiempo real con notificación dentro de la app, el sistema de soporte y la verificación de perfiles que se convirtió en el Sello DB, la señal de confianza que la empresa busca antes de contratar a alguien que nunca vio.",
        "Cuidé mucho los flujos de autenticación, que es donde un marketplace pierde usuarios en silencio: reenvío de confirmación de correo, detección de pérdida de conexión y recuperación de sesión. Un registro que falla en silencio cuesta el usuario entero.",
      ],
    },
    highlights: {
      pt: [
        "Chat em tempo real com notificação dentro do aplicativo",
        "Verificação de perfis publicada como Selo DB",
        "App Expo e painel Next.js no mesmo monorepo, com tipos compartilhados",
        "Fluxos de autenticação resilientes a queda de conexão e a e-mail não confirmado",
      ],
      en: [
        "Real-time chat with in-app notifications",
        "Profile verification shipped as the DB Seal",
        "An Expo app and a Next.js panel in one monorepo, with shared types",
        "Authentication flows resilient to dropped connections and unconfirmed email",
      ],
      es: [
        "Chat en tiempo real con notificación dentro de la aplicación",
        "Verificación de perfiles publicada como Sello DB",
        "App Expo y panel Next.js en el mismo monorepo, con tipos compartidos",
        "Flujos de autenticación resistentes a caída de conexión y a correo no confirmado",
      ],
    },
    metrics: [
      {
        value: "4",
        label: {
          pt: "Aplicações no monorepo",
          en: "Apps in the monorepo",
          es: "Apps en el monorepo",
        },
      },
      {
        value: "24",
        label: { pt: "Telas", en: "Screens", es: "Pantallas" },
      },
    ],
    stack: [
      "TypeScript",
      "React Native",
      "Expo",
      "Next.js",
      "Supabase",
      "Gluestack UI",
      "Turborepo",
    ],
    links: { demo: "https://www.dbconnect.pt" },
  },

  {
    slug: "daisy",
    cover: "/projetos/daisy/arte-v7.webp",
    markets: ["PT"],
    name: "Daisy",
    gallery: [
      "/projetos/daisy/01.webp",
      "/projetos/daisy/02.webp",
      "/projetos/daisy/03.webp",
    ],
    year: "2026",
    start: "2026-10",
    end: null,
    client: "DBC Software",
    engagement: "dbc",
    status: "live",
    codeVisibility: "private",
    accent: "plasma",
    role: {
      pt: "Desenvolvedor Full Stack, unificação e segurança",
      en: "Full Stack developer, unification and security",
      es: "Desarrollador Full Stack, unificación y seguridad",
    },
    summary: {
      pt: "Assistente de IA para empreiteiros de construção civil em Portugal, que juntou três produtos num só app.",
      en: "An AI assistant for construction contractors in Portugal that merged three products into a single app.",
      es: "Asistente de IA para contratistas de construcción en Portugal que unió tres productos en una sola app.",
    },
    description: {
      pt: [
        "A Daisy reúne num só lugar a conta do empreiteiro, o painel da empresa e a Comunidade DBC, que antes eram três produtos separados, cada um com seu login.",
        "Conduzi a unificação em fases: uma entrada única por e-mail ou telefone, a migração das contas em lotes e a importação da comunidade, com fórum, encontros, aulas e o assistente, sem tirar ninguém do ar.",
        "Também cuidei do painel de gestão (CRM em kanban, finanças, agenda e equipe de vendas) e do endurecimento de segurança: sessões revogáveis, CSP, cofre cifrado e proteção contra sequestro de número de WhatsApp.",
      ],
      en: [
        "Daisy brings together the contractor account, the company dashboard and the DBC Community, which used to be three separate products, each with its own login.",
        "I led the unification in phases: a single sign-in by email or phone, account migration in batches and the import of the community, with forum, meetups, lessons and the assistant, without taking anyone offline.",
        "I also worked on the management dashboard (kanban CRM, finance, calendar and sales team) and on security hardening: revocable sessions, CSP, an encrypted vault and protection against WhatsApp number hijacking.",
      ],
      es: [
        "Daisy reúne en un solo lugar la cuenta del contratista, el panel de la empresa y la Comunidad DBC, que antes eran tres productos separados, cada uno con su login.",
        "Conduje la unificación por fases: un acceso único por correo o teléfono, la migración de cuentas por lotes y la importación de la comunidad, con foro, encuentros, clases y el asistente, sin dejar a nadie fuera de línea.",
        "También trabajé en el panel de gestión (CRM en kanban, finanzas, agenda y equipo de ventas) y en el refuerzo de seguridad: sesiones revocables, CSP, una bóveda cifrada y protección contra el secuestro de número de WhatsApp.",
      ],
    },
    highlights: {
      pt: [
        "Três produtos unificados num só app, em fases e sem parada",
        "Entrada única por e-mail ou telefone e migração de contas em lotes",
        "CRM em kanban, finanças, agenda e equipe de vendas",
        "Sessões revogáveis, CSP, cofre cifrado e proteção do número de WhatsApp",
      ],
      en: [
        "Three products merged into one app, in phases and with no downtime",
        "Single sign-in by email or phone and batched account migration",
        "Kanban CRM, finance, calendar and sales team",
        "Revocable sessions, CSP, an encrypted vault and WhatsApp number protection",
      ],
      es: [
        "Tres productos unificados en una sola app, por fases y sin interrupción",
        "Acceso único por correo o teléfono y migración de cuentas por lotes",
        "CRM en kanban, finanzas, agenda y equipo de ventas",
        "Sesiones revocables, CSP, bóveda cifrada y protección del número de WhatsApp",
      ],
    },
    metrics: [
      {
        value: "3",
        label: {
          pt: "Produtos num só app",
          en: "Products in one app",
          es: "Productos en una sola app",
        },
      },
    ],
    stack: [
      "TypeScript",
      "Next.js",
      "React",
      "PostgreSQL",
      "Supabase",
      "Prisma",
      "Stripe",
      "Turborepo",
    ],
    links: { demo: "https://daisy.dbcsoftware.pt" },
  },

  {
    slug: "memoreba",
    cover: "/projetos/memoreba/arte-v6.webp",
    video: "/projetos/memoreba/apresentacao.mp4",
    presentation: "/projetos/memoreba/apresentacao-completa.mp4",
    gallery: [
      "/projetos/memoreba/galeria/01.webp",
      "/projetos/memoreba/galeria/02.webp",
      "/projetos/memoreba/galeria/03.webp",
      "/projetos/memoreba/galeria/04.webp",
      "/projetos/memoreba/galeria/05.webp",
      "/projetos/memoreba/galeria/06.webp",
      "/projetos/memoreba/galeria/07.webp",
      "/projetos/memoreba/galeria/08.webp",
      "/projetos/memoreba/galeria/09.webp",
      "/projetos/memoreba/galeria/10.webp",
    ],
    markets: ["BR"],
    name: "Memoreba",
    year: "2026",
    start: "2025-12",
    end: "2026-05",
    engagement: "freelance",
    status: "live",
    codeVisibility: "private",
    featured: false,
    accent: "cyan",
    role: {
      pt: "Full Stack, painel e segurança de conta",
      en: "Full Stack, admin panel and account security",
      es: "Full Stack, panel y seguridad de cuenta",
    },
    summary: {
      pt: "Plataforma de aprendizado adaptativo para concurseiros, com repetição espaçada e geração de conteúdo por IA sobre Cloudflare Workers.",
      en: "An adaptive learning platform for public-exam candidates, with spaced repetition and AI-generated content running on Cloudflare Workers.",
      es: "Plataforma de aprendizaje adaptativo para opositores, con repetición espaciada y generación de contenido por IA sobre Cloudflare Workers.",
    },
    description: {
      pt: [
        "A plataforma usa repetição espaçada para decidir quando cada conteúdo volta a aparecer, e gera exercícios de memorização a partir do material do edital.",
        "Trabalhei no painel administrativo, com foco na parte de conta e segurança: listagem de sessões conectadas com revogação e endurecimento do fluxo de troca de senha. Ver onde sua conta está aberta e poder derrubar uma sessão é o mínimo que uma plataforma paga deve oferecer.",
        "Também atuei nos pipelines de conteúdo gerado por IA, em acessibilidade e na tradução para português do Brasil, sempre em fluxo de pull request com revisão de código.",
      ],
      en: [
        "The platform uses spaced repetition to decide when each piece of content comes back, and generates memorisation exercises from the exam syllabus.",
        "I worked on the admin panel, focused on account and security: listing connected sessions with revocation, and hardening the password change flow. Seeing where your account is open and being able to kill a session is the minimum a paid platform owes its users.",
        "I also worked on the AI content pipelines, on accessibility, and on the Brazilian Portuguese translation, always through pull requests with code review.",
      ],
      es: [
        "La plataforma usa repetición espaciada para decidir cuándo cada contenido vuelve a aparecer, y genera ejercicios de memorización a partir del material del temario.",
        "Trabajé en el panel administrativo, centrado en cuenta y seguridad: listado de sesiones conectadas con revocación y endurecimiento del flujo de cambio de contraseña. Ver dónde está abierta tu cuenta y poder cerrar una sesión es lo mínimo que una plataforma de pago debe ofrecer.",
        "También trabajé en los pipelines de contenido generado por IA, en accesibilidad y en la traducción al portugués de Brasil, siempre en flujo de pull request con revisión de código.",
      ],
    },
    highlights: {
      pt: [
        "Sessões conectadas com revogação e troca de senha endurecida",
        "Pipelines de conteúdo gerado por IA sobre Cloudflare Workers",
        "Acessibilidade e internacionalização em português do Brasil",
        "Mais de cem entregas em base de cinco mil e quinhentos arquivos, com revisão de código",
      ],
      en: [
        "Connected sessions with revocation, and a hardened password change flow",
        "AI content pipelines running on Cloudflare Workers",
        "Accessibility and Brazilian Portuguese internationalisation",
        "Over a hundred deliveries in a 5,560-file codebase, under code review",
      ],
      es: [
        "Sesiones conectadas con revocación y cambio de contraseña endurecido",
        "Pipelines de contenido generado por IA sobre Cloudflare Workers",
        "Accesibilidad e internacionalización al portugués de Brasil",
        "Más de cien entregas en una base de 5.560 archivos, con revisión de código",
      ],
    },
    metrics: [
      {
        value: "5.560",
        label: {
          pt: "Arquivos na base",
          en: "Files in the codebase",
          es: "Archivos en la base",
        },
      },
      {
        value: "466",
        label: {
          pt: "Migrations de banco",
          en: "Database migrations",
          es: "Migrations de base",
        },
      },
    ],
    stack: [
      "TypeScript",
      "Next.js",
      "Cloudflare Workers",
      "Supabase",
      "PostgreSQL",
      "Trigger.dev",
      "Vitest",
    ],
    links: { demo: "https://memoreba.com.br" },
  },

  {
    slug: "cs2-cortex",
    cover: "/projetos/cs2-cortex/arte-v4.webp",
    video: "/projetos/cs2-cortex/apresentacao.mp4",
    presentation: "/projetos/cs2-cortex/apresentacao-completa.mp4",
    gallery: [
      "/projetos/cs2-cortex/galeria/01.webp",
      "/projetos/cs2-cortex/galeria/02.webp",
      "/projetos/cs2-cortex/galeria/03.webp",
      "/projetos/cs2-cortex/galeria/04.webp",
      "/projetos/cs2-cortex/galeria/05.webp",
      "/projetos/cs2-cortex/galeria/06.webp",
      "/projetos/cs2-cortex/galeria/07.webp",
      "/projetos/cs2-cortex/galeria/08.webp",
    ],
    markets: ["PT"],
    name: "CS2 Cortex",
    year: "2026",
    start: "2025-10",
    end: "2026-03",
    engagement: "freelance",
    status: "live",
    codeVisibility: "private",
    featured: false,
    accent: "plasma",
    role: {
      pt: "Frontend e produto",
      en: "Frontend and product",
      es: "Frontend y producto",
    },
    summary: {
      pt: "Plataforma de inteligência tática com IA para Counter-Strike 2, que transforma gravações de partida em análise de decisão.",
      en: "An AI tactical intelligence platform for Counter-Strike 2, turning match recordings into decision analysis.",
      es: "Plataforma de inteligencia táctica con IA para Counter-Strike 2, que convierte grabaciones de partida en análisis de decisión.",
    },
    description: {
      pt: [
        "O produto lê a gravação bruta de uma partida e devolve replay quadro a quadro, probabilidade de vitória e leitura das decisões tomadas. É meu primeiro cliente internacional, em Portugal.",
        "Construí os módulos de calendário e gestão de equipe, o cadastro de times e torneios e o fluxo de entrada de novos usuários, em Next.js com TypeScript em modo estrito.",
        "Foi também o primeiro projeto em que trabalhei sob integração contínua alheia: cada pull request passava por lint, build e uma auditoria automática de código morto e duplicação antes de poder ser aprovado.",
      ],
      en: [
        "The product reads a raw match recording and returns a frame-by-frame replay, win probability and a reading of the decisions taken. It was my first international client, in Portugal.",
        "I built the calendar and team management modules, the teams and tournaments records, and the onboarding flow, in Next.js with TypeScript in strict mode.",
        "It was also the first project where I worked under someone else’s continuous integration: every pull request went through lint, build and an automated dead-code and duplication audit before it could be approved.",
      ],
      es: [
        "El producto lee la grabación bruta de una partida y devuelve replay cuadro a cuadro, probabilidad de victoria y lectura de las decisiones tomadas. Fue mi primer cliente internacional, en Portugal.",
        "Construí los módulos de calendario y gestión de equipo, el registro de equipos y torneos y el flujo de entrada de nuevos usuarios, en Next.js con TypeScript en modo estricto.",
        "Fue también el primer proyecto en el que trabajé bajo integración continua ajena: cada pull request pasaba por lint, build y una auditoría automática de código muerto y duplicación antes de poder aprobarse.",
      ],
    },
    highlights: {
      pt: [
        "Módulos de calendário e gestão de equipe",
        "Cadastro de times e torneios e fluxo de entrada de novos usuários",
        "TypeScript em modo estrito, sob auditoria automática de código a cada pull request",
        "Primeiro cliente internacional, com rotina de daily e revisão de código",
      ],
      en: [
        "Calendar and team management modules",
        "Teams and tournaments records, and the new-user onboarding flow",
        "TypeScript in strict mode, under automated code audit on every pull request",
        "First international client, with daily stand-ups and code review",
      ],
      es: [
        "Módulos de calendario y gestión de equipo",
        "Registro de equipos y torneos y flujo de entrada de nuevos usuarios",
        "TypeScript en modo estricto, bajo auditoría automática de código en cada pull request",
        "Primer cliente internacional, con rutina de daily y revisión de código",
      ],
    },
    metrics: [
      {
        value: "2.848",
        label: {
          pt: "Arquivos na base",
          en: "Files in the codebase",
          es: "Archivos en la base",
        },
      },
      {
        value: "7",
        label: {
          pt: "Aplicações no monorepo",
          en: "Apps in the monorepo",
          es: "Apps en el monorepo",
        },
      },
    ],
    stack: ["TypeScript", "Next.js", "React", "Supabase", "Turborepo"],
    links: { demo: "https://cs2cortex.com" },
  },

  {
    slug: "elos-imobiliaria",
    cover: "/projetos/elos-imobiliaria/arte-v9.webp",
    video: "/projetos/elos-imobiliaria/apresentacao.mp4",
    presentation: "/projetos/elos-imobiliaria/apresentacao-completa.mp4",
    gallery: [
      "/projetos/elos-imobiliaria/galeria/01.webp",
      "/projetos/elos-imobiliaria/galeria/02.webp",
      "/projetos/elos-imobiliaria/galeria/03.webp",
      "/projetos/elos-imobiliaria/galeria/04.webp",
      "/projetos/elos-imobiliaria/galeria/05.webp",
      "/projetos/elos-imobiliaria/galeria/06.webp",
      "/projetos/elos-imobiliaria/galeria/07.webp",
      "/projetos/elos-imobiliaria/galeria/08.webp",
    ],
    markets: ["PT"],
    name: "ELOS Imobiliária",
    year: "2026",
    start: "2026-10",
    end: null,
    client: "ELOS Real Estate",
    // Pela DBC, como na home (corrigido em 29/12).
    engagement: "dbc",
    status: "wip",
    codeVisibility: "private",
    accent: "cyan",
    role: {
      pt: "Desenvolvedor Full Stack, painel e infraestrutura",
      en: "Full Stack developer, dashboard and infrastructure",
      es: "Desarrollador Full Stack, panel e infraestructura",
    },
    summary: {
      pt: "Site de imóveis e workspace interno de uma imobiliária em Portugal, com CRM, negócios, financeiro e comissões.",
      en: "Property website and internal workspace for a real estate agency in Portugal, with CRM, deals, finance and commissions.",
      es: "Sitio de inmuebles y espacio de trabajo interno de una inmobiliaria en Portugal, con CRM, negocios, finanzas y comisiones.",
    },
    description: {
      pt: [
        "A plataforma tem duas partes: o site público de imóveis e o workspace onde a equipe trabalha, com CRM, angariação, negócios, financeiro, agenda e relatórios.",
        "Comecei reorganizando o projeto em monorepo e dando base à infraestrutura: migrations com isolamento por cliente, script de migração idempotente, backup diário com retenção e validação no gateway contra alteração ou exclusão sem filtro.",
        "No produto, trabalhei no funil de leads, no financeiro e nas comissões, e no redesenho do painel. Antes de entregar, revisei 50 rotas em 12 tamanhos de tela, em tema claro e escuro, e fiz auditorias de segurança e de desempenho.",
      ],
      en: [
        "The platform has two parts: the public property website and the workspace where the team works, with CRM, listings, deals, finance, calendar and reports.",
        "I started by restructuring the project into a monorepo and laying the infrastructure groundwork: tenant-isolated migrations, an idempotent migration script, daily backups with retention, and gateway validation against unfiltered updates or deletes.",
        "On the product side, I worked on the lead funnel, finance and commissions, and the dashboard redesign. Before delivery, I reviewed 50 routes at 12 screen sizes, in light and dark themes, and ran security and performance audits.",
      ],
      es: [
        "La plataforma tiene dos partes: el sitio público de inmuebles y el espacio de trabajo del equipo, con CRM, captación, negocios, finanzas, agenda e informes.",
        "Empecé reorganizando el proyecto en un monorepo y sentando la base de infraestructura: migrations con aislamiento por cliente, script de migración idempotente, copia de seguridad diaria con retención y validación en el gateway contra cambios o borrados sin filtro.",
        "En el producto, trabajé en el embudo de leads, las finanzas y las comisiones, y en el rediseño del panel. Antes de entregar, revisé 50 rutas en 12 tamaños de pantalla, en tema claro y oscuro, e hice auditorías de seguridad y de rendimiento.",
      ],
    },
    highlights: {
      pt: [
        "Monorepo, migrations isoladas por cliente e backup diário",
        "Funil de leads, negócios, financeiro e comissões",
        "50 rotas revisadas em 12 tamanhos de tela",
        "Auditorias de segurança e de desempenho com correções",
      ],
      en: [
        "Monorepo, tenant-isolated migrations and daily backups",
        "Lead funnel, deals, finance and commissions",
        "50 routes reviewed at 12 screen sizes",
        "Security and performance audits with fixes",
      ],
      es: [
        "Monorepo, migrations aisladas por cliente y copia de seguridad diaria",
        "Embudo de leads, negocios, finanzas y comisiones",
        "50 rutas revisadas en 12 tamaños de pantalla",
        "Auditorías de seguridad y de rendimiento con correcciones",
      ],
    },
    metrics: [
      {
        value: "50",
        label: {
          pt: "Rotas revisadas em 12 tamanhos de tela",
          en: "Routes reviewed at 12 screen sizes",
          es: "Rutas revisadas en 12 tamaños de pantalla",
        },
      },
    ],
    stack: [
      "TypeScript",
      "Next.js",
      "React",
      "PostgreSQL",
      "Node.js",
      "Turborepo",
    ],
    links: {},
  },
]

export const projects: Project[] = parseCollection(projectSchema, {
  items: raw,
  source: "src/data/projects.ts",
})

export const featuredProjects = projects.filter((project) => project.featured)

/** Produtos de cliente, que é o que primeiro interessa a quem contrata. */
export const clientProjects = projects.filter(
  (project) =>
    project.engagement === "dbc" || project.engagement === "freelance",
)

/** Projetos próprios e acadêmicos, mostrados como origem da trajetória. */
export const personalProjects = projects.filter(
  (project) =>
    project.engagement === "proprio" || project.engagement === "academico",
)

export function projectBySlug(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug)
}
