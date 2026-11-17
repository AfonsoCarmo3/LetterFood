# LetterFood — Análise de Requisitos e Arquitetura de Sistemas

> **Unidade Curricular:** Implantação de Aplicações Informáticas Empresariais (IAIE)  
> **Curso:** Licenciatura em Engenharia e Gestão de Sistemas de Informação (LEGISI) — 3.º Ano  
> **Instituição:** Escola de Engenharia, Universidade do Minho (Ano Letivo 2026/2027)  
> **Equipa:** PL2 – Grupo 2  
> **Elementos:**
> - João Carmo (A111887) — Desenvolvedor (Mockups da aplicação)
> - Maria Luísa Marques (A110221) — Desenvolvedora (Listagem de APIs e Arquitetura SAP)
> - Gustavo von Hafe (A112129) — Desenvolvedor (Listagem e Validação APIs Moloni, Integração de Faturação)
> - Mariana Esteves (A110322) — Gestora de Projeto e Desenvolvedora (Modelação de Processos)
> - Guilherme Almeida (A111214) — Desenvolvedor (Definição da Arquitetura Tecnológica)

---

## 1. Introdução e Enquadramento do Projeto

O projeto **LetterFood** insere-se no âmbito da unidade curricular de Implantação de Aplicações Informáticas Empresariais (IAIE). O seu propósito central é a conceção, desenvolvimento e implementação de uma solução digital integrada que articula múltiplos sistemas empresariais heterogéneos: um ERP de gestão empresarial global (**SAP**), um software de faturação e gestão comercial certificado (**Moloni**) e uma plataforma de automação de fluxos de trabalho (**n8n**), orquestrados através de uma aplicação web desenvolvida em **React / Next.js**.

