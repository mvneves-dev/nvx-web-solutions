import { assets } from "./assets";
import { company as defaultCompany, defaultFaqs, defaultServices, internalPages, type InternalPath } from "./site";
import { WHATSAPP_NUMBER, messages, whatsappUrl } from "./whatsapp";

/** A CMS button: `href` is an internal path ("/servicos"), "whatsapp", or an external https:// URL. */
export interface CmsLink {
  label: string;
  href: string;
}

export interface Feature {
  icon: string;
  title: string;
  text: string;
}

/** Page top: small label, title (with *highlight*) and optional description. */
export interface PageIntro {
  eyebrow: string;
  title: string;
  description: string;
}

export interface TextItem {
  title: string;
  text: string;
}

export interface Plan {
  icon: string;
  name: string;
  summary: string;
  items: string[];
  featured: boolean;
}

export const DEFAULT_QUOTE_TEMPLATE = [
  "Olá! Gostaria de solicitar um orçamento com a NVX Web Solutions.",
  "",
  "Nome: {nome}",
  "Empresa: {empresa}",
  "WhatsApp: {whatsapp}",
  "E-mail: {email}",
  "Serviço desejado: {servico}",
  "Descrição: {descricao}",
  "Orçamento disponível: {orcamento}",
  "",
  "Aguardo o contato!",
].join("\n");

