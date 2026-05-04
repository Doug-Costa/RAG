import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { QdrantClient } from '@qdrant/js-client-rest';

@Injectable()
export class QdrantService {
  private client: QdrantClient;

  constructor(private configService: ConfigService) {
    const url = this.configService.get<string>('QDRANT_URL', 'http://localhost:6333');
    this.client = new QdrantClient({ url });
  }

  async search(collectionName: string, vector: number[], limit = 5) {
    return this.client.search(collectionName, {
      vector,
      limit,
      with_payload: true,
      with_vector: false,
    });
  }
}
