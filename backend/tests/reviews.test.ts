import { ReviewService } from '@src/services/reviews'; 
import { ReviewComment } from '@src/interfaces/reviews'; 
import { TextAnalyticsClient, AzureKeyCredential} from "@azure/ai-text-analytics"; 
import OpenAI from 'openai'; 

import { removeProduct } from "../src/db/utils/product";

jest.mock('@azure/ai-text-analytics');
const mockedTextAnalyticsClient = TextAnalyticsClient as jest.MockedClass<typeof TextAnalyticsClient>;
const mockedAzureKeyCredential = AzureKeyCredential as jest.MockedClass<typeof AzureKeyCredential>;

jest.mock('openai');
const mockedOpenAIClient = OpenAI as jest.MockedClass<typeof OpenAI>;

describe('testing getComments', () => {
    test('testing call with precision 16 5690 laptop', async () => {
        const productId = 'precision-16-5690-laptop';
        const size = 25;
        const pages = 3;
        const date = 0;

        removeProduct(productId);
        
        const comments = await ReviewService.getComments(size, pages, productId, date);

        expect(comments.length).toBe(100);

    })

    test('testing call with latitude 15 5550 laptop', async () => {
        const productId = 'latitude-15-5550-laptop';
        const size = 25;
        const pages = 3;
        const date = 0;
        
        removeProduct(productId);
        
        const comments = await ReviewService.getComments(size, pages, productId, date);

        expect(comments.length).toBe(100);
    })

    test('testing call with incorrect product id', async () => {
      const productId = 'test';
      const size = 25;
      const pages = 3;
      const date = 0;
      
      const comments = await ReviewService.getComments(size, pages, productId, date);

      expect(comments).toEqual([]);
    })

    test('it should stop fetching if maxPages is reached', async () => {
      const productId = 'precision-16-5690-laptop';

      const result = await ReviewService.getComments(2, 0, productId, 0); // Only 1 page will be fetched
      expect(result.length).toBe(2);
      removeProduct(productId);
    })
})

describe('testing getSentiment', () => {
  test('To calculate sentiment score and confidence', async () => {
    const fakeComments = [
      { text: 'Great product!', id: '1', language: 'en' },
      { text: 'Very bad.', id: '2', language: 'en' },
    ];
    const mockSentimentResponse = [
      { sentiment: 'positive', sentences: [{ opinions: [{ target: { text: 'product', sentiment: 'positive' } }] }] },
      { sentiment: 'negative', sentences: [{ opinions: [{ target: { text: 'bad', sentiment: 'negative' } }] }] },
    ];

    const fakeClient = {
      analyzeSentiment: jest.fn().mockResolvedValueOnce(mockSentimentResponse),
    };
    mockedTextAnalyticsClient.mockImplementationOnce(() => fakeClient as any);
    mockedAzureKeyCredential.mockImplementationOnce(() => fakeClient as any);
    
    const result = await ReviewService.createSentiment(fakeComments, fakeClient as any);
    
    expect(result.score).toBeGreaterThan(0);
    expect(result.confidenceLevel).toBeGreaterThan(0);
    expect(result.features).toHaveProperty('bad');
  })

  test('Test with no reviews', async () => {
    const fakeComments: ReviewComment[] = [];
    const mockSentimentResponse: never[] = [];

    const fakeClient = {
      analyzeSentiment: jest.fn().mockResolvedValueOnce(mockSentimentResponse),
    };
    mockedTextAnalyticsClient.mockImplementationOnce(() => fakeClient as any);
    mockedAzureKeyCredential.mockImplementationOnce(() => fakeClient as any);
    
    const result = await ReviewService.createSentiment(fakeComments, fakeClient as any);
    
    expect(result.score).toBe(NaN);
    expect(result.confidenceLevel).toBe(0);
    expect(result.features).toStrictEqual({});
  })

  test('To calculate with all banned features', async () => {
    const fakeComments = [
      { text: 'Great product!', id: '1', language: 'en' },
      { text: 'Evil computer, despicable!', id: '2', language: 'en' },
      { text: 'I love dell!', id: '3', language: 'en' },
      { text: 'Abhorrent delivery', id: '4', language: 'en' },
    ];
    const mockSentimentResponse = [
      { sentiment: 'positive', sentences: [{ opinions: [{ target: { text: 'product', sentiment: 'positive' } }] }] },
      { sentiment: 'negative', sentences: [{ opinions: [{ target: { text: 'computer', sentiment: 'negative' } }] }] },
      { sentiment: 'positive', sentences: [{ opinions: [{ target: { text: 'dell', sentiment: 'positive' } }] }] },
      { sentiment: 'negative', sentences: [{ opinions: [{ target: { text: 'delivery', sentiment: 'negative' } }] }] },
    ];

    const fakeClient = {
      analyzeSentiment: jest.fn().mockResolvedValueOnce(mockSentimentResponse),
    };
    mockedTextAnalyticsClient.mockImplementationOnce(() => fakeClient as any);
    mockedAzureKeyCredential.mockImplementationOnce(() => fakeClient as any);
    
    const result = await ReviewService.createSentiment(fakeComments, fakeClient as any);
    
    expect(result.score).toBeGreaterThan(0);
    expect(result.confidenceLevel).toBeGreaterThan(0);
    expect(result.features).toStrictEqual({});
  })
})

