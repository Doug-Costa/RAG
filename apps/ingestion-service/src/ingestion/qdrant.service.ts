import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { QdrantClient } from '@qdrant/js-client-rest';

@Injectable()
export class QdrantService implements OnModuleInit {
  private client: QdrantClient;

  constructor(private configService: ConfigService) {
    const url = this.configService.get<string>('QDRANT_URL', 'http://localhost:6333');
    this.client = new QdrantClient({ url });
  }

  async onModuleInit() {
    // Optional: Check connection or initialize collections
  }

  async createCollectionIfNotExists(collectionName: string, vectorSize: number) {
    const collections = await this.client.getCollections();
    const exists = collections.collections.some((c) => c.name === collectionName);

    if (!exists) {
      await this.client.createCollection(collectionName, {
        vectors: {
          size: vectorSize,
          distance: 'Cosine',
        },
      });
    }
  }

  async upsert(collectionName: string, points: any[]) {
    return this.client.upsert(collectionName, {
      wait: true,
      points,
    });
  }

  async search(collectionName: string, vector: number[], limit = 5) {
    return this.client.search(collectionName, {
      vector,
      limit,
      with_payload: true,
    });
  }
}
