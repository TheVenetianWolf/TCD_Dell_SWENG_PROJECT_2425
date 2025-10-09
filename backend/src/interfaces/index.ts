import { OpenAI } from 'openai';
import { TextAnalyticsClient } from '@azure/ai-text-analytics';

declare module 'express-serve-static-core' {
  interface Request {
    openAIClient: OpenAI;
    azureClient: TextAnalyticsClient;
  }
}