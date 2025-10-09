// src/lambda.ts
import dotenv from 'dotenv';
import serverlessExpress from '@vendia/serverless-express';

import App from './app';

dotenv.config();

const app = new App().getApp();

export const handler = serverlessExpress({ app });
