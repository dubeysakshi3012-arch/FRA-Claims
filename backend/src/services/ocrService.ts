import Tesseract from 'tesseract.js';
import { logger } from '../utils/logger';
import path from 'path';
import fs from 'fs';

export class OCRService {
  private readonly language: string;

  constructor() {
    this.language = process.env.TESSERACT_LANG || 'eng';
  }

  async extractText(imagePath: string): Promise<{
    text: string;
    confidence: number;
    boundingBoxes: any[];
  }> {
    try {
      logger.info(`Starting OCR processing for: ${imagePath}`);

      // Check if file exists
      if (!fs.existsSync(imagePath)) {
        throw new Error(`File not found: ${imagePath}`);
      }

      // Perform OCR using Tesseract.js
      const { data } = await Tesseract.recognize(imagePath, this.language, {
        logger: (m) => {
          if (m.status === 'recognizing text') {
            logger.debug(`OCR Progress: ${Math.round(m.progress * 100)}%`);
          }
        }
      });

      // Extract text and confidence
      const text = data.text.trim();
      const confidence = data.confidence || 0;

      // Extract bounding boxes for structured data
      const boundingBoxes = this.extractBoundingBoxes(data.words);

      logger.info(`OCR completed. Confidence: ${confidence}%, Text length: ${text.length}`);

      return {
        text,
        confidence,
        boundingBoxes
      };
    } catch (error) {
      logger.error('OCR processing failed:', error);
      throw new Error(`OCR processing failed: ${(error as Error).message}`);
    }
  }

  async extractTextFromBuffer(imageBuffer: Buffer): Promise<{
    text: string;
    confidence: number;
    boundingBoxes: any[];
  }> {
    try {
      logger.info('Starting OCR processing from buffer');

      const { data } = await Tesseract.recognize(imageBuffer, this.language);

      const text = data.text.trim();
      const confidence = data.confidence || 0;
      const boundingBoxes = this.extractBoundingBoxes(data.words);

      logger.info(`OCR from buffer completed. Confidence: ${confidence}%`);

      return {
        text,
        confidence,
        boundingBoxes
      };
    } catch (error) {
      logger.error('OCR processing from buffer failed:', error);
      throw new Error(`OCR processing failed: ${(error as Error).message}`);
    }
  }

  async processBatch(files: string[]): Promise<any[]> {
    try {
      logger.info(`Processing batch of ${files.length} files`);

      const results = await Promise.allSettled(
        files.map(async (file) => {
          try {
            const result = await this.extractText(file);
            return {
              file,
              success: true,
              data: result
            };
          } catch (error) {
            return {
              file,
              success: false,
              error: (error as Error).message
            };
          }
        })
      );

      const processedResults = results.map((result, idx) => ({
        fileName: files[idx],
        ...(result.status === 'fulfilled' ? result.value : { success: false, error: result.reason })
      }));

      logger.info(`Batch processing completed. ${processedResults.filter(r => r.success).length}/${files.length} successful`);

      return processedResults;
    } catch (error) {
      logger.error('Batch OCR processing failed:', error);
      throw error;
    }
  }

  private extractBoundingBoxes(words: any[]): any[] {
    return words.map(word => ({
      text: word.text,
      confidence: word.confidence,
      bbox: {
        x0: word.bbox.x0,
        y0: word.bbox.y0,
        x1: word.bbox.x1,
        y1: word.bbox.y1
      }
    }));
  }

  // Preprocessing methods for better OCR accuracy
  async preprocessImage(imagePath: string): Promise<string> {
    try {
      // This would typically use image processing libraries like Sharp
      // For now, we'll return the original path
      logger.info(`Preprocessing image: ${imagePath}`);
      
      // In a real implementation, you would:
      // 1. Convert to grayscale
      // 2. Apply noise reduction
      // 3. Enhance contrast
      // 4. Deskew the image
      // 5. Save the processed image
      
      return imagePath;
    } catch (error) {
      logger.error('Image preprocessing failed:', error);
      throw error;
    }
  }

  // Validate OCR results for FRA documents
  validateFRAFields(extractedText: string): {
    isValid: boolean;
    missingFields: string[];
    confidence: number;
  } {
    const requiredFields = [
      'village',
      'name',
      'tribe',
      'area',
      'claim',
      'date'
    ];

    const missingFields: string[] = [];
    let confidence = 100;

    for (const field of requiredFields) {
      if (!extractedText.toLowerCase().includes(field.toLowerCase())) {
        missingFields.push(field);
        confidence -= 15; // Reduce confidence for each missing field
      }
    }

    return {
      isValid: missingFields.length === 0,
      missingFields,
      confidence: Math.max(confidence, 0)
    };
  }
}
