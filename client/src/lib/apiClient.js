import axios from 'axios';
import { API_BASE_URL, API_TIMEOUT_MS } from '@/config/env';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT_MS,
  headers: {
    'Content-Type': 'application/json',
  },
});

export async function fetchHealth() {
  const { data } = await apiClient.get('/health');
  return data;
}

export async function fetchPresets() {
  const { data } = await apiClient.get('/presets');
  return data;
}

export async function fetchSchema(databaseId) {
  const { data } = await apiClient.get(`/schemas/${databaseId}`);
  return data;
}

export async function askAnalyst({ question, databaseId, maxRetries = 3 }) {
  const { data } = await apiClient.post('/ask-analyst', {
    question,
    database_id: databaseId,
    max_retries: maxRetries,
  });
  return data;
}
