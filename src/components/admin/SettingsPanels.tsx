import { toast } from "sonner";
import { AboutView } from "@/components/site/About";
import { HeroView } from "@/components/site/Hero";
import { isEmail, isHttpsUrl } from "@/lib/admin";
import { defaultSettings, stripHighlight, type CmsLink } from "@/lib/content";
import { buildQuoteMessage } from "@/lib/quote";
import { formatWhatsappDisplay, normalizeWhatsappNumber } from "@/lib/whatsapp";
import {
  AdminCard,
  FeatureListField,
  HIGHLIGHT_HINT,
  ImageField,
  LinkField,
  PreviewFrame,
  SaveBar,
  StringListField,
  TextField,
  useSettingsEditor,
} from "./fields";

type Editor = Pick<ReturnType<typeof useSettingsEditor>, "dirty" | "saving" | "save" | "discard" | "restoreDefaults">;

function combined(editors: Editor[], validate?: () => string | null) {
  return {
    dirty: editors.some((e) => e.dirty),
    saving: editors.some((e) => e.saving),
    onSave: async () => {
      const problem = validate?.();
      if (problem) {
        toast.error(problem);
        return;
      }
      for (const e of editors) if (e.dirty && !(await e.save())) return;
    },
    onDiscard: () => editors.forEach((e) => e.discard()),
    onRestoreDefaults: () => {
      if (window.confirm("Voltar aos textos e imagens originais desta aba? Nada é salvo até você clicar em salvar.")) {
        editors.forEach((e) => e.restoreDefaults());
      }
    },
  };
}

function badLinks(links: CmsLink[]): string | null {
  for (const l of links) {
    if (!l.label.trim()) continue;
    const href = l.href.trim();
    if (href === "whatsapp" || href.startsWith("/")) continue;
    if (!isHttpsUrl(href)) return `O botão "${l.label}" precisa de um link válido começando com https://`;
  }
  return null;
}

export function HomePanel() {
  const home = useSettingsEditor("home");
  const d = home.draft;
  const bar = combined([home], () => {
    if (!d.title.trim()) return "Informe o título principal.";
    return badLinks([d.primaryCta, d.secondaryCta, d.ctaPrimary, d.ctaSecondary]);
  });
  return (
    <div className="space-y-6">
      <AdminCard title="Primeira seção" description="Título, subtítulo, botões e imagem principal da página inicial.">
        <TextField label="Selo acima do título" value={d.badge} maxLength={90} onChange={(v) => home.set("badge", v)} />
        <TextField label="Título principal" value={d.title} maxLength={140} hint={HIGHLIGHT_HINT} onChange={(v) => home.set("title", v)} />
        <TextField label="Subtítulo" value={d.subtitle} multiline maxLength={400} onChange={(v) => home.set("subtitle", v)} />
        <div className="grid gap-4 lg:grid-cols-2">
          <LinkField label="Botão principal (dourado)" value={d.primaryCta} onChange={(v) => home.set("primaryCta", v)} />
          <LinkField label="Botão secundário (contorno)" value={d.secondaryCta} onChange={(v) => home.set("secondaryCta", v)} />
        </div>
        <ImageField
          label="Imagem principal"
          value={d.heroImageUrl}
          defaultValue={defaultSettings.home.heroImageUrl}
          optional
          hint="Recomendado: imagem com fundo preto, cerca de 1280 × 1088 px, até 5 MB."
          onChange={(v) => home.set("heroImageUrl", v)}
        />
        <TextField label="Descrição da imagem (acessibilidade)" value={d.heroImageAlt} maxLength={200} onChange={(v) => home.set("heroImageAlt", v)} />
        <StringListField label="Destaques abaixo da primeira seção" items={d.highlights} max={6} maxLength={90} addLabel="Adicionar destaque" onChange={(v) => home.set("highlights", v)} />
      </AdminCard>

      <PreviewFrame>
        <HeroView home={d} />
      </PreviewFrame>

      <AdminCard title="Seções da página inicial">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Serviços — selo" value={d.servicesEyebrow} maxLength={40} onChange={(v) => home.set("servicesEyebrow", v)} />
          <TextField label="Serviços — título" value={d.servicesTitle} maxLength={140} hint={HIGHLIGHT_HINT} onChange={(v) => home.set("servicesTitle", v)} />
        </div>
        <TextField label="Serviços — descrição" value={d.servicesDescription} multiline maxLength={300} onChange={(v) => home.set("servicesDescription", v)} />
        <TextField label="Portfólio — título" value={d.portfolioTitle} maxLength={140} hint={HIGHLIGHT_HINT} onChange={(v) => home.set("portfolioTitle", v)} />
        <TextField label="Portfólio — descrição" value={d.portfolioDescription} multiline maxLength={300} onChange={(v) => home.set("portfolioDescription", v)} />
      </AdminCard>

      <AdminCard title="Chamada final" description="Bloco que aparece no fim das páginas, convidando para o orçamento.">
        <TextField label="Título" value={d.ctaTitle} maxLength={140} hint={HIGHLIGHT_HINT} onChange={(v) => home.set("ctaTitle", v)} />
        <TextField label="Texto" value={d.ctaText} multiline maxLength={300} onChange={(v) => home.set("ctaText", v)} />
        <div className="grid gap-4 lg:grid-cols-2">
          <LinkField label="Botão principal" value={d.ctaPrimary} onChange={(v) => home.set("ctaPrimary", v)} />
          <LinkField label="Botão secundário" value={d.ctaSecondary} onChange={(v) => home.set("ctaSecondary", v)} />
        </div>
      </AdminCard>

      <SaveBar {...bar} />
    </div>
  );
}

