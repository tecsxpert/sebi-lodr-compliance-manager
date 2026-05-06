import apiClient from './api';

const complianceService = {
  getAllRecords: async (page = 0, size = 10) => {
    const response = await apiClient.get(`/api/compliance/all?page=${page}&size=${size}`);
    return response.data;
  },

  getRecordById: async (id) => {
    const response = await apiClient.get(`/api/compliance/${id}`);
    return response.data;
  },

  createRecord: async (data) => {
    const response = await apiClient.post('/api/compliance/create', data);
    return response.data;
  },

  updateRecord: async (id, data) => {
    const response = await apiClient.put(`/api/compliance/${id}`, data);
    return response.data;
  },

  deleteRecord: async (id) => {
    const response = await apiClient.delete(`/api/compliance/${id}`);
    return response.data;
  },

  searchRecords: async (query) => {
    const response = await apiClient.get(`/api/compliance/search?q=${query}`);
    return response.data;
  },

  getStats: async () => {
    const response = await apiClient.get('/api/compliance/stats');
    return response.data;
  },

  exportCSV: async () => {
    const response = await apiClient.get('/api/export/csv', { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'compliance_records.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
  }
};

export default complianceService;
