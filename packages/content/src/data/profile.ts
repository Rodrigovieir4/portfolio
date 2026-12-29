import { type Profile, profileSchema } from "../schema"

/**
 * Identidade e contato.
 *
 * Este é o arquivo que quase nunca muda. Tudo que aparece no topo do site —
 * nome, frase de efeito, bio e redes — sai daqui.
 */
const raw = {
  name: "Rodrigo Vieira de Sousa",
  shortName: "Rodrigo Vieira",

  headline: {
    pt: "Desenvolvedor Full Stack",
    en: "Full Stack Developer",
    es: "Desarrollador Full Stack",
  },

  tagline: {
    pt: "Construo e opero produtos no ar no Brasil e em Portugal.",
    en: "I build and operate live products in Brazil and Portugal.",
    es: "Construyo y opero productos en producción en Brasil y Portugal.",
  },

  // Texto da página Sobre, aprovado pelo Rodrigo em 29/12.
  bio: {
    pt: [
      "Cuido de produtos com usuário e dinheiro de verdade do outro lado: o Esplêndido, marketplace de limpeza em Portugal; a DB Store, plataforma com Pix no Brasil; e a Daisy, assistente de IA para a construção civil. Participo do início ao fim: entender o problema, desenhar a solução, escrever o código, testar e colocar em produção.",
      "Meu foco é back-end e full stack em TypeScript, com Node.js, NestJS, Next.js e PostgreSQL. Gosto dos problemas em que um erro custa dinheiro ou confiança: pagamentos, controle de acesso, consistência de dados e desempenho de consultas.",
      "Antes da programação, fui atleta profissional por seis anos, no futebol e no Counter-Strike. Foi competindo que fiquei curioso pelo que rodava por baixo do jogo, e aprendi que constância vence talento solto. As duas carreiras se encontraram no CS2 Cortex, plataforma que transforma a gravação de uma partida em replay 3D e análise tática.",
    ],
    en: [
      "I look after products with real users and real money on the other side: Esplêndido, a cleaning marketplace in Portugal; DB Store, a platform with Pix payments in Brazil; and Daisy, an AI assistant for construction. I take part from start to finish: understanding the problem, designing the solution, writing the code, testing it and putting it into production.",
      "My focus is back-end and full stack in TypeScript, with Node.js, NestJS, Next.js and PostgreSQL. I like the problems where a mistake costs money or trust: payments, access control, data consistency and query performance.",
      "Before programming, I was a professional athlete for six years, in football and in Counter-Strike. Competing is what made me curious about what ran underneath the game, and it taught me that consistency beats raw talent. The two careers met in CS2 Cortex, a platform that turns a match recording into a 3D replay and tactical analysis.",
    ],
    es: [
      "Cuido productos con usuarios y dinero real del otro lado: Esplêndido, un marketplace de limpieza en Portugal; DB Store, una plataforma con Pix en Brasil; y Daisy, un asistente de IA para la construcción. Participo de principio a fin: entender el problema, diseñar la solución, escribir el código, probar y poner en producción.",
      "Mi foco es back-end y full stack en TypeScript, con Node.js, NestJS, Next.js y PostgreSQL. Me gustan los problemas en los que un error cuesta dinero o confianza: pagos, control de acceso, consistencia de datos y rendimiento de consultas.",
      "Antes de la programación, fui atleta profesional durante seis años, en fútbol y en Counter-Strike. Fue compitiendo que me entró la curiosidad por lo que corría por debajo del juego, y aprendí que la constancia vence al talento suelto. Las dos carreras se encontraron en CS2 Cortex, una plataforma que convierte la grabación de una partida en replay 3D y análisis táctico.",
    ],
  },

  location: {
    city: "São Paulo",
    state: "SP",
    country: "Brasil",
    timezone: "America/Sao_Paulo",
  },

  email: "contato.rodrigovsousa@gmail.com",
  phone: "+5511970421998",
  avatar: "/images/rodrigo.png",

  // O PDF em português é o do Word do Rodrigo; o inglês e o espanhol são
  // traduções dele no mesmo layout, geradas por um script fora do repositório
  // (ver docs/contexto.md, "Currículo em PDF").
  resumeUrl: {
    pt: "/curriculo/rodrigo-vieira-de-sousa-pt.pdf",
    en: "/curriculo/rodrigo-vieira-de-sousa-en.pdf",
    es: "/curriculo/rodrigo-vieira-de-sousa-es.pdf",
  },

  availability: {
    open: true,
    label: {
      pt: "Aberto a oportunidades",
      en: "Open to opportunities",
      es: "Abierto a oportunidades",
    },
  },

  socials: [
    {
      platform: "github",
      label: "GitHub",
      url: "https://github.com/Rodrigovieir4",
      handle: "@Rodrigovieir4",
      primary: true,
    },
    {
      platform: "linkedin",
      label: "LinkedIn",
      url: "https://www.linkedin.com/in/rodrigovieir4",
      handle: "in/rodrigovieir4",
      primary: true,
    },
    {
      platform: "email",
      label: "E-mail",
      url: "mailto:contato.rodrigovsousa@gmail.com",
      handle: "contato.rodrigovsousa@gmail.com",
      primary: true,
    },
    {
      platform: "whatsapp",
      label: "WhatsApp",
      url: "https://wa.me/5511970421998",
      handle: "+55 11 97042-1998",
      primary: false,
    },
  ],
}

export const profile: Profile = profileSchema.parse(raw)
