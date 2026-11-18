import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";
import { company } from "@/lib/site";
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
  return (
    <LegalPage title="Termos de uso" intro="Condições gerais para utilização deste site.">
      <div>
        <h2>1. Sobre o site</h2>
        <p>
          Este site apresenta a {company.name} e seus serviços digitais. As informações têm caráter
          informativo e não constituem proposta comercial.
        </p>
      </div>
      <div>
        <h2>2. Orçamentos e contratações</h2>
        <p>
          Valores, prazos e condições de cada serviço são definidos em proposta personalizada,
          enviada após conversa com o cliente.
        </p>
      </div>
      <div>
        <h2>3. Portfólio</h2>
        <p>
          Os projetos identificados como “Demonstração” ou “Projeto conceitual” foram criados para
          ilustrar o tipo de trabalho realizado e não representam clientes reais.
        </p>
      </div>
      <div>
        <h2>4. Propriedade intelectual</h2>
        <p>
          A marca, os textos e os elementos visuais deste site pertencem à {company.name} e não podem
          ser reproduzidos sem autorização.
        </p>
      </div>
      <div>
        <h2>5. Contato</h2>
        <p>
          Dúvidas sobre estes termos podem ser enviadas para{" "}
          <a className="text-metal-light underline" href={`mailto:${company.email}`}>{company.email}</a>.
        </p>
      </div>
    </LegalPage>
  );
}
