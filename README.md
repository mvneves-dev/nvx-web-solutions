# NVX Web Solutions

Site institucional da NVX Web Solutions, desenvolvido com React, Vite e TanStack Router. O projeto gera uma SPA estática para hospedagem no GitHub Pages, sem banco de dados ou servidor de aplicação.

- **Site:** https://mvneves-dev.github.io/nvx-web-solutions/
- **CMS:** https://mvneves-dev.github.io/nvx-web-solutions/admin/

## Desenvolvimento local

Requisitos: Node.js 22 ou superior e npm.

```sh
npm ci
npm run dev
```

Para gerar e visualizar a versão de produção:

```sh
npm run build
npm run preview
```

O resultado fica em `dist/`. O build também cria `dist/404.html` para que rotas diretas funcionem no GitHub Pages.

## Conteúdo e imagens

O conteúdo público é mantido em JSON no repositório:

- `src/content/site-settings.json`: configurações públicas do site;
- `src/content/services.json`: serviços;
- `src/content/faqs.json`: perguntas frequentes;
- `src/content/testimonials.json`: depoimentos;
- `src/content/portfolio.json`: projetos do portfólio.

Os valores padrão e a composição das configurações ficam em `src/lib/content.ts` e `src/lib/site.ts`. Imagens enviadas pelo CMS são salvas em `public/images/` e publicadas em `/nvx-web-solutions/images/`.

## Edição pelo CMS

Acesse o [Sveltia CMS](/nvx-web-solutions/admin/) e entre com uma conta GitHub que tenha permissão de escrita neste repositório. Na tela de entrada, use **Sign in with Token** e gere um token do tipo fine-grained com acesso ao repositório e permissão **Contents: Read and write**.

O CMS edita os arquivos JSON em `src/content/` e envia imagens para `public/images/`. As alterações salvas na branch `main` iniciam automaticamente uma nova publicação.

## Publicação

O workflow [Deploy to GitHub Pages](.github/workflows/deploy.yml) executa em cada push para `main` e também pode ser iniciado manualmente em **Actions**. Ele instala as dependências com `npm ci`, executa o build e publica `dist/`.

No repositório, configure **Settings → Pages → Build and deployment → Source: GitHub Actions** para habilitar a publicação.

## Estrutura principal

- `src/routes/`: páginas e rotas do site;
- `src/components/site/`: componentes visuais;
- `src/content/`: conteúdo público em JSON;
- `public/admin/`: interface e configuração do Sveltia CMS;
- `public/images/`: imagens do site e uploads do CMS;
- `.github/workflows/deploy.yml`: build e deploy no GitHub Pages.
