# Ecossistema Evo - Memória Técnica

## 1. Visão Geral
Sistema modular de atendimento inteligente com foco em soberania de dados, utilizando RAG (Retrieval-Augmented Generation) e Guardrails de segurança para evitar alucinações.

## 2. Arquitetura de Microserviços
O ecossistema é dividido em serviços especializados para garantir escalabilidade e isolamento de responsabilidades.

### Serviços Core:
- **`ingestion-service` (NestJS):** Responsável por processar documentos (PDF/TXT), realizar chunking, gerar embeddings e persistir no Qdrant.
- **`evo-ai-engine` (NestJS/LangGraph):** Orquestrador de inteligência. Realiza buscas semânticas, aplica lógica de agentes e valida respostas.
- **`evo-crm-ui` (Next.js):** Interface administrativa e de usuário para gestão de conhecimento e interação com a IA.

### Infraestrutura:
- **Ollama:** Provedor local de LLMs e Embeddings. Garante 100% de soberania dos dados.
- **Qdrant:** Banco de dados vetorial para memória semântica.
- **Postgres:** Banco de dados relacional para metadados e logs do CRM.
- **Langfuse:** Observabilidade e auditoria do fluxo de pensamento da LLM.
- **n8n:** Automação de workflows e integrações externas.

## 3. Fluxo de Trabalho (Data Flow)

### Ingestão:
1. Usuário faz upload de arquivo na UI.
2. `ingestion-service` recebe o arquivo e o ID da coleção.
3. LangChain realiza o **Chunking**.
4. Embeddings são gerados localmente via **Ollama** (modelo `nomic-embed-text`).
5. Vetores + Metadados são salvos no **Qdrant**.

### Consulta (RAG):
1. Pergunta chega ao `evo-ai-engine`.
2. Busca semântica no Qdrant filtrada pela coleção.
3. Contexto retornado é validado (Score > 0.7).
4. Prompt é montado: Contexto + Pergunta.
5. LLM gera resposta via **Ollama** (modelo `llama3:8b` ou `mistral`).
6. **Guardrail de Auto-Correção:** Comparação da resposta com o contexto original.
7. Resposta entregue ao usuário.

## 4. Épicos de Desenvolvimento (Refinados)

### Épico 1: The Foundation (Infraestrutura)
- Setup do ambiente Docker isolado.
- Configuração de redes e volumes.
- Provisionamento do Qdrant, Postgres e **Ollama**.
- Download inicial dos modelos (`llama3`, `nomic-embed-text`).

### Épico 2: The Absorption (Ingestão)
- Boilerplate do `ingestion-service`.
- Integração com LangChain e Qdrant SDK.
- API de upload e processamento assíncrono.

### Épico 3: The Brain (Motor de RAG)
- Boilerplate do `evo-ai-engine`.
- Implementação do fluxo de busca semântica.
- Lógica de Guardrails e Auto-Correção.

### Épico 4: The Face (Interface CRM)
- Dashboard Next.js.
- Gestão de Documentos e Coleções.
- Playground de teste de busca.

## 5. Regras de Construção (Guardrails do Agente)
- **Tecnologia:** NestJS para backend, Next.js para frontend, Vanilla CSS.
- **Qualidade:** Uso rigoroso de DTOs e Interfaces compartilhadas.
- **Segurança:** Soberania de dados; chaves de API em `.env`.
- **Aesthetics:** UI Premium, Dark Mode, Glassmorphism.
