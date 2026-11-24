# NVX Web Solutions

Site institucional de uma agência digital, com catálogo de serviços, portfólio filtrável, solicitação de orçamento via WhatsApp e painel administrativo para editar o conteúdo do site.

[Ver demonstração na Cloudflare Workers](https://nvx-solutions.wbw.workers.dev/)

## O que o projeto oferece

- **Site institucional responsivo** com apresentação da agência, serviços, etapas de trabalho, planos, depoimentos, perguntas frequentes e canais de contato.
- **Portfólio interativo** com filtros por categoria, cards de projetos conceituais e ampliação das imagens.
- **Orçamento via WhatsApp** com validação dos campos e preenchimento inicial a partir do serviço ou pacote escolhido. O formulário abre uma mensagem pronta no WhatsApp e tenta registrar uma cópia da solicitação em segundo plano.
- **Painel administrativo** para gerenciar solicitações, conteúdo da home e das páginas internas, serviços, projetos, depoimentos, perguntas frequentes, contatos, configurações de orçamento, SEO, rodapé e páginas legais.
- **Identidade visual responsiva** com marca em SVG, imagens WebP, animações de entrada, duas faixas de texto em movimento e rolagem suave com Lenis. Os efeitos consideram as preferências de movimento reduzido.
- **SEO por página** com títulos, descrições e metadados para compartilhamento. As telas de autenticação e administração ficam fora da indexação.

## Tecnologias

| Camada | Tecnologias |
| --- | --- |
| Aplicação | React 19, TypeScript, TanStack Start e TanStack Router |
| Dados na interface | TanStack Query |
| Interface e movimento | Tailwind CSS, Radix UI, Lucide e Lenis |
| Formulários | React Hook Form e Zod |
| Banco, autenticação e arquivos | Supabase, PostgreSQL, Supabase Auth e Storage |
| Build e hospedagem | Vite, Cloudflare Vite Plugin, Wrangler e Cloudflare Workers |
| Testes | Vitest, Testing Library e PGlite |

## Arquitetura

O TanStack Start renderiza as páginas no servidor. O carregador da rota raiz reúne o conteúdo público e o compartilha com as seções do site. Os dados do painel são combinados com valores padrão, de modo que uma configuração ausente ou incompleta não deixe a página sem conteúdo.

O Supabase Auth gerencia a sessão. O acesso administrativo depende do papel `admin` em `user_roles`, e as operações do painel seguem as políticas de segurança por linha (RLS) do PostgreSQL.

As imagens estáticas acompanham o build em `public/media/`. Os buckets `site-media` e `portfolio` são privados. A rota `/api/public/media/*` entrega imagens permitidas do site e, no caso do portfólio, verifica se o projeto está publicado antes de servir sua imagem.

### Organização do repositório

| Caminho | Responsabilidade |
| --- | --- |
| [`src/routes/`](src/routes/) | Páginas públicas, autenticação, painel e rotas de API |
| [`src/components/site/`](src/components/site/) | Seções, formulários e interações do site público |
| [`src/components/admin/`](src/components/admin/) | Edição de conteúdo, projetos e solicitações |
| [`src/components/ui/`](src/components/ui/) | Componentes de interface reutilizáveis |
| [`src/lib/`](src/lib/) | Conteúdo padrão, SEO, mídia, portfólio e integração com WhatsApp |
| [`src/integrations/supabase/`](src/integrations/supabase/) | Clientes, tipos do banco e integração de autenticação |
| [`public/media/`](public/media/) | Imagens estáticas em WebP |
| [`drizzle/migrations/`](drizzle/migrations/) | Histórico SQL do esquema e das políticas RLS |
| [`wrangler.jsonc`](wrangler.jsonc) | Configuração do Worker e variáveis de runtime |

## Desenvolvimento local

Use Node.js 24 e instale as dependências na raiz do projeto.

```sh
npm install
```

A aplicação usa o projeto Supabase configurado em [`src/lib/supabase-project.ts`](src/lib/supabase-project.ts). Use as chaves desse mesmo projeto para executar a configuração atual.

| Variável | Onde configurar localmente | Uso |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | `.env.local` | URL usada pelo navegador. O Vite já usa a URL definida no projeto e valida este valor quando fornecido. |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | `.env.local` | Chave publicável usada no build e no navegador. |
| `SUPABASE_URL` | `wrangler.jsonc` ou `.dev.vars` | URL do Supabase usada no runtime do Worker. |
| `SUPABASE_PUBLISHABLE_KEY` | `.dev.vars` | Chave publicável usada no servidor para leituras e autenticação. |
| `SUPABASE_SERVICE_ROLE_KEY` | `.dev.vars` | Chave secreta usada exclusivamente no servidor para operações privilegiadas. |

Mantenha os segredos fora do Git e de variáveis com o prefixo `VITE_`. No Worker publicado, a chave de serviço deve ser configurada como segredo. Para testar recuperação de senha, autorize a URL de retorno `/reset-password` correspondente à origem usada no Supabase Auth.

```sh
npm run dev
```

## Validação e build

```sh
npm test
npx tsc --noEmit
npm run build
npm run preview
```

Os testes cobrem rotas, validação de orçamento, mensagens do WhatsApp, combinação do conteúdo e regras de acesso. Os testes de RLS executam o histórico SQL em um PostgreSQL local em memória com PGlite.

O build usa o Cloudflare Vite Plugin para empacotar o servidor SSR e os arquivos estáticos para o Worker `nvx-solutions`. O preview é local. As migrations mantêm o histórico do banco e ficam fora do fluxo de build e publicação.