describe('testing openAIFilter', () => {
  test('testing openAI filtering', async () => {
    const productId = '1234';
    let inputReviews: ReviewComment[] = [];
    inputReviews = [
      {
        text: 'This laptop is great for gaming!',
        id: '1',
        language: 'en'
      },
      {
        text: 'I really like the battery life of this laptop.',
        id: '2',
        language: 'en'
      },
      {
        text: 'Customer service was awful!.',
        id: '3',
        language: 'en'
      }, // Irrelevant review
    ];

    const template = `Given the following array of "reviews", return a JSON object where each "review" is either:
    - Left the same if all sentences express a sentiment towards the ${productId} laptop and/or its components.
    - Stripped of sentences that do not provide an opinion on the ${productId} laptop and/or its components.
    - Removed from the array if none of the sentences express an opinion on the ${productId} laptop and/or its components.

    Reviews:
    ${JSON.stringify(inputReviews, null, 2)}`;

    // Mock the OpenAI API response
    const mockCompletionResponse = {
      choices: [
        {
          message: {
            content: JSON.stringify({
              reviews: [
                {
                  text: 'This laptop is great for gaming!',
                  id: '1',
                  language: 'en'
                },
                {
                  text: 'I really like the battery life of this laptop.',
                  id: '2',
                  language: 'en'
                },
              ],
            }),
          },
        },
      ],
    };

    const fakeChatGPT: any = {
      chat: {
        completions: {
          create: jest.fn(),
        },
      },
    };

    mockedOpenAIClient.mockImplementationOnce(() => fakeChatGPT as any);
    fakeChatGPT.chat.completions.create.mockResolvedValue(mockCompletionResponse);

    // Call the function with the mocked client
    const filteredReviews = await ReviewService.openAIFilter(inputReviews, fakeChatGPT, productId);
    // Assert the filtered reviews
    expect(fakeChatGPT.chat.completions.create).toHaveBeenCalledWith({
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
    expect(filteredReviews).toHaveLength(2); // Should only have the 2 relevant reviews
    expect(filteredReviews[0].text).toBe('This laptop is great for gaming!');
    expect(filteredReviews[1].text).toBe('I really like the battery life of this laptop.');
  });

  test('testing openAI filtering with no irrelevant reviews', async () => {
    const productId = '1234';
    let inputReviews: ReviewComment[] = [];
    inputReviews = [
      {
        text: 'This laptop is great for gaming!',
        id: '1',
        language: 'en'
      },
      {
        text: 'I really like the battery life of this laptop.',
        id: '2',
        language: 'en'
      },
      {
        text: 'The battery life is top notch!.',
        id: '3',
        language: 'en'
      },
    ];

    const template = `Given the following array of "reviews", return a JSON object where each "review" is either:
    - Left the same if all sentences express a sentiment towards the ${productId} laptop and/or its components.
    - Stripped of sentences that do not provide an opinion on the ${productId} laptop and/or its components.
    - Removed from the array if none of the sentences express an opinion on the ${productId} laptop and/or its components.

    Reviews:
    ${JSON.stringify(inputReviews, null, 2)}`;

    // Mock the OpenAI API response
    const mockCompletionResponse = {
      choices: [
        {
          message: {
            content: JSON.stringify({
              reviews: [
                {
                  text: 'This laptop is great for gaming!',
                  id: '1',
                  language: 'en'
                },
                {
                  text: 'I really like the battery life of this laptop.',
                  id: '2',
                  language: 'en'
                },
                {
                  text: 'The battery life is top notch!',
                  id: '3',
                  language: 'en'
                },
              ],
            }),
          },
        },
      ],
    };

    const fakeChatGPT: any = {
      chat: {
        completions: {
          create: jest.fn(),
        },
      },
    };

    mockedOpenAIClient.mockImplementationOnce(() => fakeChatGPT as any);
    fakeChatGPT.chat.completions.create.mockResolvedValue(mockCompletionResponse);

    // Call the function with the mocked client
    const filteredReviews = await ReviewService.openAIFilter(inputReviews, fakeChatGPT, productId);
    // Assert the filtered reviews
    expect(fakeChatGPT.chat.completions.create).toHaveBeenCalledWith({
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
    expect(filteredReviews).toHaveLength(3); // Should only have the 3 relevant reviews
    expect(filteredReviews[0].text).toBe('This laptop is great for gaming!');
    expect(filteredReviews[1].text).toBe('I really like the battery life of this laptop.');
    expect(filteredReviews[2].text).toBe('The battery life is top notch!');
  });

  test('testing openAI filtering with no relevant reviews', async () => {
    const productId = '1234';
    let inputReviews: ReviewComment[] = [];
    inputReviews = [
      {
        text: 'Delivery was too long',
        id: '1',
        language: 'en'
      },
      {
        text: 'Customer support was very rude',
        id: '2',
        language: 'en'
      },
      {
        text: 'I hate leaving reviews!',
        id: '3',
        language: 'en'
      },
    ];

    const template = `Given the following array of "reviews", return a JSON object where each "review" is either:
    - Left the same if all sentences express a sentiment towards the ${productId} laptop and/or its components.
    - Stripped of sentences that do not provide an opinion on the ${productId} laptop and/or its components.
    - Removed from the array if none of the sentences express an opinion on the ${productId} laptop and/or its components.

    Reviews:
    ${JSON.stringify(inputReviews, null, 2)}`;

    // Mock the OpenAI API response
    const mockCompletionResponse = {
      choices: [
        {
          message: {
            content: JSON.stringify({
              reviews: [],
            }),
          },
        },
      ],
    };

    const fakeChatGPT: any = {
      chat: {
        completions: {
          create: jest.fn(),
        },
      },
    };

    mockedOpenAIClient.mockImplementationOnce(() => fakeChatGPT as any);
    fakeChatGPT.chat.completions.create.mockResolvedValue(mockCompletionResponse);

    // Call the function with the mocked client
    const filteredReviews = await ReviewService.openAIFilter(inputReviews, fakeChatGPT, productId);
    // Assert the filtered reviews
    expect(fakeChatGPT.chat.completions.create).toHaveBeenCalledWith({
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
    expect(filteredReviews).toHaveLength(0); // Should have no relevant reviews
  });
});