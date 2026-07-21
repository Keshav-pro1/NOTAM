import axios from 'axios';
import FormData from 'form-data';

const PYTHON_URL = process.env.PYTHON_BACKEND_URL || 'http://localhost:8000';

export const pythonApi = {
  getHealth: async () => {
    try {
      const response = await axios.get(`${PYTHON_URL}/health`, { timeout: 30000 });
      return response.data;
    } catch (error) {
      console.warn('Python backend health check failed:', error.message);
      return { status: 'offline', chunks: 0, sources: [] };
    }
  },

  getSources: async () => {
    try {
      const response = await axios.get(`${PYTHON_URL}/sources`, { timeout: 30000 });
      return response.data;
    } catch (error) {
      console.warn('Python backend sources fetch failed:', error.message);
      return { sources: [], total_chunks: 0 };
    }
  },

  uploadPdf: async (fileBuffer, filename) => {
    const formData = new FormData();
    formData.append('file', fileBuffer, {
      filename: filename,
      contentType: 'application/pdf',
    });

    const response = await axios.post(`${PYTHON_URL}/upload`, formData, {
      headers: {
        ...formData.getHeaders(),
      },
      timeout: 300000, // 5 minutes for PDF ingestion & embeddings
    });
    return response.data;
  },

  askQuestion: async (question) => {
    const response = await axios.post(
      `${PYTHON_URL}/ask`,
      { question },
      {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 60000,
      }
    );
    return response.data;
  },

  clearRag: async () => {
    const response = await axios.delete(`${PYTHON_URL}/clear`, { timeout: 5000 });
    return response.data;
  },
};
