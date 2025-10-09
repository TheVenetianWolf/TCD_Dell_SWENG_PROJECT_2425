import dotenv from 'dotenv';
import express, { json, urlencoded, Response, Request } from 'express';
import swaggerUi from 'swagger-ui-express';
import OpenAI from 'openai';
import { TextAnalyticsClient, AzureKeyCredential } from "@azure/ai-text-analytics";

import { initDb } from './db/index';
import { RegisterRoutes } from './appRoutesTSOA';
import swaggerJSON from './swagger.json';
import config from './config';

dotenv.config();

class App {
  private app: express.Express;

  constructor() {
    this.app = express();
    this.mountLLMs();
    this.mountDB();
    this.mountMiddlewares();
  }

  public getApp() {
    return this.app;
  }

  swaggerHandler = (_req: Request, res: Response): void => {
    res.send(swaggerUi.generateHTML(swaggerJSON));
  };

  mountMiddlewares() {
    this.app.use(urlencoded({extended: true}));
    this.app.use(json());
    this.app.use(`${config.basePath}/docs`, swaggerUi.serve, this.swaggerHandler);
    RegisterRoutes(this.app);
  }
  
  mountLLMs() {
    const openAIClient = new OpenAI({
      apiKey: config.openaiApiKey
    });
    const azureClient = new TextAnalyticsClient(
      config.languageEndpoint, 
      new AzureKeyCredential(config.languageKey)
    );
  
    this.app.use((req, _res, next) => {
      req.openAIClient = openAIClient;
      req.azureClient = azureClient;
      next();
    });
  }
  
  mountDB() {
    initDb();
  }
}

export default App;
