import { SustainabilityService } from '@src/services/sustainability';
import { SustainabilityProductParams } from '@src/interfaces/sustainability';

let params: SustainabilityProductParams = {
    country: 'ie',
    customerset: 'iebsdt1',
    language: 'en',
    segment: 'bsd'
}

describe('testing getScore', () => {
    test('testing score of product cn32038sc', async () => {
        const productID = 'cn32038sc';

        const score = await SustainabilityService.getScore(productID, params);

        expect(score).toEqual({
            "processorModel": "Intel 1215U",
            "tdp": 0.8163265306122449,
            "performancePoints": 0.2624525853463765,
            "energyPoints": 0.4173602853745541,
            "percentile": 41
        });
    })
    test('testing score of product cn96005cc', async () => {
        const productID = 'cn96005cc';

        const score = await SustainabilityService.getScore(productID, params);

        expect(score).toEqual({
            "processorModel": "Intel 155H",
            "tdp": 0.8163265306122449,
            "performancePoints": 0.3956128967857856,
            "energyPoints": 0.6278240190249703,
            "percentile": 71
        });
    })
    test('testing score of product cn54905', async () => {
        const productID = 'cn54905';

        const score = await SustainabilityService.getScore(productID, params);

        expect(score).toEqual({
            "processorModel": "AMD 8540U",
            "tdp": 0.5510204081632653,
            "performancePoints": 0.38091435416250746,
            "energyPoints": 0.32461355529131986,
            "percentile": 26
        });
    })
    test('testing score with invalid productId', async () => {
        const productID = 'test';

        const score = await SustainabilityService.getScore(productID, params);

        expect(score).toEqual({
            "processorModel": "none",
            "tdp": 0,
            "performancePoints": 0,
            "energyPoints": 0,
            "percentile": 0
        });
    })
})