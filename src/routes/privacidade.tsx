import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";
import { company } from "@/lib/site";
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
  return (
    <LegalPage
      title="Política de privacidade"
      intro="Transparência sobre os dados enviados por meio deste site, em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018)."
    >
      <div>
        <h2>1. Dados coletados</h2>
        <p>Ao preencher o formulário de contato, você nos informa:</p>
        <ul>
          <li>Nome e, opcionalmente, nome da empresa;</li>
          <li>Número de WhatsApp e e-mail;</li>
          <li>Serviço desejado e descrição do projeto.</li>
        </ul>
      </div>
      <div>
        <h2>2. Finalidade</h2>
        <p>
          Os dados são utilizados exclusivamente para responder à sua solicitação, elaborar propostas
          e manter contato sobre o serviço de seu interesse. Não vendemos nem compartilhamos seus dados
          para fins de publicidade.
        </p>
      </div>
      <div>
        <h2>3. WhatsApp</h2>
        <p>
          Ao enviar o formulário ou clicar em botões de WhatsApp, você é direcionado ao aplicativo
          WhatsApp, operado pela Meta, que possui sua própria política de privacidade.
        </p>
      </div>
      <div>
        <h2>4. Armazenamento e segurança</h2>
        <p>
          As solicitações ficam armazenadas em ambiente protegido, com acesso restrito ao responsável
          pela NVX Web Solutions.
        </p>
      </div>
      <div>
        <h2>5. Seus direitos</h2>
        <p>
          Você pode solicitar acesso, correção ou exclusão dos seus dados a qualquer momento pelo
          e-mail <a className="text-metal-light underline" href={`mailto:${company.email}`}>{company.email}</a>.
        </p>
      </div>
    </LegalPage>
  );
}
