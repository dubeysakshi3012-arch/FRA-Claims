import axios from 'axios';
import { Village, VillageFilters, ApiResponse } from '@shared/types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const villageService = {
  async getVillages(params: {
    page?: number;
    limit?: number;
    filters?: VillageFilters;
  } = {}): Promise<ApiResponse<{ villages: Village[]; pagination: any }>> {
    const { page = 1, limit = 10, filters = {} } = params;
    const response = await api.get('/villages', {
      params: { page, limit, ...filters },
    });
    return response.data;
  },

  async getVillageById(id: number): Promise<ApiResponse<Village>> {
    const response = await api.get(`/villages/${id}`);
    return response.data;
  },

  async searchVillages(query: string): Promise<ApiResponse<Village[]>> {
    const response = await api.get('/villages/search', {
      params: { q: query },
    });
    return response.data;
  },

  async createVillage(villageData: Partial<Village>): Promise<ApiResponse<Village>> {
    const response = await api.post('/villages', villageData);
    return response.data;
  },

  async updateVillage(id: number, villageData: Partial<Village>): Promise<ApiResponse<Village>> {
    const response = await api.put(`/villages/${id}`, villageData);
    return response.data;
  },

  async deleteVillage(id: number): Promise<void> {
    await api.delete(`/villages/${id}`);
  },

  async getVillageClaims(id: number, params: { status?: string; type?: string } = {}): Promise<ApiResponse<any[]>> {
    const response = await api.get(`/villages/${id}/claims`, { params });
    return response.data;
  },

  async getVillageAssets(id: number, params: { type?: string } = {}): Promise<ApiResponse<any[]>> {
    const response = await api.get(`/villages/${id}/assets`, { params });
    return response.data;
  },

  async getVillageRecommendations(id: number, params: { priority?: string; status?: string } = {}): Promise<ApiResponse<any[]>> {
    const response = await api.get(`/villages/${id}/recommendations`, { params });
    return response.data;
  },

  async getVillageStatistics(id: number): Promise<ApiResponse<any>> {
    const response = await api.get(`/villages/${id}/statistics`);
    return response.data;
  },
};
