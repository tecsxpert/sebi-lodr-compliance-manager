import apiClient from './api';

const aiService = {
  describeRecord: async (complianceId, recordData) => {
    const response = await apiClient.post('/api/ai/describe', { complianceId, ...recordData });
    return response.data;
  },

  getRecommendations: async (complianceId, recordData) => {
    const response = await apiClient.post('/api/ai/recommend', { complianceId, ...recordData });
    return response.data;
  },

  generateReport: async (complianceId, recordData) => {
    const response = await apiClient.post('/api/ai/generate-report', { complianceId, ...recordData });
    return response.data;
  }
};

export default aiService;
