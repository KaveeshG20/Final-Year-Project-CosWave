import axios from 'axios';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const assetService = {
  async uploadImage(file: File): Promise<string> {
    const token = localStorage.getItem('coswave_token');
    const formData = new FormData();
    formData.append('file', file);

    const { data } = await axios.post(`${API}/assets/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        Authorization: `Bearer ${token}`,
      },
    });

    // Return full URL for the uploaded file
    const baseUrl = API.replace('/api', '');
    return `${baseUrl}${data.data.url}`;
  },
};