export const defaultSettings = {
  home: {
    badge: "Agência digital · Brasília – DF · Todo o Brasil",
    title: "Transforme sua presença digital em *resultados reais.*",
    subtitle:
      "Desenvolvemos soluções digitais para empresas que querem crescer, conquistar mais visibilidade e se destacar no mercado.",
    primaryCta: { label: "Solicitar orçamento", href: "/orcamento" } as CmsLink,
    secondaryCta: { label: "Conheça nossos serviços", href: "/servicos" } as CmsLink,
    heroImageUrl: assets.heroComposition,
    heroImageAlt: "Globo dourado com órbitas metálicas, conexões digitais e gráfico de crescimento sobre fundo preto",
    highlights: [
      "Soluções personalizadas",
      "Qualidade profissional com preços acessíveis",
      "Atendimento próximo e dedicado",
    ],
    servicesEyebrow: "Serviços",
    servicesTitle: "Soluções digitais para *cada etapa* do seu negócio",
    servicesDescription: "Do site à identidade visual, das redes sociais à automação do atendimento.",
    portfolioTitle: "Projetos demonstrativos",
    portfolioDescription:
      "Conceitos criados para mostrar o padrão visual e as possibilidades de cada tipo de projeto.",
    ctaTitle: "Pronto para levar seu negócio a *outro nível?*",
    ctaText: "Conte sua ideia e receba uma proposta personalizada para o seu projeto.",
    ctaPrimary: { label: "Solicitar orçamento", href: "/orcamento" } as CmsLink,
    ctaSecondary: { label: "Falar no WhatsApp", href: "whatsapp" } as CmsLink,
  },
  about: {
    pageTitle: "Presença digital profissional para *todo negócio.*",
    pageDescription: "Criatividade, tecnologia e compromisso para transformar ideias em oportunidades.",
    eyebrow: "Sobre nós",
    title: "Somos a *NVX Web Solutions.*",
    paragraphs: [
      "Acreditamos que toda empresa merece ter uma presença digital profissional.",
      "Nossa missão é ajudar negócios de diferentes segmentos a conquistarem espaço no ambiente digital por meio de sites profissionais, estratégias de comunicação, identidade visual e soluções tecnológicas.",
      "Trabalhamos com criatividade, tecnologia e compromisso para transformar ideias em oportunidades.",
    ],
    pillars: [
      { icon: "Lightbulb", title: "Inovação", text: "Tecnologia atual aplicada a cada projeto." },
      { icon: "Palette", title: "Criatividade", text: "Soluções visuais com identidade própria." },
      { icon: "Target", title: "Compromisso com resultados", text: "Foco nos objetivos de cada negócio." },
    ] as Feature[],
    differentialsEyebrow: "Diferenciais",
    differentialsTitle: "Por que escolher a *NVX?*",
    differentials: [
      { icon: "BadgeDollarSign", title: "Preços acessíveis", text: "Soluções profissionais que cabem no orçamento." },
      { icon: "UserRoundCheck", title: "Atendimento personalizado", text: "Cada negócio possui necessidades diferentes." },
      { icon: "PenTool", title: "Design moderno", text: "Projetos com aparência profissional e atual." },
      { icon: "MonitorSmartphone", title: "Responsividade", text: "Sites adaptados para celulares, tablets e computadores." },
      { icon: "Handshake", title: "Compromisso", text: "Atenção aos detalhes e às necessidades de cada cliente." },
      { icon: "Layers", title: "Soluções completas", text: "Diferentes serviços digitais em um só lugar." },
    ] as Feature[],
  },
  company: {
    name: defaultCompany.name,
    slogan: defaultCompany.slogan,
    owner: defaultCompany.owner,
    location: defaultCompany.location,
    coverage: defaultCompany.coverage,
  },
  contact: {
    whatsappNumber: WHATSAPP_NUMBER,
    email: defaultCompany.email,
    instagram: "",
    facebook: "",
    linkedin: "",
    youtube: "",
    tiktok: "",
    pageTitle: "Vamos conversar sobre o *seu projeto?*",
    pageDescription:
      "Preencha o formulário e envie sua solicitação direto para o nosso WhatsApp, ou fale com a gente agora.",
    directMessage: messages.direct(),
  },
  quote: {
    pageEyebrow: "Orçamento",
    pageTitle: "Solicite seu *orçamento.*",
    pageDescription:
      "Conte um pouco sobre o seu negócio. Ao enviar, abrimos o WhatsApp com todas as informações organizadas em uma mensagem pronta.",
    nameLabel: "Nome completo",
    namePlaceholder: "Seu nome completo",
    companyLabel: "Empresa ou negócio",
    companyPlaceholder: "Nome da sua empresa ou negócio",
    whatsappLabel: "WhatsApp para contato",
    whatsappPlaceholder: "(61) 90000-0000",
    emailLabel: "E-mail",
    emailPlaceholder: "voce@empresa.com",
    serviceLabel: "Serviço desejado",
    servicePlaceholder: "Selecione um serviço",
    descriptionLabel: "Descreva o que você precisa",
    descriptionPlaceholder: "Conte sobre o seu negócio, seus objetivos e o que espera do projeto.",
    budgetLabel: "Faixa de orçamento disponível (opcional)",
    budgetPlaceholder: "Selecione uma faixa",
    budgetOptions: [
      "Até R$ 1.000",
      "De R$ 1.000 a R$ 3.000",
      "De R$ 3.000 a R$ 5.000",
      "Acima de R$ 5.000",
      "Prefiro conversar antes",
    ],
    submitLabel: "Enviar solicitação pelo WhatsApp",
    privacyNote: "Seus dados são usados apenas para responder à sua solicitação.",
    template: DEFAULT_QUOTE_TEMPLATE,
  },
  seo: {
    title: "NVX Web Solutions | Criação de Sites e Soluções Digitais",
    description:
      "Criação de sites profissionais, landing pages, gestão de redes sociais, identidade visual e soluções digitais para empresas em Brasília e em todo o Brasil.",
    keywords:
      "criação de sites em Brasília, desenvolvimento de sites profissionais, agência digital, gestão de redes sociais, criação de landing pages, identidade visual, soluções digitais para empresas",
    ogImageUrl: "",
  },
  branding: {
    logoHeaderUrl: assets.logoHeader,
    logoFullUrl: assets.logoFull,
    faviconUrl: "/favicon.png",
  },
  footer: {
    description: defaultCompany.slogan,
    copyright: "© NVX Web Solutions. Todos os direitos reservados.",
  },
  pages: {
    navHome: "Início",
    navAbout: "Sobre nós",
    navServices: "Serviços",
    navPortfolio: "Portfólio",
    navProcess: "Como funciona",
    navContact: "Contato",
    headerCta: "Solicitar orçamento",
    serviceButton: "Solicitar orçamento",
    servicesHero: {
      eyebrow: "Serviços",
      title: "Tudo o que sua empresa precisa para *crescer online.*",
      description: "Escolha um serviço e peça seu orçamento — o formulário já vem com o serviço selecionado.",
    } as PageIntro,
    portfolioHero: {
      eyebrow: "Portfólio",
      title: "Ideias que viram *presença digital.*",
      description:
        "Estamos construindo nosso portfólio. Os projetos abaixo são demonstrações conceituais, criadas para ilustrar o padrão do nosso trabalho — não representam clientes reais.",
    } as PageIntro,
    processHero: {
      eyebrow: "Como funciona",
      title: "Seu projeto começa com uma ideia. Nós ajudamos a transformá-la em realidade.",
      description: "",
    } as PageIntro,
    portfolioEyebrow: "Portfólio",
    portfolioButton: "Ver portfólio completo",
    portfolioDemoBadge: "Demonstração · Projeto conceitual",
    portfolioRealBadge: "Projeto realizado",
    processEyebrow: "Como funciona",
    processTitle: "Seu projeto começa com uma ideia. Nós ajudamos a transformá-la em realidade.",
    processSteps: [
      { title: "Conversa", text: "O cliente entra em contato e apresenta suas necessidades." },
      { title: "Planejamento", text: "Analisamos o projeto e apresentamos uma proposta personalizada." },
      { title: "Desenvolvimento", text: "Criamos a solução digital conforme as características do negócio." },
      { title: "Entrega", text: "Apresentamos o projeto finalizado e realizamos os ajustes previstos na proposta." },
    ] as TextItem[],
    plansEyebrow: "Planos e orçamentos",
    plansTitle: "Soluções que cabem no *seu negócio.*",
    plansDescription:
      "Cada empresa possui necessidades e objetivos diferentes. Por isso, desenvolvemos propostas personalizadas com valores acessíveis e transparentes.",
    plansNote: "Proposta personalizada",
    plansButton: "Solicitar orçamento",
    plans: [
      { icon: "MonitorSmartphone", name: "Presença Digital", summary: "Sites e landing pages.", items: ["Sites profissionais", "Landing pages", "Google Meu Negócio"], featured: false },
      { icon: "Palette", name: "Marca e Conteúdo", summary: "Identidade visual e redes sociais.", items: ["Identidade visual e logotipo", "Gestão de redes sociais", "Posts, artes e Instagram"], featured: true },
      { icon: "Layers", name: "Soluções Completas", summary: "Combinação de serviços digitais.", items: ["Serviços combinados", "Consultoria de presença digital", "Manutenção e automação"], featured: false },
    ] as Plan[],
    testimonialsEyebrow: "Depoimentos",
    testimonialsTitle: "O que dizem nossos clientes",
    testimonialsEmptyTitle: "Em breve, relatos de clientes.",
    testimonialsEmptyText:
      "Estamos reunindo depoimentos autorizados de clientes. Assim que estiverem disponíveis, eles serão publicados aqui.",
    faqEyebrow: "Dúvidas",
    faqTitle: "Perguntas frequentes",
  },
  legal: {
    eyebrow: "Informações legais",
    privacyTitle: "Política de privacidade",
    privacyIntro:
      "Transparência sobre os dados enviados por meio deste site, em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018).",
    privacySections: [
      { title: "1. Dados coletados", text: "Ao preencher o formulário de contato, você nos informa:\n- Nome e, opcionalmente, nome da empresa;\n- Número de WhatsApp e e-mail;\n- Serviço desejado e descrição do projeto." },
      { title: "2. Finalidade", text: "Os dados são utilizados exclusivamente para responder à sua solicitação, elaborar propostas e manter contato sobre o serviço de seu interesse. Não vendemos nem compartilhamos seus dados para fins de publicidade." },
      { title: "3. WhatsApp", text: "Ao enviar o formulário ou clicar em botões de WhatsApp, você é direcionado ao aplicativo WhatsApp, operado pela Meta, que possui sua própria política de privacidade." },
      { title: "4. Armazenamento e segurança", text: "O site não armazena as informações do formulário. Ao continuar, você é direcionado ao WhatsApp para enviar sua mensagem; os dados passam a ser tratados conforme a política do WhatsApp e as configurações da sua conta." },
      { title: "5. Seus direitos", text: "Você pode solicitar acesso, correção ou exclusão dos seus dados a qualquer momento pelo e-mail {email}." },
    ] as TextItem[],
    termsTitle: "Termos de uso",
    termsIntro: "Condições gerais para utilização deste site.",
    termsSections: [
      { title: "1. Sobre o site", text: "Este site apresenta a {empresa} e seus serviços digitais. As informações têm caráter informativo e não constituem proposta comercial." },
      { title: "2. Orçamentos e contratações", text: "Valores, prazos e condições de cada serviço são definidos em proposta personalizada, enviada após conversa com o cliente." },
      { title: "3. Portfólio", text: "Os projetos identificados como “Demonstração” ou “Projeto conceitual” foram criados para ilustrar o tipo de trabalho realizado e não representam clientes reais." },
      { title: "4. Propriedade intelectual", text: "A marca, os textos e os elementos visuais deste site pertencem à {empresa} e não podem ser reproduzidos sem autorização." },
      { title: "5. Contato", text: "Dúvidas sobre estes termos podem ser enviadas para {email}." },
    ] as TextItem[],
  },
};

