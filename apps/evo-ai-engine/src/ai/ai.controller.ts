import { Controller, Post, Body, BadRequestException } from '@nestjs/common';
import { AIService } from './ai.service';

@Controller('ai')
export class AIController {
  constructor(private readonly aiService: AIService) {}

  @Post('ask')
  async ask(
    @Body('question') question: string,
    @Body('collection') collection: string,
  ) {
    if (!question) {
      throw new BadRequestException('Question is required');
    }
    if (!collection) {
      throw new BadRequestException('Collection name is required');
    }

    return this.aiService.ask(question, collection);
  }
}
