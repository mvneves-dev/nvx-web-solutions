import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/termos")({
  head: () =>
    pageHead({
      title: "Termos de uso | NVX Web Solutions",
      description: "Condições gerais de uso do site da NVX Web Solutions.",
      path: "/termos",
    }),
  component: TermosPage,
});

function TermosPage() {
  return <LegalPage kind="terms" />;
}