export function AboutPanel() {
  const about = useSettingsEditor("about");
  const company = useSettingsEditor("company");
  const a = about.draft;
  const c = company.draft;
  const bar = combined([about, company], () => (c.name.trim().length < 2 ? "Informe o nome da empresa." : null));
  return (
    <div className="space-y-6">
      <AdminCard title="Informações institucionais" description="Usadas no rodapé, no contato e nos dados para buscadores.">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Nome da empresa" value={c.name} maxLength={80} onChange={(v) => company.set("name", v)} />
          <TextField label="Responsável" value={c.owner} maxLength={80} onChange={(v) => company.set("owner", v)} />
          <TextField label="Localização" value={c.location} maxLength={80} onChange={(v) => company.set("location", v)} />
          <TextField label="Área de atendimento" value={c.coverage} maxLength={120} onChange={(v) => company.set("coverage", v)} />
        </div>
        <TextField label="Slogan" value={c.slogan} maxLength={160} onChange={(v) => company.set("slogan", v)} />
      </AdminCard>

      <AdminCard title="Página Sobre nós" description="Topo da página /sobre.">
        <TextField label="Título da página" value={a.pageTitle} maxLength={140} hint={HIGHLIGHT_HINT} onChange={(v) => about.set("pageTitle", v)} />
        <TextField label="Descrição da página" value={a.pageDescription} multiline maxLength={300} onChange={(v) => about.set("pageDescription", v)} />
      </AdminCard>

      <AdminCard title="Seção Sobre a empresa">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Selo" value={a.eyebrow} maxLength={40} onChange={(v) => about.set("eyebrow", v)} />
          <TextField label="Título" value={a.title} maxLength={140} hint={HIGHLIGHT_HINT} onChange={(v) => about.set("title", v)} />
        </div>
        <StringListField label="Parágrafos" items={a.paragraphs} multiline max={8} maxLength={800} addLabel="Adicionar parágrafo" onChange={(v) => about.set("paragraphs", v)} />
        <FeatureListField label="Características da empresa" items={a.pillars} max={6} onChange={(v) => about.set("pillars", v)} />
      </AdminCard>

      <PreviewFrame>
        <AboutView about={a} />
      </PreviewFrame>

      <AdminCard title="Diferenciais" description="Seção “Por que escolher a NVX?”.">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Selo" value={a.differentialsEyebrow} maxLength={40} onChange={(v) => about.set("differentialsEyebrow", v)} />
          <TextField label="Título" value={a.differentialsTitle} maxLength={140} hint={HIGHLIGHT_HINT} onChange={(v) => about.set("differentialsTitle", v)} />
        </div>
        <FeatureListField label="Diferenciais" items={a.differentials} max={12} onChange={(v) => about.set("differentials", v)} />
      </AdminCard>

      <SaveBar {...bar} />
    </div>
  );
}

const socialFields = [
  { key: "instagram", label: "Instagram" },
  { key: "facebook", label: "Facebook" },
  { key: "linkedin", label: "LinkedIn" },
  { key: "youtube", label: "YouTube" },
  { key: "tiktok", label: "TikTok" },
] as const;

