import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface SyncQueueItem {
  id: string;
  actionType: 'CREATE_PLANTATION' | 'UPDATE_PLANTATION' | 'ADD_PHOTO' | 'VERIFY_PLANTATION';
  payload: any;
  retries: number;
  createdAt: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
}

interface SyncState {
  queue: SyncQueueItem[];
  isOnline: boolean;
  isSyncing: boolean;
  lastSyncAt: string | null;
}

const initialState: SyncState = {
  queue: [],
  isOnline: false,
  isSyncing: false,
  lastSyncAt: null,
};

const syncSlice = createSlice({
  name: 'sync',
  initialState,
  reducers: {
    addToQueue: (state, action: PayloadAction<Omit<SyncQueueItem, 'id' | 'retries' | 'createdAt' | 'status'>>) => {
      const item: SyncQueueItem = {
        ...action.payload,
        id: Date.now().toString(),
        retries: 0,
        createdAt: new Date().toISOString(),
        status: 'pending',
      };
      state.queue.push(item);
    },
    updateQueueItemStatus: (state, action: PayloadAction<{ id: string; status: SyncQueueItem['status'] }>) => {
      const item = state.queue.find(i => i.id === action.payload.id);
      if (item) {
        item.status = action.payload.status;
      }
    },
    incrementRetry: (state, action: PayloadAction<string>) => {
      const item = state.queue.find(i => i.id === action.payload);
      if (item) {
        item.retries += 1;
      }
    },
    removeFromQueue: (state, action: PayloadAction<string>) => {
      state.queue = state.queue.filter(i => i.id !== action.payload);
    },
    setOnlineStatus: (state, action: PayloadAction<boolean>) => {
      state.isOnline = action.payload;
    },
    setSyncStatus: (state, action: PayloadAction<boolean>) => {
      state.isSyncing = action.payload;
    },
    setLastSyncAt: (state, action: PayloadAction<string>) => {
      state.lastSyncAt = action.payload;
    },
    clearQueue: (state) => {
      state.queue = [];
    },
  },
});

export const {
  addToQueue,
  updateQueueItemStatus,
  incrementRetry,
  removeFromQueue,
  setOnlineStatus,
  setSyncStatus,
  setLastSyncAt,
  clearQueue,
} = syncSlice.actions;

export default syncSlice.reducer;