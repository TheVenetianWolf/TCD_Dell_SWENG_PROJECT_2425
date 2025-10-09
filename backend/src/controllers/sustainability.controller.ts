import { Controller, Get, Queries, Route } from 'tsoa';

import SustainabilityService from '../services/sustainability';
import { SustainabilityScoreResponse } from '../interfaces/sustainability';
import { SustainabilityProductParams } from '../interfaces/sustainability';

@Route('sustainability')
export class SustainabilityController extends Controller {

  @Get("{productCode}")
  public async getScore(productCode: string, @Queries() params: SustainabilityProductParams): Promise<SustainabilityScoreResponse> {

    return await SustainabilityService.getScore(productCode, params);
  }
}
