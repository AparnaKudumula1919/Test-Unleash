import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getAnnotations = async () => {
  try {
    const response = await api.get('/annotations');
    return response.data;
  } catch (error) {
    console.error('Error fetching annotations:', error);
    throw error;
  }
};

export const createAnnotation = async (annotation) => {
  try {
    const response = await api.post('/annotations', annotation);
    return response.data;
  } catch (error) {
    console.error('Error creating annotation:', error);
    throw error;
  }
};

export const deleteAnnotation = async (id) => {
  try {
    await api.delete(`/annotations/${id}`);
  } catch (error) {
    console.error('Error deleting annotation:', error);
    throw error;
  }
};

export default api;
