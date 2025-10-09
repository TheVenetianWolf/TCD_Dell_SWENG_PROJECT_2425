export type ReviewResponse = ReviewComment[];

export interface ReviewComment {
  text: string;
  id: string;
  language: string;
}

export interface SentimentResponse {
  score: number,
  confidenceLevel: number,
  features?: ReviewFeatures;
}

export interface Feature {
  score: number;
  review_count: number;
}
  
export interface ReviewFeatures {
  [key: string]: Feature;
}