export function ContactPanel() {
  const contact = useSettingsEditor("contact");
  const d = contact.draft;
  const digits = d.whatsappNumber.replace(/\D/g, "");
  const validNumber = normalizeWhatsappNumber(digits) === digits;
  const bar = combined([contact], () => {
    if (!validNumber) return "Informe o WhatsApp com código do país e DDD, por exemplo 5561982229756.";
    if (d.email && !isEmail(d.email)) return "Informe um e-mail válido.";
    for (const s of socialFields) {
      const v = d[s.key].trim();
      if (v && !isHttpsUrl(v)) return `O link do ${s.label} precisa começar com https://`;
    }
    return null;
  });
  return (
    <div className="space-y-6">
      <AdminCard title="WhatsApp e e-mail" description="Este WhatsApp recebe todas as solicitações de orçamento e as conversas iniciadas pelo site.">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Número do WhatsApp (com 55 e DDD)"
            value={d.whatsappNumber}
            maxLength={20}
            hint={validNumber ? `Aparece no site como ${formatWhatsappDisplay(digits)}.` : "Número incompleto. Exemplo: 5561982229756"}
            onChange={(v) => contact.set("whatsappNumber", v.replace(/[^\d]/g, ""))}
          />
          <TextField label="E-mail" type="email" value={d.email} maxLength={255} onChange={(v) => contact.set("email", v.trim())} />
        </div>
        <TextField label="Mensagem inicial do botão flutuante do WhatsApp" value={d.directMessage} multiline maxLength={300} onChange={(v) => contact.set("directMessage", v)} />
      </AdminCard>

      <AdminCard title="Redes sociais" description="Deixe em branco as redes que ainda não existem — elas não aparecem no site.">
        <div className="grid gap-4 sm:grid-cols-2">
          {socialFields.map((s) => (
            <TextField key={s.key} label={s.label} value={d[s.key]} maxLength={300} placeholder="https://" onChange={(v) => contact.set(s.key, v.trim())} />
          ))}
        </div>
      </AdminCard>

      <AdminCard title="Página de contato">
        <TextField label="Título" value={d.pageTitle} maxLength={140} hint={HIGHLIGHT_HINT} onChange={(v) => contact.set("pageTitle", v)} />
        <TextField label="Descrição" value={d.pageDescription} multiline maxLength={300} onChange={(v) => contact.set("pageDescription", v)} />
      </AdminCard>

      <SaveBar {...bar} />
    </div>
  );
}

const sampleQuote = {
  name: "Maria Silva",
  company: "Studio Maria",
  whatsapp: "(61) 99999-0000",
  email: "maria@exemplo.com",
  service: "Criação de sites profissionais",
  description: "Preciso de um site para apresentar meu estúdio.",
  budget: "",
};

export function QuotePanel() {
  const quote = useSettingsEditor("quote");
  const d = quote.draft;
  const bar = combined([quote], () => {
    if (!d.template.trim()) return "O texto da mensagem não pode ficar vazio.";
    if (!d.submitLabel.trim()) return "Informe o texto do botão de envio.";
    return null;
  });
  const fields = [
    ["nameLabel", "namePlaceholder", "Nome"],
    ["companyLabel", "companyPlaceholder", "Empresa"],
    ["whatsappLabel", "whatsappPlaceholder", "WhatsApp"],
    ["emailLabel", "emailPlaceholder", "E-mail"],
    ["serviceLabel", "servicePlaceholder", "Serviço"],
    ["descriptionLabel", "descriptionPlaceholder", "Descrição"],
    ["budgetLabel", "budgetPlaceholder", "Orçamento"],
  ] as const;
  return (
    <div className="space-y-6">
      <AdminCard title="Página de orçamento">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Selo" value={d.pageEyebrow} maxLength={40} onChange={(v) => quote.set("pageEyebrow", v)} />
          <TextField label="Título" value={d.pageTitle} maxLength={140} hint={HIGHLIGHT_HINT} onChange={(v) => quote.set("pageTitle", v)} />
        </div>
        <TextField label="Descrição" value={d.pageDescription} multiline maxLength={400} onChange={(v) => quote.set("pageDescription", v)} />
      </AdminCard>

      <AdminCard title="Campos do formulário" description="Nome e texto de exemplo de cada campo. Todos são obrigatórios, exceto a faixa de orçamento.">
        {fields.map(([labelKey, placeholderKey, name]) => (
          <div key={labelKey} className="grid gap-3 sm:grid-cols-2">
            <TextField label={`${name} — nome do campo`} value={d[labelKey]} maxLength={80} onChange={(v) => quote.set(labelKey, v)} />
            <TextField label={`${name} — texto de exemplo`} value={d[placeholderKey]} maxLength={140} onChange={(v) => quote.set(placeholderKey, v)} />
          </div>
        ))}
        <StringListField label="Faixas de orçamento" items={d.budgetOptions} max={10} maxLength={80} addLabel="Adicionar faixa" onChange={(v) => quote.set("budgetOptions", v)} />
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField label="Texto do botão de envio" value={d.submitLabel} maxLength={60} onChange={(v) => quote.set("submitLabel", v)} />
          <TextField label="Aviso de privacidade" value={d.privacyNote} maxLength={200} onChange={(v) => quote.set("privacyNote", v)} />
        </div>
      </AdminCard>

      <AdminCard
        title="Mensagem enviada ao WhatsApp"
        description="Use as marcações {nome}, {empresa}, {whatsapp}, {email}, {servico}, {descricao} e {orcamento} — elas são trocadas pelos dados preenchidos."
      >
        <TextField label="Texto da mensagem" value={d.template} multiline rows={12} maxLength={2000} onChange={(v) => quote.set("template", v)} />
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">Prévia com dados de exemplo</p>
          <pre className="whitespace-pre-wrap rounded-2xl border border-border bg-ink/60 p-4 font-sans text-sm leading-relaxed text-foreground/90">
            {buildQuoteMessage(d.template, sampleQuote)}
          </pre>
        </div>
      </AdminCard>

      <SaveBar {...bar} />
    </div>
  );
}

