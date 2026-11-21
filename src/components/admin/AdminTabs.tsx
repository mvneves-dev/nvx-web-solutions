import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FaqPanel, ServicesPanel, TestimonialsPanel } from "./ListPanels";
import { PortfolioPanel } from "./PortfolioPanel";
import { RequestsPanel } from "./RequestsPanel";
import { AboutPanel, ContactPanel, HomePanel, LegalPanel, PagesPanel, QuotePanel, SeoPanel } from "./SettingsPanels";

const tabs = [
  { value: "requests", label: "Solicitações", panel: RequestsPanel },
  { value: "home", label: "Página inicial", panel: HomePanel },
  { value: "pages", label: "Outras páginas", panel: PagesPanel },
  { value: "about", label: "Sobre", panel: AboutPanel },
  { value: "services", label: "Serviços", panel: ServicesPanel },
  { value: "portfolio", label: "Portfólio", panel: PortfolioPanel },
  { value: "testimonials", label: "Depoimentos", panel: TestimonialsPanel },
  { value: "faq", label: "Perguntas", panel: FaqPanel },
  { value: "contact", label: "Contato", panel: ContactPanel },
  { value: "quote", label: "Orçamento", panel: QuotePanel },
  { value: "seo", label: "SEO e rodapé", panel: SeoPanel },
  { value: "legal", label: "Termos e privacidade", panel: LegalPanel },
] as const;

/** Admin sections. Panels stay mounted so unsaved edits survive switching tabs. */
export function AdminTabs() {
  return (
    <Tabs defaultValue="requests" className="mt-8">
      <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        <TabsList className="inline-flex h-11 w-max rounded-full bg-muted p-1">
          {tabs.map((t) => (
            <TabsTrigger
              key={t.value}
              value={t.value}
              className="rounded-full px-4 data-[state=active]:bg-metal data-[state=active]:text-primary-foreground"
            >
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {tabs.map((t) => (
        <TabsContent key={t.value} value={t.value} forceMount className="mt-8 data-[state=inactive]:hidden">
          <t.panel />
        </TabsContent>
      ))}
    </Tabs>
  );
}
