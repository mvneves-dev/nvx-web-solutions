import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useSiteContent } from "@/hooks/use-site-content";
import { Highlighted } from "./Highlighted";
import { Reveal } from "./Reveal";
import { Section } from "./Section";
import { SectionHeading } from "./SectionHeading";

export function FAQSection() {
  const { faqs, pages } = useSiteContent();
  if (faqs.length === 0) return null;
  return (
    <Section id="faq">
      <SectionHeading eyebrow={pages.faqEyebrow} title={<Highlighted text={pages.faqTitle} />} />
      <Reveal className="mx-auto mt-12 max-w-3xl">
        <Accordion type="single" collapsible className="space-y-3">
          {faqs.map((f) => (
            <AccordionItem
              key={f.id}
              value={f.id}
              className="rounded-2xl glass px-5 data-[state=open]:border-metal/40 sm:px-6"
            >
              <AccordionTrigger className="py-5 text-left text-base font-semibold text-foreground hover:no-underline [&>svg]:text-metal">
                {f.question}
              </AccordionTrigger>
              <AccordionContent className="whitespace-pre-line pb-5 text-sm leading-relaxed text-muted-foreground">
                {f.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Reveal>
    </Section>
  );
}
