// Simplified sync service for MVP - remove NetInfo for now
import { store } from '../store/store';
import {
  setOnlineStatus,
  setSyncStatus,
  setLastSyncAt,
  updateQueueItemStatus,
  incrementRetry,
  removeFromQueue,
} from '../store/slices/syncSlice';
import {
  updatePlantationSyncStatus,
  addPhotoToPlantation,
} from '../store/slices/plantationSlice';
import { apiService, CreatePlantationRequest, VerificationRequest } from './apiService';

class SyncService {
  private isInitialized = false;
  private syncInterval: NodeJS.Timeout | null = null;

  async initialize() {
    if (this.isInitialized) return;

    // For web, assume online status
    store.dispatch(setOnlineStatus(navigator.onLine));
    
    // Listen to online/offline events on web
    window.addEventListener('online', () => {
      store.dispatch(setOnlineStatus(true));
      this.processQueue();
    });
    
    window.addEventListener('offline', () => {
      store.dispatch(setOnlineStatus(false));
    });

    // Start periodic sync (every 5 minutes)
    this.startPeriodicSync();

    this.isInitialized = true;
  }

  startPeriodicSync() {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
    }

    this.syncInterval = setInterval(() => {
      this.processQueue();
    }, 5 * 60 * 1000); // 5 minutes
  }

  stopPeriodicSync() {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }
  }

  async processQueue() {
    const state = store.getState();
    const { isOnline } = state.sync;
    const { queue } = state.sync;

    if (!isOnline || queue.length === 0) {
      return;
    }

    store.dispatch(setSyncStatus(true));

    const pendingItems = queue.filter(item => 
      item.status === 'pending' && item.retries < 3
    );

    for (const item of pendingItems) {
      try {
        store.dispatch(updateQueueItemStatus({ id: item.id, status: 'processing' }));

        await this.processQueueItem(item);

        store.dispatch(updateQueueItemStatus({ id: item.id, status: 'completed' }));
        store.dispatch(removeFromQueue(item.id));

      } catch (error) {
        console.error('Sync error for item', item.id, error);
        
        store.dispatch(incrementRetry(item.id));
        
        if (item.retries >= 2) {
          store.dispatch(updateQueueItemStatus({ id: item.id, status: 'failed' }));
        } else {
          store.dispatch(updateQueueItemStatus({ id: item.id, status: 'pending' }));
        }
      }
    }

    store.dispatch(setSyncStatus(false));
    store.dispatch(setLastSyncAt(new Date().toISOString()));
  }

  private async processQueueItem(item: any) {
    switch (item.actionType) {
      case 'CREATE_PLANTATION':
        await this.syncCreatePlantation(item);
        break;
      
      case 'UPDATE_PLANTATION':
        await this.syncUpdatePlantation(item);
        break;
      
      case 'ADD_PHOTO':
        await this.syncAddPhoto(item);
        break;
      
      case 'VERIFY_PLANTATION':
        await this.syncVerifyPlantation(item);
        break;
      
      default:
        console.warn('Unknown sync action type:', item.actionType);
    }
  }

  private async syncCreatePlantation(item: any) {
    const plantation = item.payload;
    
    // Convert to API format
    const apiData: CreatePlantationRequest = {
      name: plantation.name,
      species: plantation.species,
      count: plantation.count,
      area: plantation.area,
      latitude: plantation.latitude,
      longitude: plantation.longitude,
      accuracy: plantation.accuracy,
      photos: plantation.photos,
      owner: plantation.owner,
      community: plantation.community,
      planting_date: plantation.plantingDate,
      carbon_estimate: plantation.carbonEstimate,
    };

    const syncedPlantation = await apiService.createPlantation(apiData);
    
    // Update local plantation status
    store.dispatch(updatePlantationSyncStatus({
      id: plantation.id,
      status: 'synced'
    }));
  }

  private async syncUpdatePlantation(item: any) {
    const { plantationId, updates } = item.payload;
    
    await apiService.updatePlantation(plantationId, updates);
    
    store.dispatch(updatePlantationSyncStatus({
      id: plantationId,
      status: 'synced'
    }));
  }

  private async syncAddPhoto(item: any) {
    const { plantationId, photo } = item.payload;
    
    // For photo sync, we might need a separate endpoint
    // For now, we'll just update the local status
    store.dispatch(updatePlantationSyncStatus({
      id: plantationId,
      status: 'synced'
    }));
  }

  private async syncVerifyPlantation(item: any) {
    const verificationData: VerificationRequest = item.payload;
    
    const result = await apiService.verifyPlantation(verificationData);
    
    // Update plantation with AI analysis results
    const state = store.getState();
    const plantation = state.plantation.plantations.find(
      p => p.id === result.plantation_id
    );
    
    if (plantation) {
      // Update plantation status based on verification
      let newStatus = plantation.status;
      
      if (result.confidence > 90 && result.health_status === 'healthy') {
        newStatus = 'verified';
      } else if (result.health_status === 'at-risk') {
        newStatus = 'at-risk';
      } else if (result.health_status === 'damaged') {
        newStatus = 'damaged';
      }

      const updatedPlantation = {
        ...plantation,
        status: newStatus,
        carbonEstimate: result.carbon_estimate || plantation.carbonEstimate,
        updatedAt: new Date().toISOString(),
      };

      // Update plantation with AI analysis
      await apiService.updatePlantation(plantation.id, {
        name: updatedPlantation.name,
        species: updatedPlantation.species,
        count: updatedPlantation.count,
        area: updatedPlantation.area,
        latitude: updatedPlantation.latitude,
        longitude: updatedPlantation.longitude,
        accuracy: updatedPlantation.accuracy,
        photos: updatedPlantation.photos,
        owner: updatedPlantation.owner,
        community: updatedPlantation.community,
        planting_date: updatedPlantation.plantingDate,
        carbon_estimate: updatedPlantation.carbonEstimate,
      });
    }
  }

  // Manual sync trigger
  async manualSync() {
    await this.processQueue();
  }

  // Check if network is available
  async isNetworkAvailable(): Promise<boolean> {
    const state = await NetInfo.fetch();
    return state.isConnected || false;
  }
}

export const syncService = new SyncService();
export default syncService;