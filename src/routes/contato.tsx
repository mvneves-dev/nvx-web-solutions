import { createFileRoute } from "@tanstack/react-router";
import { ContactInfo } from "@/components/site/ContactInfo";
import { FAQSection } from "@/components/site/FAQ";
import { Highlighted } from "@/components/site/Highlighted";
import { PageHero } from "@/components/site/PageHero";
import { QuoteForm } from "@/components/site/QuoteForm";
import { Reveal } from "@/components/site/Reveal";
import { Section } from "@/components/site/Section";
import { useSiteContent } from "@/hooks/use-site-content";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/contato")({
  head: () =>
    pageHead({
      title: "Contato | Solicite um orçamento — NVX Web Solutions",
      description:
        "Fale com a NVX Web Solutions pelo WhatsApp ou envie seu projeto pelo formulário de orçamento. Atendimento em Brasília e em todo o Brasil.",
      path: "/contato",
    }),
  component: ContatoPage,
});

function ContatoPage() {
  const { contact } = useSiteContent();
  return (
    <>
      <PageHero
        eyebrow="Contato"
        title={<Highlighted text={contact.pageTitle} />}
        description={contact.pageDescription}
      />
      <Section className="pt-4 sm:pt-6">
        <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <Reveal>
            <QuoteForm />
          </Reveal>
          <Reveal delay={120}>
            <ContactInfo />
          </Reveal>
        </div>
      </Section>
      <FAQSection />
    </>
  );
}