A documentação base deste projeto tem como fontes de verdade os documentos fornecidos pela equipa docente:
- [Enunciado_26_27_V1.pdf](file://Contexto/Enunciado_26_27_V1.pdf)
- [GuiaTec_26_27_V1-1.pdf](file://Contexto/GuiaTec_26_27_V1-1.pdf)
- [Regulamento_26_27_V1.pdf](file://Contexto/Regulamento_26_27_V1.pdf)
- [IAIE_MA1.pdf](file://Contexto/IAIE_MA1.pdf) (Relatório do Momento de Avaliação 1 do grupo)
- [PL3 G4 Relat.pdf](file://Contexto/PL3%20G4%20Relat.pdf) (Relatório de referência com nota 19)

---

## 2. Visão do Produto e Problema de Negócio

### 2.1 O Conceito: "O *Letterboxd* da Comida"
As plataformas habituais de restauração concentram a avaliação quase exclusivamente no estabelecimento comercial e no serviço geral. O **LetterFood** inova ao deslocar o foco para os **pratos e experiências gastronómicas individuais**. 

A plataforma funciona como uma rede social e espaço de descoberta gastronómica:
1. **Registo de Comidas Provadas:** Diário visual com histórico de pratos experimentados pelo utilizador.
2. **Avaliações e Críticas:** Publicação de reviews detalhadas com fotografia, texto crítico, classificação (1 a 5 estrelas) e interação comunitária (comentários e "gostos").
3. **Listas Gastronómicas Personalizadas (*FoodLists*):** Criação e partilha de listas temáticas (ex.: *"Melhores Francesinhas do Minho"*, *"Sobremesas Imperdíveis"*).
4. **Descoberta e Pesquisa:** Filtros geográficos (ex.: "Braga", "Porto") e por tipologia de prato/cozinha.
5. **Perfil do Utilizador:** Indicadores de atividade (número de pratos provados, listas criadas, seguidores e utilizadores seguidos).

### 2.2 Modelo de Negócio e Monetização
Para conferir sustentabilidade ao negócio e justificar a integração transacional com sistemas de faturação e ERP, o LetterFood incorpora:
- **Subscrição Premium (10 €/mês):** Serviço pago que desbloqueia mecânicas de gamificação (badges exclusivos), acesso prioritário a reviews de especialistas e, fundamentalmente, vales de desconto e códigos promocionais em restaurantes parceiros aderentes.
- **Encomenda e Pagamento de Refeições/Pratos:** Encomenda direta de produtos/pratos com pagamento eletrónico e emissão legal de documentos de faturação.

---

## 3. Arquitetura da Solução e Papel dos Sistemas

```
                            ┌───────────────────────────────────────────────┐
                            │            LetterFood Client Layer            │
                            │      (Next.js React Frontend / Tailwind)      │
                            └───────────────────────┬───────────────────────┘
                                                    │
                                                    ▼
                            ┌───────────────────────────────────────────────┐
                            │        Next.js Application & Middleware       │
                            │     (Server Actions / Route Handlers / DB)    │
                            └───────┬───────────────┬───────────────┬───────┘
                                    │               │               │
                  OAuth 2.0 (REST)  │               │ OData v2      │ Webhooks / REST
                                    ▼               ▼               ▼
                            ┌──────────────┐┌──────────────┐┌──────────────┐
                            │    Moloni    ││   SAP S/4    ││     n8n      │
                            │  (Faturação  ││ (TUM Server) ││ (Automação & │
                            │  & Armazéns) ││(Master Data) ││    Tokens)   │
                            └──────────────┘└──────────────┘└──────────────┘
```

### 3.1 Camada de Aplicação e Frontend (React + Next.js)
- **Framework:** Next.js (versão estável com App Router e TypeScript estrito).
- **Papel:** 
  - Renderização das interfaces de cliente (Landing page, catálogo de pratos, detalhe de reviews, perfil social, carrinho e checkout de subscrição) e backoffice administrativo.
  - Atuação como **Middleware Seguro de Integração**: todas as chamadas a sistemas externos (SAP, Moloni, Stripe) ocorrem estritamente no servidor através de Server Actions ou Route Handlers (`/api/*`), impedindo qualquer exposição de chaves privadas, passwords ou tokens de API no browser.
  - Base de dados interna de suporte para persistência da componente social (utilizadores da rede, passwords cifradas com bcrypt, reviews, comentários, foodlists).

### 3.2 SAP (ERP de Referência — Servidor TUM CIT)
- **Servidor:** `https://s20.gb.ucc.cit.tum.de/`, Client: `305`.
- **Autenticação:** Basic Auth (`LEARN-###` + password) com envio obrigatório do cabeçalho `sap-client: 305`.
- **Protocolo:** OData v2 sobre HTTPS com suporte a `$format=json`, `$filter`, `$select`, `$orderby` e `$top`.
- **Papel e Serviços:**
  1. `MD_BUSINESSPARTNER_SRV`:
     - Consulta de clientes/utilizadores (`I_BusinessPartner`).
     - Registo de novos parceiros (`C_BusinessPartner`) utilizando o fluxo CSRF de duas fases:
       - 1.º Passo: Pedido `GET` com cabeçalho `X-CSRF-Token: fetch` e extração dos cookies de sessão.
       - 2.º Passo: Pedido `POST` com o token recebido, cookies e payload JSON. O SAP regista o parceiro em modo *draft* com role `FLCU01` (cliente).
  2. `UI_PRODUCTLIST`:
     - Consulta do catálogo mestre de produtos/artigos e planos (`ProductList`) com filtros específicos (`Plant eq 'HD00'`, `ProductType eq 'HAWA'`).
  3. `ZSD_SALES_ORDER_IMPORT`:
     - Registo de ordens de venda associadas às subscrições Premium (pendente de validação do erro `/IWFND/MED/170` com os docentes).

### 3.3 Moloni (Faturação Comercial Certificada e Gestão Operacional)
- **Servidor:** API REST v1 (`https://api.moloni.pt/v1/`).
- **Autenticação:** OAuth2 (Aplicações Nativas via `grant_type=password` e `grant_type=refresh_token`).
- **Papel:**
  - Emissão certificada e legal de documentos fiscais: Faturas-Recibo (`invoiceReceipts/insert`) para a subscrição Premium e encomendas de pratos.
  - Gestão de clientes com validação estrita de NIF e morada portugueses (`customers/getByVat`, `customers/getByEmail`, `customers/insert`).
  - Gestão do histórico de documentos e geração de links de download em formato PDF (`documents/getPDFLink`).
  - Gestão operacional de armazéns e stocks de produtos complementares.

### 3.4 n8n (Orquestrador de Automação de Suporte)
- **Papel:**
  - Automação da renovação proativa e agendada (via cron jobs) dos tokens de acesso OAuth do Moloni (validade de 1 hora) e refresh tokens (validade de 14 dias).
  - Execução de testes de conectividade e validação prévia de credenciais contra os serviços OData do SAP.
  - Orquestração de webhooks para o fluxo encadeado da Subscrição Premium.
  - Mecanismo de *fallback* local integrado no Next.js caso o servidor de n8n esteja indisponível.

---

## 4. Requisitos do Sistema

### 4.1 Requisitos Funcionais (RF)

| ID | Requisito | Descrição |
|---|---|---|
| **RF01** | Catálogo Gastronómico | Visualizar pratos, preços, restaurantes associados e filtrar por categoria, localidade ou tipo de cozinha. |
| **RF02** | Rede Social de Pratos | Registar prato provado, publicar crítica com foto, nota (1 a 5 estrelas) e interagir com comentários. |
| **RF03** | Listas e Favoritos | Criar, editar e partilhar FoodLists personalizadas e gerir lista de pratos favoritos. |
| **RF04** | Perfil de Utilizador | Exibir histórico de atividade, contagem de pratos avaliados e estatísticas sociais. |
| **RF05** | Registo e Autenticação | Criação de conta com validação de NIF português, integrando criação de cliente no SAP (`C_BusinessPartner`) e persistência local segura. |
| **RF06** | Subscrição Premium | Aquisição da subscrição de 10 €/mês com processamento de pagamento e emissão automática de fatura-recibo no Moloni. |
| **RF07** | Faturação Certificada | Emissão de fatura-recibo no Moloni, armazenamento do ID fiscal e disponibilização de link para o PDF legal. |
| **RF08** | Sincronização SAP <-> Moloni | Endpoint/ecrã para comparar discrepâncias entre parceiros de negócio SAP e clientes Moloni, permitindo sincronização em ambos os sentidos. |
| **RF09** | Gestão de Encomendas | Fluxo de seleção de refeições, checkout, pagamento e faturação automática com atualização de estado. |

### 4.2 Requisitos Não Funcionais (RNF)

| ID | Requisito | Especificação |
|---|---|---|
| **RNF01** | Segurança de Segredos | Nenhuma credencial de SAP, Moloni, Stripe ou chaves de base de dados pode ser exposta no frontend. Utilização exclusiva de `.env.local` e variáveis de servidor. |
| **RNF02** | Tipagem e Validação Estrita | Utilização de TypeScript em modo estrito e schemas Zod para validar payloads de entrada e respostas de APIs externas. |
| **RNF03** | Resiliência e Modo Mock | O sistema deve suportar abstração através de interfaces, permitindo alternar entre APIs reais e serviços "mockados" caso os servidores externos (SAP/Moloni) estejam inacessíveis. |
| **RNF04** | Interface e Experiência (UI/UX) | Design moderno, responsivo (mobile e desktop) com estética escura inspirada no Letterboxd, garantindo coerência total com os mockups aprovados no MA1. |
| **RNF05** | Conformidade Fiscal Portuguesa | Respeito pelos padrões exigidos pela Autoridade Tributária na emissão de faturas via API Moloni (validação de NIF, linhas de documentos com taxas de IVA válidas). |

---

## 5. Matriz de Integrações e Endpoints

### 5.1 Endpoints SAP (OData v2)

| Operação | Método | Endpoint / Serviço OData | Filtros / Cabeçalhos | Função no LetterFood |
|---|---|---|---|---|
| Listar Produtos | `GET` | `/sap/opu/odata/sap/UI_PRODUCTLIST/ProductList` | `$select, $top, $format=json` | Exibição de produtos/planos no catálogo |
| Filtrar por Centro | `GET` | `/sap/opu/odata/sap/UI_PRODUCTLIST/ProductList` | `$filter=Plant eq 'HD00'` | Catálogo segmentado |
| Filtrar por Tipo | `GET` | `/sap/opu/odata/sap/UI_PRODUCTLIST/ProductList` | `$filter=ProductType eq 'HAWA'` | Catálogo de pratos/artigos |
| Ordenar por Preço | `GET` | `/sap/opu/odata/sap/UI_PRODUCTLIST/ProductList` | `$orderby=InventoryPrice desc` | Ordenação no e-commerce |
| Pesquisa por Nome | `GET` | `/sap/opu/odata/sap/UI_PRODUCTLIST/ProductList` | `$filter=substringof('...', ProductName)` | Barra de pesquisa |
| Listar Clientes | `GET` | `/sap/opu/odata/sap/MD_BUSINESSPARTNER_SRV/I_BusinessPartner` | `$top=10&$format=json` | Verificação de parceiros de negócio |
| Obter Token CSRF | `GET` | `/sap/opu/odata/sap/MD_BUSINESSPARTNER_SRV/` | `X-CSRF-Token: fetch` | Pré-requisito obrigatório de escrita |
| Criar Cliente (Draft) | `POST`| `/sap/opu/odata/sap/MD_BUSINESSPARTNER_SRV/C_BusinessPartner` | `X-CSRF-Token: <token>`, `sap-client: 305` | Registo de utilizador com role `FLCU01` |
| Ordem de Venda | `POST`| `/sap/opu/odata/sap/ZSD_SALES_ORDER_IMPORT` | `X-CSRF-Token: <token>` | Registo da venda do plano Premium |

### 5.2 Endpoints Moloni (REST API v1)

| Operação | Método | Endpoint Moloni | Parâmetros Principais | Função no LetterFood |
|---|---|---|---|---|
| Obter Token OAuth | `GET` | `/grant/?grant_type=password` | `client_id, client_secret, username, password` | Autenticação inicial |
| Renovar Token | `GET` | `/grant/?grant_type=refresh_token` | `client_id, client_secret, refresh_token` | Renovação de sessão (n8n/Next) |
| Verificar por NIF | `POST`| `/customers/getByVat/` | `company_id, vat` | Verificação prévia no checkout |
| Verificar por Email | `POST`| `/customers/getByEmail/` | `company_id, email` | Verificação prévia no registo |
| Criar Cliente | `POST`| `/customers/insert/` | `company_id, name, vat, address, city, zip_code` | Registo fiscal do cliente |
| Listar Séries Doc. | `POST`| `/documentSets/getAll/` | `company_id` | Identificar série ativa para faturação |
| Emitir Fatura-Recibo | `POST`| `/invoiceReceipts/insert/` | `company_id, customer_id, document_set_id, products, payment_method` | Faturação da subscrição/encomenda |
| Histórico de Faturas | `POST`| `/documents/getAll/` | `company_id, customer_id` | Histórico na área de perfil |
| Obter Link PDF | `POST`| `/documents/getPDFLink/` | `company_id, document_id` | Download de fatura legal pelo utilizador |

---

## 6. Fluxos de Negócio e Diagramas de Atividade

### 6.1 Registo de Utilizador
1. O utilizador preenche os dados (Nome, Email, Password, NIF e Morada) na interface LetterFood.
2. A aplicação valida localmente a força da password e a validade do NIF português.
3. No servidor, o sistema efetua um pedido `GET` ao SAP com `X-CSRF-Token: fetch` e recolhe os cookies de sessão.
4. O sistema submete o pedido `POST` para criar o parceiro no SAP (`C_BusinessPartner`) em modo *draft*.
5. A password é cifrada com `bcrypt` e o utilizador é persistido na base de dados de suporte da aplicação com os respetivos identificadores externos.

### 6.2 Subscrição do Plano Premium (10 €/mês)
1. O utilizador clica em "Subscrever Plano Premium" na aplicação.
2. O sistema verifica se o cliente já se encontra registado no Moloni (por NIF ou email). Se não existir, invoca `customers/insert`.
3. Processa a confirmação do método de pagamento.
4. Invoca o endpoint `invoiceReceipts/insert` no Moloni, enviando a linha de artigo correspondente à subscrição com o respetivo valor (10,00 €) e taxa de IVA aplicável.
5. Regista a ordem correspondente e atualiza o estatuto do utilizador na plataforma para *Premium*, disponibilizando o link para download do PDF da fatura oficial.

---

## 7. Calendário, Entregáveis e Critérios de Sucesso

### 7.1 Marcos de Avaliação (Calendário Oficial 2026/2027)
- **MA1 (Semana de 02/11/2026):** Apresentação do tema, modelação de processos de negócio, arquitetura e mockups (**Concluído com Sucesso**).
- **MA2 (Semana de 07/12/2026):** Apresentação do estado funcional do projeto, com chamadas ativas de leitura e escrita comprovadas no Postman e na aplicação.
- **MAF - Submissões (18/12/2026):**
  - Relatório Final de Projeto (máximo de 30 páginas, capa com fotos, diário de projeto Scrum, modelos BPMN/UML, endpoints).
  - Folha de distribuição e individualização de notas assinada com Chave Móvel Digital / Cartão do Cidadão por todos os membros.
  - Vídeo demonstrativo gravado e publicado no YouTube.
- **MAF - Discussão Pública (06/01/2027):** Apresentação de 20 minutos (10 min de apresentação + 10 min de perguntas do júri a cada elemento).

### 7.2 Alinhamento com a Grelha de Classificação Máxima (16 a 20 Valores)
Para obter a classificação de topo (**Muito Bom**), o projeto cumprirá integralmente:
1. Coleção Postman com no mínimo 5 operações complexas testadas com filtros para cada ERP.
2. Operações de escrita complexas executadas a partir da interface web.
3. Fluxos de integração complexos encadeados (criação de cliente no SAP, replicação no Moloni, processamento de venda/subscrição com emissão documental e geração de PDF fiscal).

---

## 8. Questões em Aberto e Próximos Passos Imediatos

1. **Credenciais do Servidor SAP:** Confirmar com a equipa o utilizador `LEARN-###` atribuído para preenchimento de variáveis de ambiente.
2. **Conta Moloni Developers:** Garantir que a conta da equipa foi criada com o NIF no padrão `XXXXXXXXX_UM` e registar a aplicação nativa para obtenção de `client_id` e `client_secret`.
3. **Arranque da Fase 1:** Proceder à validação do ambiente de desenvolvimento (Node.js, package manager, configuração do projeto Next.js com App Router e estrutura arquitetural de pastas).

