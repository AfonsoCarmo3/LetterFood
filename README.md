# LetterFood 🍔

> Plataforma comunitária de descoberta e avaliação gastronómica ("O _Letterboxd_ da Comida") com integração empresarial com **SAP S/4HANA** e **Moloni**.
>
> **Unidade Curricular:** Implantação de Aplicações Informáticas Empresariais (IAIE) — 3.º Ano LEGISI  
> **Universidade do Minho — Ano Letivo 2026/2027** | **PL2 – Grupo 2**

---

## ⚡ Quickstart (Arrancar em 1 Minuto)

Para colocares o projeto a correr imediatamente com **Docker** (recomendado):

```bash
# 1. Clonar o repositório
git clone https://github.com/AfonsoCarmo3/LetterFood.git
cd LetterFood

# 2. Criar o ficheiro de variáveis locais a partir do modelo
cp .env.example .env.local

# 3. Arrancar a aplicação
docker compose up --build
```

🌐 **Onde aceder:** Abre o teu browser em [**http://localhost:3000**](http://localhost:3000)  
🛑 **Para desligar:** Pressiona `Ctrl + C` no terminal ou executa:

```bash
docker compose down
```

> **Nota:** Por defeito, o projeto arranca em **Modo Mock** (`USE_MOCK_SAP=true` e `USE_MOCK_MOLONI=true`), permitindo programar e testar tudo **100% offline** sem necessidade de VPN ou credenciais reais imediatas.

---

## 💻 Arranque Alternativo (Sem Docker)

Se preferires correr diretamente na tua máquina com Node.js:

### Pré-requisitos

- **Node.js:** Versão 22.x LTS (se usares `nvm`, executa `nvm use`).
- **pnpm:** Versão 12.x (`npm install -g pnpm`).

### Comandos

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Acede a [**http://localhost:3000**](http://localhost:3000).

---

## 📚 Documentação do Projeto

| Documento                                             | Descrição                                                                                              |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| [**docs/ANALISE.md**](file://docs/ANALISE.md)         | Enquadramento do LetterFood, requisitos funcionais/não funcionais e critérios de avaliação da UC.      |
| [**docs/INTEGRACOES.md**](file://docs/INTEGRACOES.md) | Guia técnico das APIs: SAP OData (TUM), Moloni REST (OAuth2), fluxos de tokens e Mocks.                |
| [**docs/CONVENCOES.md**](file://docs/CONVENCOES.md)   | Regras de código da equipa: sem `any`, sem lógica de negócio na UI, nomenclatura e TypeScript estrito. |
| [**CONTRIBUTING.md**](file://CONTRIBUTING.md)         | Guia do Git: fluxo de branches (`feat/...`), regras de Pull Request e Conventional Commits.            |

---

## 📜 Scripts do Projeto

| Comando             | O que faz                                             |
| ------------------- | ----------------------------------------------------- |
| `pnpm dev`          | Arranca o servidor local com hot-reload               |
| `pnpm build`        | Compila o projeto para produção                       |
| `pnpm test`         | Executa os testes automatizados com o Vitest          |
| `pnpm lint`         | Analisa a conformidade do código via ESLint           |
| `pnpm format`       | Formata o código automaticamente com o Prettier       |
| `pnpm format:check` | Confirma se todos os ficheiros estão bem formatados   |
| `pnpm typecheck`    | Valida todos os tipos TypeScript sem emitir ficheiros |

---

## 📂 Arquitetura de Pastas

```
├── .github/              # CI Actions e templates de PR / Issues
├── .husky/               # Git hooks (pre-commit e commit-msg automáticos)
├── Contexto/             # Documentação oficial e enunciados da UC (intactos)
├── docs/                 # Documentação técnica e convenções de engenharia
├── public/               # Ativos estáticos públicos
├── src/
│   ├── app/              # Rotas e páginas (Next.js App Router)
│   ├── components/       # Componentes React (ui, layout, features)
│   ├── config/           # Validação tipada de variáveis de ambiente com Zod
│   ├── lib/              # Utilitários partilhados (cn, helpers)
│   ├── services/         # Clientes e mocks das integrações (SAP, Moloni, n8n)
│   ├── test/             # Configurações de testes unitários
│   └── types/            # Definições de tipos centrais (TypeScript)
├── Dockerfile            # Multi-stage build para Next.js (Node 22 Alpine)
├── docker-compose.yml    # Orquestração do contentor de desenvolvimento
└── package.json          # Dependências e scripts
```

---

## 👥 Equipa de Desenvolvimento (PL2 - Grupo 2)

- **Mariana Esteves (A110322)** — Gestora de Projeto e Desenvolvedora
- **João Carmo (A111887)** — Desenvolvedor
- **Maria Luísa Marques (A110221)** — Desenvolvedora
- **Gustavo von Hafe (A112129)** — Desenvolvedor
- **Guilherme Almeida (A111214)** — Desenvolvedor
