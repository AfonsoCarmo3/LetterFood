# LetterFood 🍔

> Plataforma comunitária de descoberta e avaliação gastronómica ("O _Letterboxd_ da Comida") com gestão integrada de parceiros e faturação empresarial.
>
> **Unidade Curricular:** Implantação de Aplicações Informáticas Empresariais (IAIE)  
> **Licenciatura em Engenharia e Gestão de Sistemas de Informação (LEGISI) — 3.º Ano**  
> **Universidade do Minho — Ano Letivo 2026/2027**  
> **Equipa:** PL2 – Grupo 2

---

## 📖 Visão Geral

O **LetterFood** é uma aplicação web interativa focada na partilha e avaliação de experiências gastronómicas centradas no **prato específico** (e não apenas no restaurante).

A plataforma articula a experiência social do utilizador com dois sistemas empresariais externos:

1. **SAP S/4HANA (Servidor TUM CIT):** Gestão centralizada de Master Data e Parceiros de Negócio (_Business Partners_ com roles `FLCU01` para clientes) através de serviços OData v2 protegidos por CSRF tokens.
2. **Moloni:** Emissão automatizada e legalmente certificada de documentos fiscais (Faturas-Recibo, Recibos, Guias de Transporte) e controlo operacional de múltiplos armazéns via API REST com OAuth 2.0.
3. **n8n:** Automação em segundo plano para renovação proativa de tokens e orquestração de webhooks da subscrição Premium.

Para detalhes completos de requisitos e arquitetura, consulta [docs/ANALISE.md](file://docs/ANALISE.md).

---

## 🛠️ Stack Tecnológica

- **Frontend & Aplicação:** [Next.js](https://nextjs.org/) (App Router, Server Actions, Route Handlers) + [React](https://react.dev/)
- **Linguagem:** [TypeScript](https://www.typescriptlang.org/) (Strict Mode)
- **Estilos:** [Tailwind CSS](https://tailwindcss.com/)
- **Validação de Dados:** [Zod](https://zod.dev/) + [React Hook Form](https://react-hook-form.com/)
- **Cliente HTTP:** [Axios](https://axios-http.com/)
- **Ícones:** [Lucide React](https://lucide.dev/)
- **Qualidade de Código:** ESLint, Prettier, Husky, lint-staged, Commitlint
- **Testes Automatizados:** [Vitest](https://vitest.dev/) + React Testing Library + jsdom
- **Gestor de Pacotes:** `pnpm` (versão 12.x)

---

## 🚀 Como Executar o Projeto

### 1. Pré-requisitos

- **Node.js:** Versão 22.x LTS (ver [`.nvmrc`](file://.nvmrc)). Se usares `nvm`, corre:
  ```bash
  nvm use
  ```
- **pnpm:** Versão 12.x instalada:
  ```bash
  npm install -g pnpm
  ```

### 2. Clonar e Instalar Dependências

```bash
git clone https://github.com/AfonsoCarmo3/LetterFood.git
cd LetterFood
pnpm install
```

### 3. Configurar Variáveis de Ambiente

Cria o teu ficheiro `.env.local` a partir do modelo de exemplo:

```bash
cp .env.example .env.local
```

> **Nota:** Por defeito, `USE_MOCK_SAP=true` e `USE_MOCK_MOLONI=true` vêm ativados no `.env.local`, permitindo desenvolver e testar toda a aplicação localmente sem depender de conectividade com os servidores externos.

### 4. Iniciar o Servidor de Desenvolvimento

```bash
pnpm dev
```

Acede a [http://localhost:3000](http://localhost:3000) no teu browser.

---

## 📜 Scripts Disponíveis

| Comando             | Descrição                                                 |
| ------------------- | --------------------------------------------------------- |
| `pnpm dev`          | Inicia o servidor local de desenvolvimento em modo rápido |
| `pnpm build`        | Compila a aplicação para produção                         |
| `pnpm start`        | Arranca o servidor em modo de produção                    |
| `pnpm lint`         | Analisa o código com o ESLint                             |
| `pnpm format`       | Formata todo o código com o Prettier                      |
| `pnpm format:check` | Verifica se há ficheiros fora das normas de formatação    |
| `pnpm typecheck`    | Valida todos os tipos TypeScript (`tsc --noEmit`)         |
| `pnpm test`         | Executa a suite de testes automatizados com o Vitest      |
| `pnpm test:watch`   | Executa os testes em modo interativo contínuo             |

---

## 📂 Estrutura de Pastas

```
├── .github/              # Configurações do GitHub (CI Actions, PR templates)
├── .husky/               # Git hooks automatizados (pre-commit e commit-msg)
├── Contexto/             # Documentação oficial e enunciados da UC (fonte de verdade)
├── docs/                 # Documentos formais de análise e arquitetura (ANALISE.md)
├── public/               # Ativos estáticos públicos (imagens, ícones)
├── src/
│   ├── app/              # Rotas e páginas (App Router do Next.js)
│   ├── components/       # Componentes React
│   │   ├── ui/           # Componentes base reutilizáveis (botões, inputs, cards)
│   │   ├── layout/       # Componentes de layout (Navbar, Footer, Sidebar)
│   │   └── features/     # Módulos por funcionalidade (reviews, foodlists, cart)
│   ├── config/           # Configurações globais e validação de env com Zod
│   ├── lib/              # Funções utilitárias (cn, helpers de formatação)
│   ├── services/         # Camada de integração com sistemas externos
│   │   ├── sap/          # Cliente OData SAP, endpoints e mocks
│   │   ├── moloni/       # Cliente REST Moloni, endpoints e mocks
│   │   └── n8n/          # Integração de automação e webhooks
│   ├── test/             # Configuração e setup de testes (Vitest)
│   └── types/            # Definições centrais de tipos de dados (TypeScript)
├── .env.example          # Modelo documentado de variáveis de ambiente
├── .nvmrc                # Versão recomendada do Node.js
├── package.json          # Metadados e scripts do projeto
└── vitest.config.mts     # Configuração do Vitest
```

---

## 👥 Elementos da Equipa (PL2 - Grupo 2)

- **Mariana Esteves (A110322)** — Gestora de Projeto e Desenvolvedora
- **João Carmo (A111887)** — Desenvolvedor
- **Maria Luísa Marques (A110221)** — Desenvolvedora
- **Gustavo von Hafe (A112129)** — Desenvolvedor
- **Guilherme Almeida (A111214)** — Desenvolvedor
