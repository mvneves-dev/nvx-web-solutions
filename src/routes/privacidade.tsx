import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/privacidade")({
  head: () =>
    pageHead({
      title: "Política de privacidade | NVX Web Solutions",
      description: "Saiba como a NVX Web Solutions coleta, utiliza e protege os dados enviados pelo site.",
      path: "/privacidade",
    }),
  component: PrivacidadePage,
});

function PrivacidadePage() {
  return <LegalPage kind="privacy" />;
}
