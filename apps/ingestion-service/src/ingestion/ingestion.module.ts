import { Module } from '@nestjs/common';
import { IngestionController } from './ingestion.controller';
import { IngestionService } from './ingestion.service';
import { QdrantService } from './qdrant.service';

@Module({
  controllers: [IngestionController],
  providers: [IngestionService, QdrantService],
})
export class IngestionModule {}
