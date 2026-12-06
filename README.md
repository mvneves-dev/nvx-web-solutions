<div align="center">

# NVX Web Solutions

**Presença digital profissional para negócios que querem crescer.**

Site institucional da NVX Web Solutions: serviços, portfólio e contato com orçamento preparado para envio pelo WhatsApp.

[Acessar o site](https://mvneves-dev.github.io/nvx-web-solutions/) · [Abrir o CMS](https://mvneves-dev.github.io/nvx-web-solutions/admin/)

[![Deploy no GitHub Pages](https://github.com/mvneves-dev/nvx-web-solutions/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/mvneves-dev/nvx-web-solutions/actions/workflows/deploy.yml)

</div>

## Visão geral

O NVX Web Solutions é uma SPA estática feita com React, Vite e TanStack Router. O site apresenta os serviços da agência, projetos demonstrativos, etapas de atendimento e informações de contato. O formulário valida os dados e abre uma conversa no WhatsApp com a mensagem pronta; o site não armazena solicitações.

Não há banco de dados ou servidor de aplicação. O conteúdo público é mantido em JSON no repositório, e o Sveltia CMS oferece uma interface visual para editar esses arquivos e enviar imagens.

## Recursos

- Layout responsivo com navegação entre as páginas institucionais.
- Catálogo de serviços e portfólio com filtros por categoria e visualização dos projetos.
- Formulário de orçamento com campos validados, opção de serviço pré-selecionada e mensagem pronta para o WhatsApp.
- FAQ, depoimentos, páginas legais e configurações de contato alimentados por conteúdo local.
- Sveltia CMS conectado ao GitHub para editar conteúdo e enviar imagens sem banco de dados.
- Deploy automático no GitHub Pages sempre que há alterações na branch `main`.

## Páginas

| Caminho                    | Conteúdo                         |
| -------------------------- | -------------------------------- |
| `/`                        | Página inicial                   |
| `/sobre`                   | Apresentação da NVX              |
| `/servicos`                | Serviços oferecidos              |
| `/portfolio`               | Projetos e filtros por categoria |
| `/como-funciona`           | Etapas de atendimento            |
| `/contato`                 | Informações de contato           |
| `/orcamento`               | Formulário de orçamento          |
| `/privacidade` e `/termos` | Informações legais               |

## Como o conteúdo chega ao site

```mermaid
flowchart LR
    Editor[Editor do site] --> CMS[Sveltia CMS]
    CMS --> Repo[Branch main<br/>JSON e imagens]
    Repo --> Actions[GitHub Actions<br/>npm ci e build]
    Actions --> Pages[GitHub Pages<br/>dist]
    Pages --> Visitor[Visitantes]
```

As edições salvas pelo CMS são commits no repositório. O workflow compila o site e publica o conteúdo atualizado no GitHub Pages. O build usa a base `/nvx-web-solutions/` e inclui `404.html` para que páginas internas também carreguem ao abrir ou atualizar a URL diretamente.

## Conteúdo e imagens

| Arquivo                                                | O que contém                                       |
| ------------------------------------------------------ | -------------------------------------------------- |
| [`site-settings.json`](src/content/site-settings.json) | Configurações públicas, como contato e WhatsApp    |
| [`services.json`](src/content/services.json)           | Títulos, descrições, ícones e imagens dos serviços |
| [`faqs.json`](src/content/faqs.json)                   | Perguntas e respostas frequentes                   |
| [`testimonials.json`](src/content/testimonials.json)   | Depoimentos publicados                             |
| [`portfolio.json`](src/content/portfolio.json)         | Projetos, categorias, imagens e links              |

Imagens enviadas pelo CMS ficam em `public/images/`. O CMS grava os caminhos públicos com o prefixo `/nvx-web-solutions/images/`, compatível com o endereço do site no GitHub Pages.

Os valores padrão e as regras de combinação segura com as configurações salvas ficam em [`src/lib/content.ts`](src/lib/content.ts) e [`src/lib/site.ts`](src/lib/site.ts).

## Editar pelo CMS

1. Abra o [Sveltia CMS](https://mvneves-dev.github.io/nvx-web-solutions/admin/).
2. Entre com uma conta GitHub que tenha permissão de escrita neste repositório.
3. Escolha **Sign in with Token** e crie um token fine-grained limitado a este repositório, com permissão **Contents: Read and write**.
4. Edite os JSONs ou envie imagens. Ao salvar na `main`, o deploy é iniciado automaticamente.

Não coloque o token em arquivos do projeto ou no repositório.

## Rodar localmente

Requisitos: Node.js 22 ou superior e npm.

```sh
git clone https://github.com/mvneves-dev/nvx-web-solutions.git
cd nvx-web-solutions
npm ci
npm run dev
```

Para gerar e visualizar o build de produção:

```sh
npm run build
npm run preview
```

Os arquivos publicados são gerados em `dist/`.

## Deploy

O workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) é executado em pushes para `main` e pode ser iniciado manualmente em **Actions**. Ele instala as dependências com `npm ci`, executa `npm run build` e publica `dist/`.

Na primeira configuração do repositório, selecione **Settings → Pages → Build and deployment → Source → GitHub Actions**.

## Tecnologias

React · TypeScript · Vite · TanStack Router · Tailwind CSS · React Hook Form · Zod · Sveltia CMS · GitHub Pages
