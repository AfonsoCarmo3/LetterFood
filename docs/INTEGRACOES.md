# Guia Técnico de Integrações — LetterFood

Este documento especifica a arquitetura técnica, os contratos de API, os mecanismos de autenticação e os procedimentos operacionais para a integração do **LetterFood** com os sistemas externos **Moloni**, **SAP S/4HANA (TUM)** e **n8n**.

---

## 1. Arquitetura de Desacoplamento e Mocks

Para permitir o desenvolvimento contínuo da equipa sem depender da disponibilidade de servidores externos ou da emissão imediata de credenciais de produção/sandbox, a aplicação implementa o padrão **Factory / Service Abstraction**:

```
                       ┌─────────────────────────────────────┐
                       │    Application Service Interface    │
                       │     (ISapService / IMoloniService)  │
                       └──────────────────┬──────────────────┘
                                          │
                 ┌────────────────────────┴────────────────────────┐
                 ▼                                                 ▼
     ┌────────────────────────┐                       ┌────────────────────────┐
     │      Live Client       │                       │      Mock Client       │
     │  (Axios + Real APIs)   │                       │  (In-Memory Simulation)│
     │   USE_MOCK_* = false   │                       │   USE_MOCK_* = true    │
     └────────────────────────┘                       └────────────────────────┘
```

- **Variáveis de Controlo (`.env.local`):**
  - `USE_MOCK_SAP=true` (ativa simulação de catálogo e Business Partners)
  - `USE_MOCK_MOLONI=true` (ativa simulação de clientes e faturas-recibo)
- **Modo Produção/Real:** Basta preencher as credenciais no `.env.local` e alterar as flags para `false`. O código de negócio não sofre qualquer alteração.

---

## 2. Integração Moloni (REST API v1)

### 2.1 Enquadramento e Responsabilidades
O **Moloni** é o sistema responsável pela vertente fiscal e documental do LetterFood:
- Registo de clientes com validação de NIF português e morada.
- Emissão certificada de **Faturas-Recibo** (`invoiceReceipts`) correspondentes à subscrição do Plano Premium (10 €/mês) ou à compra de refeições.
- Obtenção do link público do PDF oficial do documento fiscal.

### 2.2 Autenticação (OAuth 2.0 — Aplicações Nativas)
- **Base URL:** `https://api.moloni.pt/v1`
- **Fluxo de Concessão Inicial (`grant_type=password`):**
  - Método: `GET` ou `POST` para `https://api.moloni.pt/v1/grant/?grant_type=password`
  - Parâmetros:
    - `client_id`: ID da aplicação registada em Moloni Developers
    - `client_secret`: Segredo da aplicação
    - `username`: Email da conta de testes
    - `password`: Palavra-passe da conta
  - Resposta:
    ```json
    {
      "access_token": "abc123token...",
      "refresh_token": "def456refresh...",
      "expires_in": 3600,
      "token_type": "Bearer"
    }
    ```
- **Renovação de Token (`grant_type=refresh_token`):**
  - Validade do `access_token`: 1 hora.
  - Validade do `refresh_token`: 14 dias.
- **Invocação dos Endpoints de Recurso:**
  - O Moloni aceita o token via query parameter: `https://api.moloni.pt/v1/<endpoint>/?access_token=<token>&json=true`
  - Payload enviado via `POST` com `Content-Type: application/json`.

