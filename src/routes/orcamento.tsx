import { createFileRoute } from "@tanstack/react-router";
import { ContactInfo } from "@/components/site/ContactInfo";
import { Highlighted } from "@/components/site/Highlighted";
import { PageHero } from "@/components/site/PageHero";
import { QuoteForm } from "@/components/site/QuoteForm";
import { Reveal } from "@/components/site/Reveal";
import { Section } from "@/components/site/Section";
import { useSiteContent } from "@/hooks/use-site-content";
import { pageHead } from "@/lib/seo";

type QuoteSearch = { servico?: string; pacote?: string };

export const Route = createFileRoute("/orcamento")({
  validateSearch: (search: Record<string, unknown>): QuoteSearch => ({
    ...(typeof search["servico"] === "string" ? { servico: search["servico"].slice(0, 120) } : {}),
    ...(typeof search["pacote"] === "string" ? { pacote: search["pacote"].slice(0, 120) } : {}),
  }),
  head: () =>
    pageHead({
      title: "Solicitar orçamento | NVX Web Solutions",
      description:
        "Peça um orçamento personalizado para sites, landing pages, redes sociais, identidade visual e soluções digitais. Envio direto pelo WhatsApp.",
      path: "/orcamento",
    }),
  component: OrcamentoPage,
});

function OrcamentoPage() {
  const { quote } = useSiteContent();
  const search = Route.useSearch();
  return (
    <>
      <PageHero
        eyebrow={quote.pageEyebrow}
        title={<Highlighted text={quote.pageTitle} />}
        description={quote.pageDescription}
      />
      <Section className="pt-4 sm:pt-6">
        <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <Reveal>
            <QuoteForm
              initialService={search.servico}
              initialDescription={search.pacote ? `Tenho interesse no pacote: ${search.pacote}.` : undefined}
            />
          </Reveal>
          <Reveal delay={120}>
            <ContactInfo />
          </Reveal>
        </div>
      </Section>
    </>
  );
}
