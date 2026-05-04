import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
  Body,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { IngestionService } from './ingestion.service';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const pdf = require('pdf-parse');

@Controller('ingestion')
export class IngestionController {
  constructor(private readonly ingestionService: IngestionService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Body('collection') collection: string,
  ) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }
    if (!collection) {
      throw new BadRequestException('No collection name provided');
    }

    let content = '';
    if (file.mimetype === 'application/pdf') {
      const data = await pdf(file.buffer);
      content = data.text;
    } else if (file.mimetype === 'text/plain') {
      content = file.buffer.toString('utf-8');
    } else {
      throw new BadRequestException('Unsupported file type');
    }

    return this.ingestionService.processDocument(content, collection, {
      filename: file.originalname,
    });
  }
}