export type SiteSettings = typeof defaultSettings;
export type SettingsKey = keyof SiteSettings;
export const settingsKeys = Object.keys(defaultSettings) as SettingsKey[];

export interface PublicService {
  id: string;
  title: string;
  description: string;
  icon: string;
  image_url: string | null;
}
export interface PublicFaq {
  id: string;
  question: string;
  answer: string;
}
export interface PublicTestimonial {
  id: string;
  name: string;
  company: string | null;
  text: string;
}

export interface SiteContent extends SiteSettings {
  services: PublicService[];
  faqs: PublicFaq[];
  testimonials: PublicTestimonial[];
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/**
 * Overlays saved values on the defaults, keeping only values of the same shape as the default
 * (strings stay strings, lists stay lists), so malformed saved data never breaks the site.
 */
export function mergeWithDefaults<T>(defaults: T, saved: unknown): T {
  if (Array.isArray(defaults)) {
    if (!Array.isArray(saved)) return defaults;
    const sample = defaults[0];
    if (sample === undefined) return saved as T;
    return saved
      .filter((item) => (isPlainObject(sample) ? isPlainObject(item) : typeof item === typeof sample))
      .map((item) => (isPlainObject(sample) ? mergeWithDefaults(sample, item) : item)) as T;
  }
  if (isPlainObject(defaults)) {
    if (!isPlainObject(saved)) return defaults;
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(defaults)) out[k] = mergeWithDefaults(v, saved[k]);
    return out as T;
  }
  return typeof saved === typeof defaults ? (saved as T) : defaults;
}

