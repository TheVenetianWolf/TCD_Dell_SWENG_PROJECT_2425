// import Reviews from '@src/db/models/reviews';

import axios from 'axios';
import OpenAI from 'openai';
import { faker } from '@faker-js/faker';
import { TextAnalyticsClient } from "@azure/ai-text-analytics";

import config from '../config';
import {
  SentimentResponse,
  ReviewFeatures,
  ReviewResponse,
  ReviewComment
} from '../interfaces/reviews';

import '../interfaces/index';

export class ReviewService {
  static getComments = async (size: number, maxPages: number, productId: string, date: number): Promise<ReviewResponse> => {
    const defaultSettings = `${productId}/reviews?apikey=c96a69b4-3ad1-4f2d-b12d-ad426b28f572&_noconfig=true&page_locale=en_IE&sort=Newest`

    let maxPage = 0;
    let flag = true;
    let allReviews: any = [];

    while (flag) {
      const customSettings = `&paging.size=${size}&paging.from=${maxPage}`;
    
      
      const url = config.powerreviewUrl + defaultSettings + customSettings;
      try {
        const response: any = await axios.get(url);

        if (response.data.paging?.next_page_url === undefined) {
          flag = false;
        }
        if (maxPage === maxPages) {
          flag = false;
        }

        maxPage++;
        allReviews = allReviews.concat(response.data.results[0].reviews);
      } catch (error) {
        console.error("Error fetching comments:", error);
        flag = false;
      }
    }

    let allComments: ReviewComment[] = [];
    if (!Number.isNaN(date)) {
      for (let i = 0; i < allReviews.length; i++) {
        if (allReviews[i].details.updated_date > date) {
          allComments = allComments.concat({
            text: allReviews[i].details.headline + " ," + allReviews[i].details.comments, // Added headline as part of text to analyze
            id: `${i}`,
            language: 'en',
          });
        } else {
          break; // Exit the loop as soon as we find an outdated review
        }
      }
    }    
    else{
      for (let i = 0; i < allReviews.length; i++) {
        allComments = allComments.concat({
          text: allReviews[i].details.headline + " ," + allReviews[i].details.comments, // Added headline as part of text to analyze
          id: `${i}`,
          language: 'en',
        });
      }
    }
    return allComments;
  };

  static createSentiment = async (comments: ReviewComment[], azureClient: TextAnalyticsClient): Promise<SentimentResponse> => {
    let results: any = [];
    let pos = 0;
    let neg = 0;
    for (let i = 0; i < comments.length; i += 10) {
      const batch = comments.slice(i, i + 10);
      const batchResults: any = await azureClient.analyzeSentiment(batch, {
        includeOpinionMining: true,
      });
      results = results.concat(batchResults);
  
      for (let j = 0; j < batchResults.length; j++) {
        if (batchResults[j].sentiment === "positive") {
          pos++;
        } else if (batchResults[j].sentiment === "negative") {
          neg++;
        }
      }
    }

    // Synonyms Map: Groups related terms under one common feature name
    const featureSynonyms: Record<string, string> = {
      "battery life": "battery",
      "battery": "battery",
      "power": "battery",
      "display": "screen",
      "screen": "screen",
      "performance": "speed",
      "speed": "speed",
      "durability": "build quality",
      "build quality": "build quality",
      "keyboard": "keyboard",
      "trackpad": "keyboard",
    };

    // Banned Words: Ignore these words as features
    const bannedFeatures: Set<string> = new Set([
      "dell", "delivery", "support", "service", "product",
      "machine", "laptop", "customer", "company", "staff", "xps", "customer service", 
      "dell migrate", "dell support", "dell service", "dell customer service", "work", 
      "computer", "device", "xps", "back end service staff", "purchase", "xps16", "xps15",
      "xps 16 laptop", "dell support team"
    ]);

    const features: ReviewFeatures = {};  // This will hold the grouped and weighted features

    // Process results and group by feature name
    for (let i = 0; i < results.length; i++) {
      for (let j = 0; j < results[i].sentences.length; j++) {
        for (let k = 0; k < results[i].sentences[j].opinions.length; k++) {
          let targetText = results[i].sentences[j].opinions[k].target.text;
          const sentiment = results[i].sentences[j].opinions[k].target.sentiment;

          targetText = targetText.toLowerCase();
          // Map the feature to a canonical name using the synonyms map
          targetText = featureSynonyms[targetText] || targetText;

          // Skip if the feature is in the banned list
          if (bannedFeatures.has(targetText)) {
            continue;
          }

          // Initialize the feature if not already present
          if (!features[targetText]) {
            features[targetText] = {
              score: 0,
              review_count: 0,
            };
          }

          // Update feature score and review_count based on sentiment
          const score = sentiment === "positive" ? 1 : sentiment === "negative" ? -1 : 0;
          const feature = features[targetText];

          // Compute weighted score
          feature.review_count += 1;
          feature.score = ((feature.score * feature.review_count) + score) / (feature.review_count + 1);
        }
      }
    }


    const weightedScore = (pos * 1 + neg * -1) / comments.length;
    const confScore = comments.length >= 100 ? 100 : comments.length;
    return {
      score: (weightedScore + 1) * 50,
      confidenceLevel: confScore,
      features: features
    };
  };

  static createTestSentiment = async (): Promise<SentimentResponse> => {
    const featuresSize = Math.floor(Math.random() * 11)
    let features: any = {}

    for (let i = 0; i < featuresSize; i++) {
      features[`${faker.hacker.adjective()}`] = Math.random() < 0.5 ? "positive" : "negative"
    }

    return {
      score: Math.floor(Math.random() * 101),
      confidenceLevel: Math.floor(Math.random() * 101),
      features: {
        ...features
      }
    }
  }

  static openAIFilter = async (comments: ReviewComment[], openAIClient: OpenAI, productId: string): Promise<ReviewComment[]> => {

    const template = `Given the following array of "reviews", return a JSON object where each "review" is either:
    - Left the same if all sentences express a sentiment towards the ${productId} laptop and/or its components.
    - Stripped of sentences that do not provide an opinion on the ${productId} laptop and/or its components.
    - Removed from the array if none of the sentences express an opinion on the ${productId} laptop and/or its components.

    Reviews:
    ${JSON.stringify(comments, null, 2)}`;

    const completion = await openAIClient.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content: "You are a precise text analyzer that extracts only opinions about a product.",
        },
        {
          role: "user",
          content: template,
        },
      ],
      response_format: { type: "json_object" },
    });

    const content: any = completion.choices[0].message.content


    if (content){
      //console.log(content)
      comments = JSON.parse(content).reviews
    }

    return comments;
  }

}

export default ReviewService;