export function SeoPanel() {
  const seo = useSettingsEditor("seo");
  const branding = useSettingsEditor("branding");
  const footer = useSettingsEditor("footer");
  const s = seo.draft;
  const b = branding.draft;
  const f = footer.draft;
  const bar = combined([seo, branding, footer], () => {
    if (s.title.trim().length < 10) return "O título para buscadores deve ter pelo menos 10 caracteres.";
    if (s.ogImageUrl && !isHttpsUrl(s.ogImageUrl)) return "A imagem de compartilhamento precisa ser um link https://";
    return null;
  });
  return (
    <div className="space-y-6">
      <AdminCard title="Mecanismos de busca" description="Título e descrição exibidos no Google e ao compartilhar a página inicial.">
        <TextField label="Título do site" value={s.title} maxLength={70} hint={`${s.title.length}/70 caracteres — ideal até 60.`} onChange={(v) => seo.set("title", v)} />
        <TextField label="Descrição" value={s.description} multiline maxLength={200} hint={`${s.description.length}/200 caracteres — ideal até 160.`} onChange={(v) => seo.set("description", v)} />
        <TextField label="Palavras-chave (separadas por vírgula)" value={s.keywords} multiline maxLength={500} onChange={(v) => seo.set("keywords", v)} />
        <TextField label="Imagem de compartilhamento (link https://, opcional)" value={s.ogImageUrl} maxLength={500} onChange={(v) => seo.set("ogImageUrl", v.trim())} />
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">Prévia no Google</p>
          <div className="rounded-2xl border border-border bg-ink/60 p-4">
            <p className="truncate text-base text-gold-light">{stripHighlight(s.title) || "Título do site"}</p>
            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{s.description}</p>
          </div>
        </div>
      </AdminCard>

      <AdminCard title="Logotipo e favicon">
        <ImageField label="Logotipo do topo" value={b.logoHeaderUrl} defaultValue={defaultSettings.branding.logoHeaderUrl} hint="Formato horizontal, fundo preto ou transparente." onChange={(v) => branding.set("logoHeaderUrl", v)} />
        <ImageField label="Logotipo do rodapé" value={b.logoFullUrl} defaultValue={defaultSettings.branding.logoFullUrl} onChange={(v) => branding.set("logoFullUrl", v)} />
        <ImageField label="Favicon (ícone da aba)" value={b.faviconUrl} defaultValue={defaultSettings.branding.faviconUrl} previewClassName="size-16" hint="Imagem quadrada, de preferência 512 × 512 px (PNG ou ICO)." onChange={(v) => branding.set("faviconUrl", v)} />
      </AdminCard>

      <AdminCard title="Rodapé">
        <TextField label="Texto abaixo do logotipo" value={f.description} multiline maxLength={300} onChange={(v) => footer.set("description", v)} />
        <TextField label="Texto de direitos autorais" value={f.copyright} maxLength={160} onChange={(v) => footer.set("copyright", v)} />
      </AdminCard>

      <SaveBar {...bar} />
    </div>
  );
}

