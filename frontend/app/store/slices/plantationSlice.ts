import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Photo {
  id: string;
  uri: string;
  base64?: string;
  latitude?: number;
  longitude?: number;
  timestamp: string;
  aiAnalysis?: {
    species?: string;
    confidence?: number;
    healthStatus?: 'healthy' | 'at-risk' | 'damaged';
    carbonEstimate?: number;
  };
}

export interface Plantation {
  id: string;
  name: string;
  species: string;
  count: number;
  area: number; // in square meters
  latitude: number;
  longitude: number;
  accuracy?: number;
  photos: Photo[];
  status: 'active' | 'at-risk' | 'verified' | 'damaged';
  owner: string;
  community?: string;
  plantingDate: string;
  createdAt: string;
  updatedAt: string;
  carbonEstimate?: number;
  syncStatus: 'pending' | 'synced' | 'failed';
}

interface PlantationState {
  plantations: Plantation[];
  currentPlantation?: Plantation;
  isLoading: boolean;
  error: string | null;
}

const initialState: PlantationState = {
  plantations: [],
  currentPlantation: undefined,
  isLoading: false,
  error: null,
};

const plantationSlice = createSlice({
  name: 'plantation',
  initialState,
  reducers: {
    addPlantation: (state, action: PayloadAction<Plantation>) => {
      state.plantations.push(action.payload);
    },
    updatePlantation: (state, action: PayloadAction<Plantation>) => {
      const index = state.plantations.findIndex(p => p.id === action.payload.id);
      if (index !== -1) {
        state.plantations[index] = action.payload;
      }
    },
    deletePlantation: (state, action: PayloadAction<string>) => {
      state.plantations = state.plantations.filter(p => p.id !== action.payload);
    },
    setCurrentPlantation: (state, action: PayloadAction<Plantation | undefined>) => {
      state.currentPlantation = action.payload;
    },
    addPhotoToPlantation: (state, action: PayloadAction<{ plantationId: string; photo: Photo }>) => {
      const plantation = state.plantations.find(p => p.id === action.payload.plantationId);
      if (plantation) {
        plantation.photos.push(action.payload.photo);
        plantation.updatedAt = new Date().toISOString();
        plantation.syncStatus = 'pending';
      }
    },
    updatePlantationSyncStatus: (state, action: PayloadAction<{ id: string; status: 'pending' | 'synced' | 'failed' }>) => {
      const plantation = state.plantations.find(p => p.id === action.payload.id);
      if (plantation) {
        plantation.syncStatus = action.payload.status;
      }
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

export const {
  addPlantation,
  updatePlantation,
  deletePlantation,
  setCurrentPlantation,
  addPhotoToPlantation,
  updatePlantationSyncStatus,
  setLoading,
  setError,
} = plantationSlice.actions;

export default plantationSlice.reducer;