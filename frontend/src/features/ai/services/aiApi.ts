import { apiClient } from '../../../lib/axios';

export interface WeightPrediction {
  animalId: string;
  earTag: string;
  estimatedWeight: number;
  confidence: number;
  healthIndicator: string;
  growthProjection: { month: string; predictedWeight: number }[];
}

export interface DiagnosticRecommendation {
  symptomsParsed: string;
  species: string;
  diagnosedDisease: string;
  recommendedProtocol: string;
  urgencyRating: 'HIGH_URGENCY' | 'MEDIUM_URGENCY' | 'MONITOR';
  disclaimer: string;
}

export const aiApi = {
  predictWeight: async (animalId: string): Promise<WeightPrediction> => {
    const response = await apiClient.post<WeightPrediction>('/ai/predict-weight', { animalId });
    return response.data;
  },

  recommendTreatment: async (symptoms: string, species: string): Promise<DiagnosticRecommendation> => {
    const response = await apiClient.post<DiagnosticRecommendation>('/ai/recommend-treatment', {
      symptoms,
      species,
    });
    return response.data;
  },
};
