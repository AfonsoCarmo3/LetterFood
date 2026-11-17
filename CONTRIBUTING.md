# Guia de Contribuição — LetterFood

Este documento define o fluxo de trabalho Git e as normas de colaboração para a equipa do **LetterFood**. O cumprimento destas regras assegura que o repositório se mantém sempre estável, rastreável e sem conflitos de merge.

---

## 🌳 Fluxo de Branches

1. A branch `main` é protegida e contém sempre código funcional pronto a apresentar. **Nunca fazer commits diretos na `main`**.
2. Qualquer nova tarefa deve ser desenvolvida numa branch dedicada a partir da `main` atualizada:
   - Novas funcionalidades: `feat/nome-da-tarefa` (ex.: `feat/catalog-search`, `feat/sap-customer-sync`)
   - Correção de bugs: `fix/nome-do-bug` (ex.: `fix/csrf-token-expiration`)
   - Documentação: `docs/nome-do-documento` (ex.: `docs/relatorio-ma2`)
   - Tarefas de manutenção ou dependências: `chore/nome-da-tarefa` (ex.: `chore/update-dependencies`)

---

## 📝 Convenção de Commits (Conventional Commits)

O repositório utiliza **Commitlint** e **Husky** para validar automaticamente as mensagens de commit. Qualquer mensagem que não cumpra o padrão será rejeitada no momento do commit.

### Formato Obrigatório:

```text
tipo(âmbito opcional): descrição curta em inglês (imperativo)
```

### Tipos Permitidos:

- **`feat:`** Introdução de uma nova funcionalidade (ex.: `feat: add dish review submission form`)
- **`fix:`** Correção de um erro/bug (ex.: `fix: resolve moloni oauth token refresh issue`)
- **`docs:`** Alterações exclusivamente na documentação (ex.: `docs: update architecture diagram`)
- **`style:`** Formatação de código sem impacto na lógica (espaços, ponto e vírgula)
- **`refactor:`** Refatoração de código sem adicionar funcionalidades nem corrigir bugs
- **`test:`** Adição ou correção de testes automatizados (ex.: `test: add unit tests for sap client`)
- **`chore:`** Atualizações de tarefas de build, pacotes ou ferramentas auxiliares (ex.: `chore: update pnpm lockfile`)

---

## 🔄 Fluxo de Pull Requests (PR)

1. Antes de abrir o PR, garantir que os comandos locais passam sem erros:
   ```bash
   pnpm format:check
   pnpm lint
   pnpm typecheck
   pnpm test
   pnpm build
   ```
2. Fazer push da branch:
   ```bash
   git push origin feat/minha-tarefa
   ```
3. Abrir um **Pull Request** para a branch `main` no GitHub.
4. Preencher o template do PR explicando o que foi feito e como testar.
5. Aguardar que o pipeline de **CI (GitHub Actions)** termine a verde.
6. Solicitar a revisão de pelo menos um colega de equipa antes de efetuar o merge.
