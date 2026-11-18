// Default company content. The admin panel (site_settings / services / faqs tables) overrides it;
// these values are the fallback when nothing was saved yet or the database is unreachable.

export const company = {
  name: "NVX Web Solutions",
  slogan: "Transforme sua presença digital em resultados reais.",
  owner: "Vinícius",
  location: "Brasília – DF",
  coverage: "Brasília e todo o Brasil",
  email: "mvneves.dev@gmail.com",
};

export const navItems = [
  { to: "/", label: "Início" },
  { to: "/sobre", label: "Sobre nós" },
  { to: "/servicos", label: "Serviços" },
  { to: "/portfolio", label: "Portfólio" },
  { to: "/como-funciona", label: "Como funciona" },
  { to: "/contato", label: "Contato" },
] as const;

/** Pages a CMS button can point to. */
export const internalPages = [
  ...navItems,
  { to: "/orcamento", label: "Formulário de orçamento" },
  { to: "/privacidade", label: "Política de privacidade" },
  { to: "/termos", label: "Termos de uso" },
] as const;

export type InternalPath = (typeof internalPages)[number]["to"];

export interface DefaultService {
  title: string;
  description: string;
  icon: string;
}

export const defaultServices: DefaultService[] = [
  { title: "Criação de sites profissionais", icon: "MonitorSmartphone", description: "Sites modernos, personalizados, responsivos e desenvolvidos para apresentar empresas e conquistar novos clientes." },
  { title: "Landing pages", icon: "LayoutTemplate", description: "Páginas estratégicas para divulgação de produtos, serviços, campanhas e captação de contatos." },
  { title: "Gestão de redes sociais", icon: "Share2", description: "Planejamento, organização e gerenciamento da presença digital das empresas nas redes sociais." },
  { title: "Criação de posts e artes", icon: "PenTool", description: "Desenvolvimento de artes profissionais, conteúdos visuais e materiais para fortalecer a comunicação da marca." },
  { title: "Otimização de Instagram", icon: "AtSign", description: "Organização de perfil, biografia, identidade visual, destaques e apresentação profissional." },
  { title: "Identidade visual e logotipos", icon: "Palette", description: "Criação de identidades visuais para empresas que desejam construir uma marca forte e reconhecível." },
  { title: "Google Meu Negócio", icon: "MapPin", description: "Configuração, organização e otimização do Perfil da Empresa no Google para facilitar que clientes encontrem o negócio." },
  { title: "Manutenção de sites", icon: "Wrench", description: "Atualizações, melhorias, correções e suporte para manter os sites funcionando corretamente." },
  { title: "Consultoria de presença digital", icon: "Compass", description: "Orientação estratégica para empresas que desejam melhorar sua apresentação e posicionamento na internet." },
  { title: "Automação de WhatsApp", icon: "Bot", description: "Implementação de soluções de automação para facilitar o atendimento, organizar contatos e agilizar a comunicação com clientes." },
];

export const portfolioCategories = [
  { value: "institucional", label: "Sites institucionais" },
  { value: "barbearia", label: "Barbearias" },
  { value: "restaurante", label: "Restaurantes" },
  { value: "clinica", label: "Clínicas e estética" },
  { value: "loja", label: "Lojas e comércio" },
  { value: "landing", label: "Landing pages" },
  { value: "identidade", label: "Identidade visual" },
  { value: "social", label: "Artes para redes sociais" },
] as const;

export function categoryLabel(value: string): string {
  return portfolioCategories.find((c) => c.value === value)?.label ?? value;
}

export const processSteps = [
  { title: "Conversa", description: "O cliente entra em contato e apresenta suas necessidades." },
  { title: "Planejamento", description: "Analisamos o projeto e apresentamos uma proposta personalizada." },
  { title: "Desenvolvimento", description: "Criamos a solução digital conforme as características do negócio." },
  { title: "Entrega", description: "Apresentamos o projeto finalizado e realizamos os ajustes previstos na proposta." },
];

export const defaultFaqs = [
  { q: "Quanto custa criar um site?", a: "O valor depende do tipo de site, da quantidade de páginas, das funcionalidades e do conteúdo necessário. Por isso, cada orçamento é feito de forma personalizada, após entendermos o seu projeto. Fale com a gente pelo WhatsApp para receber uma proposta." },
  { q: "Quanto tempo demora para desenvolver um projeto?", a: "O prazo varia conforme a complexidade do projeto e a disponibilidade de materiais, como textos e imagens. A estimativa de prazo é apresentada junto com a proposta, depois da conversa inicial." },
  { q: "O site funciona em celulares?", a: "Sim. Os sites são desenvolvidos para se adaptar a celulares, tablets e computadores, mantendo uma boa leitura e navegação em diferentes tamanhos de tela." },
  { q: "Vocês atendem empresas de outras cidades?", a: "Sim. A NVX Web Solutions está em Brasília – DF e atende clientes de todo o Brasil, com conversas e acompanhamento realizados de forma online." },
  { q: "Posso solicitar apenas a criação de um site?", a: "Pode. Você pode contratar apenas o serviço de que precisa ou combinar diferentes serviços, conforme os objetivos do seu negócio." },
  { q: "Vocês também trabalham com redes sociais?", a: "Sim. Trabalhamos com gestão de redes sociais, criação de posts e artes e otimização de perfil no Instagram." },
  { q: "Posso solicitar manutenção depois da entrega?", a: "Sim. Oferecemos o serviço de manutenção de sites para atualizações, melhorias e correções. As condições são combinadas de acordo com cada necessidade." },
  { q: "Como faço para contratar um serviço?", a: "Basta entrar em contato pelo WhatsApp ou preencher o formulário de orçamento. Conversamos sobre o seu projeto e, em seguida, enviamos uma proposta personalizada." },
];
