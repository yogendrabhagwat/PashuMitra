import { apiClient } from '../../../lib/axios';

export const reportsApi = {
  downloadCsv: async (type: 'ANIMALS' | 'FINANCIAL' | 'INVENTORY'): Promise<void> => {
    const response = await apiClient.get('/reports/export', {
      params: { type },
      responseType: 'blob',
    });

    const blob = new Blob([response.data], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `pashumitra_${type.toLowerCase()}_report.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};
