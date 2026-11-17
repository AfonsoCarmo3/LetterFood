# Convenções de Código e Engenharia — LetterFood

Este documento define as regras inegociáveis de engenharia de software e estilo de código para toda a equipa do **LetterFood**. Todas as contribuições submetidas à branch `main` devem respeitar integralmente estes padrões.

---

## 1. Nomenclatura e Estrutura de Ficheiros

| Elemento | Padrão | Exemplo |
|---|---|---|
| **Componentes React** | `PascalCase.tsx` | `DishCard.tsx`, `ReviewList.tsx`, `Navbar.tsx` |
| **Páginas e Rotas** | `page.tsx`, `layout.tsx`, `route.ts` | Padrão App Router do Next.js |
| **Serviços e Clientes** | `camelCase.ts` ou `PascalCase.ts` | `client.ts`, `mock.ts`, `sapService.ts` |
| **Hooks Customizados** | `useCamelCase.ts` | `useAuth.ts`, `useDishSearch.ts` |
| **Utilitários e Tipos** | `camelCase.ts` | `utils.ts`, `formatters.ts`, `types/index.ts` |
| **Pastas** | `kebab-case` | `components/features/dish-reviews/` |

---

## 2. Separação Estrita de Responsabilidades

1. **Componentes de UI Não Contêm Lógica de Negócio:**
   - Componentes visuais (`src/components/ui/`) são puramente apresentacionais: recebem dados e callbacks via `props`.
   - É proibido realizar chamadas HTTP (`fetch`, `axios`) ou invocar endpoints de ERP diretamente dentro de componentes de UI.
2. **Camada de Serviços Centralizada (`src/services/`):**
   - Toda a comunicação com SAP, Moloni e n8n reside exclusivamente em `src/services/`.
   - Qualquer nova operação deve ser tipada na interface correspondente (`ISapService`, `IMoloniService`, `IN8nService`) e implementada tanto no cliente real como no cliente mock.
3. **Isolamento de Segredos no Servidor:**
   - Chaves privadas, passwords de ERP e tokens de sessão só podem ser manipulados em Server Actions ou Route Handlers (`src/app/api/`). Nunca no browser.

---

## 3. Qualidade de Código e TypeScript

- **TypeScript em Modo Strict:**
  - O uso de `any` é estritamente proibido. Usar tipos explícitos, genéricos ou `unknown` com asserção via schemas Zod.
- **Sem Código Morto ou Comentado:**
  - Não comitar blocos de código comentado. O histórico do Git existe para recuperar código antigo.
- **Zero Duplicação (DRY):**
  - Cálculos fiscais, formatação de moeda em euros (`€`), validação de NIF e composição de classes Tailwind (`cn()`) devem utilizar sempre as funções utilitárias partilhadas em `src/lib/`.
- **Validação de Entradas com Zod:**
  - Qualquer dado proveniente do utilizador (formulários) ou de APIs externas (SAP/Moloni) deve ser validado por schemas Zod antes do seu processamento.

---

## 4. Git Hooks e Verificação Automática

Antes de qualquer commit, o **Husky** e o **lint-staged** executam automaticamente:
```bash
eslint --fix
prettier --write
```
E o **Commitlint** valida a mensagem de commit de acordo com a convenção:
```text
tipo(âmbito opcional): mensagem curta em inglês
```
