import axios from 'axios';

import { SustainabilityProductParams, SustainabilityScoreResponse } from '../interfaces/sustainability';
import _sustainabilityData from '../services/sustainabilityData.json'
const sustainabilityData = _sustainabilityData as any;

async function fetchJsonURL(url: string) {
   try {
      const response: any = await axios.get(url, {
         headers: { 'Content-Type': 'application/json' }
      });
      return response.data;
   }
   catch (error) {
      
      console.error("Error fetching data:", error);
      return null;
   }
}

export class SustainabilityService {
   static normalizeValue(value: number, min: number, max: number): number {
      return max !== min ? (value - min) / (max - min) : 0;
   }

   static async getScore(productCode: string, params: SustainabilityProductParams): Promise<SustainabilityScoreResponse> {
      //console.log("Received params:", params);
      var url = "https://personalization.dell.com/psvc/productfeedv4/v4/productfeed?" +
                "country=" + params.country + "&customerSet=" + params.customerset + "&language=" +
                params.language + "&segment=" + params.segment +"&productIds=" + productCode;
      const data = await fetchJsonURL(url);
      var score: SustainabilityScoreResponse = {
         processorModel: "none", tdp: 0,
         performancePoints: 0, energyPoints: 0,
         percentile: 0
      };
      try {
         const spec = data[0].content.techSpecs.find((spec: any) => spec.techSpecCode === "PROC");
         //console.log("Processor spec:", spec.techSpecDesc);
         const masks = [/.*(Intel).*?\si?[3579].*?[-\s](\d\w+)/,
                       /.*(Intel).*?\s([A-Z]\d+)/,
                       /.*(AMD).*?\s[3579].*?\s(\d\w+)/,
                       /.*(Snapdragon).*?\s(\w+-\d+-\d+)/];
         for (const mask of masks) {
            const match = mask.exec(spec.techSpecDesc);
            if (match) {
               score.processorModel = match[1] + " " + match[2];
               const processor = sustainabilityData[score.processorModel];
               if (processor !== undefined) {
                  score.tdp = processor["TDP"];
                  score.performancePoints = processor["Performance Points"];
                  score.energyPoints = processor["Energy Points"];
                  score.percentile = processor["Percentile"];
                  
                  // Get min and max values for normalization
                  const tdpValues = Object.values(sustainabilityData).map((p: any) => p["TDP"]);
                  const perfValues = Object.values(sustainabilityData).map((p: any) => p["Performance Points"]);
                  const energyValues = perfValues.map((p, i) => p / tdpValues[i]);

                  const minTDP = Math.min(...tdpValues);
                  const maxTDP = Math.max(...tdpValues);
                  const minPerf = Math.min(...perfValues);
                  const maxPerf = Math.max(...perfValues);
                  const minEnergy = Math.min(...energyValues);
                  const maxEnergy = Math.max(...energyValues);

                  // Normalize
                  score.tdp = 1-(this.normalizeValue(score.tdp, minTDP, maxTDP));
                  score.performancePoints = this.normalizeValue(score.performancePoints, minPerf, maxPerf);
                  score.energyPoints = this.normalizeValue(score.energyPoints, minEnergy, maxEnergy);
               }
               break;
            }
         }
      } catch (error) {
         console.error("Error fetching processor spec:", error);
      }
      return score;
   }
}

export default SustainabilityService;