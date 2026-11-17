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

### Documentação de Suporte

- [docs/ANALISE.md](file://docs/ANALISE.md) — Análise completa de requisitos de negócio e enquadramento pedagógico
- [docs/INTEGRACOES.md](file://docs/INTEGRACOES.md) — Especificação técnica dos endpoints SAP, Moloni e n8n
- [docs/CONVENCOES.md](file://docs/CONVENCOES.md) — Guia de estilo, boas práticas e regras de código para a equipa
- [CONTRIBUTING.md](file://CONTRIBUTING.md) — Guia de Git, Conventional Commits e Pull Requests

---

## 🐳 Como Executar com Docker (Recomendado)

O projeto está totalmente contentorizado para garantir que qualquer colega da equipa o executa imediatamente, sem necessidade de configurar dependências locais:

### 1. Clonar e Configurar Ambiente

```bash
git clone https://github.com/AfonsoCarmo3/LetterFood.git
cd LetterFood
cp .env.example .env.local
```

### 2. Iniciar o Contentor (com Hot Reload)

```bash
docker compose up --build
```

Acede a [http://localhost:3000](http://localhost:3000). Todas as alterações no código refletem-se instantaneamente na aplicação via _hot reload_.

### 3. Parar o Contentor

```bash
docker compose down
```

---

## 💻 Como Executar Localmente (Sem Docker)

### Pré-requisitos

- **Node.js:** Versão 22.x LTS (ver [`.nvmrc`](file://.nvmrc)). Executa `nvm use`.
- **pnpm:** Versão 12.x (`npm install -g pnpm`).

### Passos

```bash
# 1. Instalar dependências
pnpm install

# 2. Configurar variáveis de ambiente
cp .env.example .env.local

# 3. Arrancar servidor de desenvolvimento
pnpm dev
```

Acede a [http://localhost:3000](http://localhost:3000).

---

## ⚙️ Variáveis de Ambiente (`.env.local`)

Por defeito, o ficheiro [`.env.example`](file://.env.example) vem configurado com:

- `USE_MOCK_SAP=true`
- `USE_MOCK_MOLONI=true`

Isto permite a qualquer elemento da equipa desenvolver e testar o LetterFood **100% offline**, sem necessitar de acesso imediato à VPN ou servidores da universidade. Quando as credenciais reais forem atribuídas, basta preencher os respetivos campos e desligar o modo mock.

---

## 📜 Scripts Disponíveis

| Comando             | Descrição                                              |
| ------------------- | ------------------------------------------------------ |
| `pnpm dev`          | Inicia o servidor local Next.js em desenvolvimento     |
| `pnpm build`        | Compila a aplicação para produção                      |
| `pnpm start`        | Inicia a aplicação compilada                           |
| `pnpm lint`         | Analisa a conformidade do código via ESLint            |
| `pnpm format`       | Formata o código automaticamente com o Prettier        |
| `pnpm format:check` | Verifica a formatação do código                        |
| `pnpm typecheck`    | Validação estrita de tipos TypeScript (`tsc --noEmit`) |
| `pnpm test`         | Executa a suite de testes automatizados com o Vitest   |
| `pnpm test:watch`   | Executa os testes em modo contínuo                     |

---

## 📂 Estrutura de Pastas

```
├── .github/              # CI Actions e templates de PR / Issues
├── .husky/               # Git hooks automatizados (pre-commit e commit-msg)
├── Contexto/             # Documentação e enunciados oficiais da UC
├── docs/                 # Documentos de análise, integrações e convenções
├── public/               # Ficheiros estáticos
├── src/
│   ├── app/              # Rotas e páginas (Next.js App Router)
│   ├── components/       # Componentes React (ui, layout, features)
│   ├── config/           # Validação tipada de variáveis de ambiente com Zod
│   ├── lib/              # Funções utilitárias partilhadas (cn, helpers)
│   ├── services/         # Clientes e mocks para SAP, Moloni e n8n
│   ├── test/             # Configurações de testes unitários
│   └── types/            # Definições centrais de tipos de dados (TypeScript)
├── Dockerfile            # Multi-stage build para Next.js
├── docker-compose.yml    # Orquestração do contentor de desenvolvimento
├── .env.example          # Modelo seguro de variáveis de ambiente
└── package.json          # Dependências e scripts
```

---

## 👥 Elementos da Equipa (PL2 - Grupo 2)

- **Mariana Esteves (A110322)** — Gestora de Projeto e Desenvolvedora
- **João Carmo (A111887)** — Desenvolvedor
- **Maria Luísa Marques (A110221)** — Desenvolvedora
- **Gustavo von Hafe (A112129)** — Desenvolvedor
- **Guilherme Almeida (A111214)** — Desenvolvedor
