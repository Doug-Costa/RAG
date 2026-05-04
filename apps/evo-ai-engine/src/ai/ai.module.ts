import { Module } from '@nestjs/common';
import { AIController } from './ai.controller';
import { AIService } from './ai.service';
import { QdrantService } from './qdrant.service';

@Module({
  controllers: [AIController],
  providers: [AIService, QdrantService],
})
export class AIModule {}
