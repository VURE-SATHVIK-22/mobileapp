import axios from 'axios';
import Constants from 'expo-constants';
import NetInfo from '@react-native-netinfo/netinfo';
import { Plantation } from '../store/slices/plantationSlice';

const API_BASE_URL = Constants.expoConfig?.extra?.backendUrl || process.env.EXPO_PUBLIC_BACKEND_URL;

// Create axios instance with base configuration
const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add network-aware retry logic
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const networkState = await NetInfo.fetch();
    
    if (!networkState.isConnected && error.code === 'NETWORK_ERROR') {
      // Store for offline retry
      console.log('Network error - will retry when online');
      throw new Error('OFFLINE');
    }
    
    return Promise.reject(error);
  }
);

export interface CreatePlantationRequest {
  name: string;
  species: string;
  count: number;
  area: number;
  latitude: number;
  longitude: number;
  accuracy?: number;
  photos: Array<{
    id: string;
    uri: string;
    base64: string;
    latitude?: number;
    longitude?: number;
    timestamp: string;
  }>;
  owner: string;
  community?: string;
  planting_date: string;
  carbon_estimate?: number;
}

export interface VerificationRequest {
  plantation_id: string;
  photos: string[]; // base64 encoded images
  species: string;
  metadata?: Record<string, any>;
}

export interface VerificationResponse {
  plantation_id: string;
  species_detected: string;
  confidence: number;
  health_status: string;
  growth_estimate?: number;
  carbon_estimate?: number;
  recommendations: string[];
}

class ApiService {
  // Plantation endpoints
  async createPlantation(plantationData: CreatePlantationRequest): Promise<Plantation> {
    const response = await api.post('/plantations', plantationData);
    return response.data;
  }

  async getPlantations(skip: number = 0, limit: number = 100): Promise<Plantation[]> {
    const response = await api.get(`/plantations?skip=${skip}&limit=${limit}`);
    return response.data;
  }

  async getPlantation(plantationId: string): Promise<Plantation> {
    const response = await api.get(`/plantations/${plantationId}`);
    return response.data;
  }

  async updatePlantation(plantationId: string, plantationData: Partial<CreatePlantationRequest>): Promise<Plantation> {
    const response = await api.put(`/plantations/${plantationId}`, plantationData);
    return response.data;
  }

  async deletePlantation(plantationId: string): Promise<void> {
    await api.delete(`/plantations/${plantationId}`);
  }

  // AI Verification
  async verifyPlantation(verificationData: VerificationRequest): Promise<VerificationResponse> {
    const response = await api.post('/verify', verificationData);
    return response.data;
  }

  // Statistics
  async getStats(): Promise<{
    total_plantations: number;
    verified_plantations: number;
    total_carbon_estimate: number;
    species_breakdown: Record<string, number>;
  }> {
    const response = await api.get('/stats');
    return response.data;
  }

  // Network status check
  async checkConnection(): Promise<boolean> {
    try {
      await api.get('/');
      return true;
    } catch (error) {
      return false;
    }
  }

  // Health check
  async healthCheck(): Promise<{ status: string; version: string }> {
    const response = await api.get('/');
    return response.data;
  }
}

export const apiService = new ApiService();
export default apiService;