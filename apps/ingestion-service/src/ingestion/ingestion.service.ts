import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OllamaEmbeddings } from '@langchain/ollama';
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';
import { QdrantService } from './qdrant.service';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class IngestionService {
  private embeddings: OllamaEmbeddings;

  constructor(
    private configService: ConfigService,
    private qdrantService: QdrantService,
  ) {
    this.embeddings = new OllamaEmbeddings({
      model: 'nomic-embed-text',
      baseUrl: this.configService.get<string>('OLLAMA_URL', 'http://localhost:11434'),
    });
  }

  async processDocument(
    content: string,
    collectionName: string,
    metadata: Record<string, any> = {},
  ) {
    // 1. Chunking
    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: 1000,
      chunkOverlap: 200,
    });

    const chunks = await splitter.splitText(content);

    // 2. Ensure collection exists (vector size for nomic-embed-text is 768)
    await this.qdrantService.createCollectionIfNotExists(collectionName, 768);

    // 3. Generate embeddings and upsert
    const points = await Promise.all(
      chunks.map(async (chunk, index) => {
        const vector = await this.embeddings.embedQuery(chunk);
        return {
          id: uuidv4(),
          vector,
          payload: {
            content: chunk,
            ...metadata,
            chunk_index: index,
          },
        };
      }),
    );

    await this.qdrantService.upsert(collectionName, points);

    return {
      chunksProcessed: chunks.length,
      collection: collectionName,
    };
  }
}
