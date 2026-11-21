import { createFileRoute } from "@tanstack/react-router";
import { FAQSection } from "@/components/site/FAQ";
import { FinalCTA } from "@/components/site/FinalCTA";
import { PageIntroHero } from "@/components/site/PageIntroHero";
import { useSiteContent } from "@/hooks/use-site-content";
import { ProcessSteps } from "@/components/site/Process";
import { Section } from "@/components/site/Section";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/como-funciona")({
  head: () =>
    pageHead({
      title: "Como funciona | Do primeiro contato à entrega — NVX Web Solutions",
      description:
        "Conheça as etapas de um projeto com a NVX Web Solutions: conversa, planejamento, desenvolvimento e entrega.",
      path: "/como-funciona",
    }),
  component: ComoFuncionaPage,
});

function ComoFuncionaPage() {
  const { pages } = useSiteContent();
  return (
    <>
      <PageIntroHero intro={pages.processHero} />
      <Section className="pt-4 sm:pt-6">
        <ProcessSteps />
      </Section>
      <FAQSection />
      <FinalCTA />
    </>
  );
}