export function buildSiteContent(input: {
  settings: { key: string; value: unknown }[] | null;
  services: PublicService[] | null;
  faqs: PublicFaq[] | null;
  testimonials: PublicTestimonial[] | null;
}): SiteContent {
  const saved = new Map((input.settings ?? []).map((r) => [r.key, r.value]));
  const settings = {} as Record<SettingsKey, unknown>;
  for (const key of settingsKeys) settings[key] = mergeWithDefaults(defaultSettings[key], saved.get(key));
  return {
    ...(settings as SiteSettings),
    services:
      input.services ??
      defaultServices.map((s, i) => ({ id: `default-${i}`, title: s.title, description: s.description, icon: s.icon, image_url: null })),
    faqs: input.faqs ?? defaultFaqs.map((f, i) => ({ id: `default-${i}`, question: f.q, answer: f.a })),
    testimonials: input.testimonials ?? [],
  };
}

export type ResolvedLink =
  | { kind: "internal"; to: InternalPath }
  | { kind: "external"; href: string };

const internalSet = new Set<string>(internalPages.map((p) => p.to));

/** Turns a CMS destination into something safe to render. Unknown values fall back to the quote form. */
export function resolveLink(href: string, whatsappNumber?: string): ResolvedLink {
  const value = href.trim();
  if (value === "whatsapp") return { kind: "external", href: whatsappUrl(messages.quote(), whatsappNumber) };
  if (internalSet.has(value)) return { kind: "internal", to: value as InternalPath };
  if (/^https?:\/\/[^\s]+$/i.test(value) || /^mailto:[^\s]+$/i.test(value)) return { kind: "external", href: value };
  return { kind: "internal", to: "/orcamento" };
}

/** Splits "Texto *destaque*" into parts; starred parts render in metal. */
export function splitHighlight(text: string): { text: string; highlight: boolean }[] {
  return text
    .split(/(\*[^*]+\*)/g)
    .filter(Boolean)
    .map((part) =>
      part.startsWith("*") && part.endsWith("*") && part.length > 2
        ? { text: part.slice(1, -1), highlight: true }
        : { text: part, highlight: false },
    );
}

export function stripHighlight(text: string): string {
  return text.replace(/\*/g, "");
}
