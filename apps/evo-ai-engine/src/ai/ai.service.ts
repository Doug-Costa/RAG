import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OllamaEmbeddings, ChatOllama } from '@langchain/ollama';
import { QdrantService } from './qdrant.service';
import { PromptTemplate } from '@langchain/core/prompts';
import { StringOutputParser } from '@langchain/core/output_parsers';

@Injectable()
export class AIService {
  private readonly logger = new Logger(AIService.name);
  private embeddings: OllamaEmbeddings;
  private llm: ChatOllama;

  constructor(
    private configService: ConfigService,
    private qdrantService: QdrantService,
  ) {
    const ollamaUrl = this.configService.get<string>('OLLAMA_URL', 'http://localhost:11434');
    
    this.embeddings = new OllamaEmbeddings({
      model: 'nomic-embed-text',
      baseUrl: ollamaUrl,
    });

    this.llm = new ChatOllama({
      model: 'llama3',
      baseUrl: ollamaUrl,
      temperature: 0,
    });
  }

  async ask(question: string, collectionName: string) {
    // 1. Embed question
    const questionVector = await this.embeddings.embedQuery(question);

    // 2. Search Qdrant
    const searchResults = await this.qdrantService.search(collectionName, questionVector);

    // 3. Guardrail 1: Similarity Score Check
    if (searchResults.length === 0 || searchResults[0].score < 0.7) {
      return {
        answer: 'Informação não disponível na base.',
        score: searchResults[0]?.score || 0,
        sources: [],
      };
    }

    // 4. Prepare Context
    const context = searchResults
      .map((res) => (res.payload as any).content)
      .join('\n\n---\n\n');

    // 5. Generate Answer
    const prompt = PromptTemplate.fromTemplate(`
      Você é um assistente inteligente especializado. Use APENAS o contexto abaixo para responder à pergunta.
      Se o contexto não contiver a resposta, diga que não sabe.
      
      Contexto:
      {context}
      
      Pergunta: {question}
      
      Resposta:
    `);

    const chain = prompt.pipe(this.llm).pipe(new StringOutputParser());
    const initialAnswer = await chain.invoke({ context, question });

    // 6. Guardrail 2: Self-Correction (Hallucination Check)
    const validationPrompt = PromptTemplate.fromTemplate(`
      Compare a resposta gerada com o contexto original. 
      A resposta contém informações que NÃO estão no contexto? 
      Responda apenas 'SIM' ou 'NÃO'.
      
      Contexto: {context}
      Resposta: {answer}
    `);

    const validatorChain = validationPrompt.pipe(this.llm).pipe(new StringOutputParser());
    const validationResult = await validatorChain.invoke({ context, answer: initialAnswer });

    if (validationResult.trim().toUpperCase().includes('SIM')) {
      this.logger.warn('Hallucination detected! Retrying or flagging...');
      // Simplificação: Retorna a resposta com um aviso ou tenta limpar
      return {
        answer: initialAnswer + '\n\n(Aviso: Esta resposta pode conter alucinações.)',
        score: searchResults[0].score,
        sources: searchResults.map((r) => (r.payload as any).filename),
      };
    }

    return {
      answer: initialAnswer,
      score: searchResults[0].score,
      sources: searchResults.map((r) => (r.payload as any).filename),
    };
  }
}
