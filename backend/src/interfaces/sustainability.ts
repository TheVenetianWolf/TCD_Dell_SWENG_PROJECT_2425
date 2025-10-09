export interface SustainabilityProductParams {
   country: string,
   customerset: string,
   language: string,
   segment: string
}

export interface SustainabilityScoreResponse {
    processorModel: string,
    tdp: number,
    performancePoints: number,
    energyPoints: number
    percentile: number
}