import {create} from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Bookmark {
  id: string;
  title: string;
  url: string;
  favicon?: string;
  createdAt: number;
}

export interface SearchResult {
  title: string;
  snippet: string;
  url: string;
}

export interface Tab {
  id: string;
  url: string;
  title: string;
  isActive: boolean;
}

interface BrowserState {
  // Navigation
  currentUrl: string;
  canGoBack: boolean;
  canGoForward: boolean;
  isLoading: boolean;
  pageTitle: string;

  // Tabs
  tabs: Tab[];
  activeTabId: string;

  // Bookmarks
  bookmarks: Bookmark[];

  // Search
  searchResults: SearchResult[];
  searchQuery: string;
  isSearching: boolean;

  // Car Display
  isCarConnected: boolean;
  carPlatform: 'android_auto' | 'carplay' | null;

  // Actions
  setCurrentUrl: (url: string) => void;
  setCanGoBack: (can: boolean) => void;
  setCanGoForward: (can: boolean) => void;
  setIsLoading: (loading: boolean) => void;
  setPageTitle: (title: string) => void;

  addTab: (url?: string) => void;
  removeTab: (id: string) => void;
  setActiveTab: (id: string) => void;
  updateTab: (id: string, updates: Partial<Tab>) => void;

  addBookmark: (bookmark: Omit<Bookmark, 'id' | 'createdAt'>) => void;
  removeBookmark: (id: string) => void;
  loadBookmarks: () => Promise<void>;

  setSearchResults: (results: SearchResult[]) => void;
  setSearchQuery: (query: string) => void;
  setIsSearching: (searching: boolean) => void;

  setCarConnected: (connected: boolean, platform?: 'android_auto' | 'carplay') => void;
}

const generateId = () => Math.random().toString(36).substring(2, 9);

export const useBrowserStore = create<BrowserState>((set, get) => ({
  // Initial state
  currentUrl: 'https://www.google.com',
  canGoBack: false,
  canGoForward: false,
  isLoading: false,
  pageTitle: '',

  tabs: [{id: generateId(), url: 'https://www.google.com', title: 'New Tab', isActive: true}],
  activeTabId: '',

  bookmarks: [],

  searchResults: [],
  searchQuery: '',
  isSearching: false,

  isCarConnected: false,
  carPlatform: null,

  // Navigation actions
  setCurrentUrl: (url: string) => set({currentUrl: url}),
  setCanGoBack: (can: boolean) => set({canGoBack: can}),
  setCanGoForward: (can: boolean) => set({canGoForward: can}),
  setIsLoading: (loading: boolean) => set({isLoading: loading}),
  setPageTitle: (title: string) => {
    const state = get();
    const activeTab = state.tabs.find(t => t.isActive);
    if (activeTab) {
      set({
        pageTitle: title,
        tabs: state.tabs.map(t =>
          t.id === activeTab.id ? {...t, title} : t,
        ),
      });
    } else {
      set({pageTitle: title});
    }
  },

  // Tab actions
  addTab: (url = 'https://www.google.com') => {
    const newTab: Tab = {
      id: generateId(),
      url,
      title: 'New Tab',
      isActive: true,
    };
    set(state => ({
      tabs: [
        ...state.tabs.map(t => ({...t, isActive: false})),
        newTab,
      ],
      activeTabId: newTab.id,
      currentUrl: url,
    }));
  },

  removeTab: (id: string) => {
    set(state => {
      const filtered = state.tabs.filter(t => t.id !== id);
      if (filtered.length === 0) {
        const newTab: Tab = {
          id: generateId(),
          url: 'https://www.google.com',
          title: 'New Tab',
          isActive: true,
        };
        return {tabs: [newTab], activeTabId: newTab.id, currentUrl: newTab.url};
      }
      if (!filtered.some(t => t.isActive)) {
        filtered[filtered.length - 1].isActive = true;
      }
      const active = filtered.find(t => t.isActive)!;
      return {tabs: filtered, activeTabId: active.id, currentUrl: active.url};
    });
  },

  setActiveTab: (id: string) => {
    set(state => {
      const tabs = state.tabs.map(t => ({...t, isActive: t.id === id}));
      const active = tabs.find(t => t.id === id);
      return {tabs, activeTabId: id, currentUrl: active?.url || state.currentUrl};
    });
  },

  updateTab: (id: string, updates: Partial<Tab>) => {
    set(state => ({
      tabs: state.tabs.map(t => (t.id === id ? {...t, ...updates} : t)),
    }));
  },

  // Bookmark actions
  addBookmark: async (bookmark) => {
    const newBookmark: Bookmark = {
      ...bookmark,
      id: generateId(),
      createdAt: Date.now(),
    };
    set(state => {
      const updated = [...state.bookmarks, newBookmark];
      AsyncStorage.setItem('bookmarks', JSON.stringify(updated));
      return {bookmarks: updated};
    });
  },

  removeBookmark: async (id: string) => {
    set(state => {
      const updated = state.bookmarks.filter(b => b.id !== id);
      AsyncStorage.setItem('bookmarks', JSON.stringify(updated));
      return {bookmarks: updated};
    });
  },

  loadBookmarks: async () => {
    try {
      const stored = await AsyncStorage.getItem('bookmarks');
      if (stored) {
        set({bookmarks: JSON.parse(stored)});
      }
    } catch (e) {
      console.error('Failed to load bookmarks:', e);
    }
  },

  // Search actions
  setSearchResults: (results: SearchResult[]) => set({searchResults: results}),
  setSearchQuery: (query: string) => set({searchQuery: query}),
  setIsSearching: (searching: boolean) => set({isSearching: searching}),

  // Car display actions
  setCarConnected: (connected, platform) =>
    set({isCarConnected: connected, carPlatform: platform || null}),
}));