### 2.3 Checklist para a Equipa (O que fazer no Moloni)
1. Registar conta em [https://www.moloni.pt](https://www.moloni.pt).
2. **Atenção ao NIF:** Usar o formato de estudante da Universidade do Minho (ex.: `XXXXXXXXX_UM`, confirmar com o docente) para atribuição de conta de teste educacional.
3. Aceder a [https://www.moloni.pt/dev/](https://www.moloni.pt/dev/), criar uma aplicação do tipo **Nativa** e obter:
   - `client_id`
   - `client_secret`
4. Obter o `company_id` da empresa de teste criada.
5. Inserir estes valores no ficheiro `.env.local`.

---

## 3. Integração SAP S/4HANA (Servidor TUM)

### 3.1 Enquadramento e Responsabilidades
O **SAP** atua como ERP central para Master Data:
- Catálogo de artigos/produtos alimentares através do serviço OData `UI_PRODUCTLIST`.
- Gestão central de parceiros de negócio através do serviço `MD_BUSINESSPARTNER_SRV`:
  - Clientes da plataforma: role `FLCU01`
  - Fornecedores/Restaurantes: role `BBP000`

### 3.2 Protocolo de Comunicação e Parâmetros
- **Base URL:** `https://s20.gb.ucc.cit.tum.de`
- **Cabeçalho Obrigatório:** `sap-client: 305`
- **Autenticação:** HTTP Basic Auth (Utilizador `LEARN-###` e respetiva password atribuída).
- **Formato de Dados:** OData v2 (`$format=json`).

### 3.3 Mecanismo de Escrita em Duas Fases (CSRF Token)
O servidor SAP rejeita qualquer operação `POST`/`PUT` que não apresente um token de proteção CSRF válido e os cookies da respetiva sessão:
1. **Fase 1 (Handshake):**
   - Pedido `GET` a `https://s20.gb.ucc.cit.tum.de/sap/opu/odata/sap/MD_BUSINESSPARTNER_SRV/`
   - Headers:
     - `Authorization: Basic <base64>`
     - `sap-client: 305`
     - `X-CSRF-Token: fetch`
   - Extrair o cabeçalho de resposta `x-csrf-token` e reter os cookies (`set-cookie`).
2. **Fase 2 (Submissão):**
   - Pedido `POST` ao endpoint de criação (ex.: `.../C_BusinessPartner`)
   - Headers:
     - `Authorization: Basic <base64>`
     - `sap-client: 305`
     - `X-CSRF-Token: <token_extraído>`
     - `Cookie: <cookies_da_fase_1>`
     - `Content-Type: application/json`
   - O SAP cria o registo em modo **draft** permitindo atualizações subsequentes.

### 3.4 Checklist para a Equipa (O que fazer no SAP)
1. Confirmar com a docente responsável o utilizador `LEARN-###` atribuído ao grupo PL2-G2 e a palavra-passe inicial.
2. Caso a password expire ou necessite de reposição, solicitar ao docente da aula prática.
3. Testar a ligação através de uma coleção partilhada no Postman antes de desligar o modo mock.

---

## 4. Integração n8n (Orquestrador de Automação)

### 4.1 Enquadramento e Responsabilidades
O **n8n** é utilizado como middleware de automação assíncrona:
- **Renovação Proativa de Tokens:** Um workflow agendado verifica a expiração dos tokens do Moloni e aciona a renovação antes de expirarem.
- **Healthcheck SAP:** Validação de conectividade com os serviços OData do servidor TUM.
- **Webhooks:** Receção de eventos de checkout de subscrição para orquestração em segundo plano.

### 4.2 Fallback Local
Se o servidor n8n local (`http://localhost:5678`) não estiver a correr, a camada de aplicação Next.js executa a renovação e validação localmente de forma transparente, garantindo que o LetterFood nunca fica bloqueado.

## 5. Compra do LetterFood Pro (Frontend → SAP + Moloni)

O frontend (`/planos` → `CheckoutModal`) já recolhe os dados de faturação, valida NIF e código postal e chama `checkoutService.purchaseSubscription()` (`src/services/checkout`).

- **Modo simulação (por omissão):** `NEXT_PUBLIC_USE_MOCK_CHECKOUT=true`. O browser executa os passos contra os mocks existentes de SAP e Moloni.
- **Modo real:** `NEXT_PUBLIC_USE_MOCK_CHECKOUT=false`. O browser faz `POST /api/checkout/subscription` com um `CheckoutRequest` e espera um `CheckoutResult` (ver `src/services/checkout/types.ts`). As credenciais SAP/Moloni ficam só no servidor.

A rota `POST /api/checkout/subscription` (`src/app/api/checkout/subscription/route.ts`) já existe. Valida o pedido com Zod (`src/services/checkout/schema.ts`, o mesmo esquema do formulário) e executa `runCheckout()` (`src/services/checkout/flow.ts`), por esta ordem:

1. `sapService.getCustomerByVat(nif)` ou `sapService.createCustomer(buildSapBusinessPartnerPayload(customer))`
2. `moloniService.getCustomerByVat(nif)` ou `moloniService.createCustomer(buildMoloniCustomerPayload(customer))`
3. `moloniService.createInvoiceReceipt(buildMoloniInvoiceReceiptPayload(request, moloniCustomerId))`
4. `n8nService.triggerSubscriptionWebhook(orderId, ...)`

Cada serviço segue a sua própria flag (`USE_MOCK_SAP`, `USE_MOCK_MOLONI`), por isso é possível ligar o SAP real e manter o Moloni em simulação. Responde `400` a pedidos inválidos e `502` quando um sistema externo falha.

### 5.1 Ligar o SAP real (passo a passo)

1. Criar `.env.local` com `USE_MOCK_SAP=false`, `SAP_USER`, `SAP_PASSWORD` e `NEXT_PUBLIC_USE_MOCK_CHECKOUT=false` (manter `USE_MOCK_MOLONI=true`).
2. `docker compose up -d --force-recreate app` (as variáveis só são lidas no arranque).
3. Abrir `/api/health/integrations` e confirmar `sap.mode: "live"` com produtos.
4. Comprar o Pro em `/planos`: o Business Partner é criado no SAP (procurar no SAP pelo NIF em `SearchTerm1`).

Os builders de payload (`src/services/checkout/payloads.ts`) já estão prontos e testados. O servidor só tem de preencher os IDs que dependem da conta Moloni: `company_id`, `document_set_id`, `product_id`, `tax_id` e `payment_method_id`.

A autenticação segue o mesmo padrão (`src/services/auth`, `NEXT_PUBLIC_USE_MOCK_AUTH`): `POST /api/auth/login` e `POST /api/auth/register` devolvem `{ user }`.

