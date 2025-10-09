import { ReviewFeatures } from "./reviews";
import { SustainabilityScoreResponse } from "./sustainability";

export interface BackendResponse {
  sentiment_score: number,
  confidence_level: number,
  features?: ReviewFeatures,
  sustainability_scores?: SustainabilityScoreResponse
}
