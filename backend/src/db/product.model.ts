import mongoose, { Document, Schema } from "mongoose";

import { ReviewFeatures } from "../interfaces/reviews";
import { SustainabilityScoreResponse } from "../interfaces/sustainability";

interface Product extends Document {
  _id: string;
  sentiment_score: number;
  review_count: number;
  features: ReviewFeatures;
  sustainability_scores: SustainabilityScoreResponse;
  createdAt: Date; // This field is automatically created by Mongoose
  updatedAt: Date; // This field is automatically created by Mongoose
}

const reviewSchema: Schema = new Schema<Product>(
  {
    _id: { type: String, required: true },
    sentiment_score: { type: Number, required: true },
    review_count: { type: Number, required: true },
    features: {
      type: Map, 
      of: {
        score: { type: Number, required: true },
        review_count: { type: Number, required: true }
      }
    },
    sustainability_scores: {
      processorModel: {type: String, required: true},
      tdp: { type: Number, required: false },
      performancePoints: { type: Number, required: false },
      energyPoints: { type: Number, required: false },
      percentile: { type: Number, required: false },
    },
  },
  { timestamps: true } // This option automatically adds createdAt and updatedAt fields
);

const ProductData = mongoose.model<Product>("ProductData", reviewSchema);
export {ProductData};
