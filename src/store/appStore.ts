// Zustand store for global application state
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'investor' | 'developer' | 'analyst' | 'admin';
  avatar?: string;
}

interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  action?: {
    label: string;
    onClick: () => void;
  };
}

interface AppState {
  // User state
  user: User | null;
  setUser: (user: User | null) => void;
  
  // Theme state
  isDarkMode: boolean;
  theme: 'light' | 'dark' | 'system';
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  toggleDarkMode: () => void;
  
  // UI state
  activeView: string;
  setActiveView: (view: string) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  
  // Notifications
  notifications: Notification[];
  unreadCount: number;
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
  markAsRead: (id: string) => void;
  clearNotifications: () => void;
  
  // Data state
  lastDataUpdate: Date | null;
  updateLastRefresh: () => void;
  isOnline: boolean;
  setOnlineStatus: (online: boolean) => void;
  
  // Filter state
  filters: {
    country: string;
    sector: string;
    riskRating: string;
    fundingRange: [number, number];
    timeRange: string;
  };
  setFilters: (filters: Partial<AppState['filters']>) => void;
  resetFilters: () => void;
  
  // Analytics state
  selectedMetrics: string[];
  comparisonMode: boolean;
  selectedCountries: string[];
  setSelectedMetrics: (metrics: string[]) => void;
  toggleComparisonMode: () => void;
  setSelectedCountries: (countries: string[]) => void;
  
  // Settings
  settings: {
    dataRefreshInterval: number;
    alertsEnabled: boolean;
    autoSave: boolean;
    currency: string;
    language: string;
  };
  updateSettings: (settings: Partial<AppState['settings']>) => void;
}

const defaultFilters = {
  country: 'all',
  sector: 'all',
  riskRating: 'all',
  fundingRange: [0, 1000] as [number, number],
  timeRange: '1Y'
};

const defaultSettings = {
  dataRefreshInterval: 300000, // 5 minutes
  alertsEnabled: true,
  autoSave: true,
  currency: 'USD',
  language: 'en'
};

// Mock user data for development
const mockUser: User = {
  id: 'user_001',
  name: 'Sarah Okafor',
  email: 'sarah.okafor@afrorisk.solutions',
  role: 'analyst',
  avatar: undefined
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // User state
      user: mockUser,
      setUser: (user) => set({ user }),
      
      // Theme state  
      isDarkMode: false,
      theme: 'system',
      setTheme: (theme) => {
        const isDark = theme === 'dark' || 
          (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
        
        set({ theme, isDarkMode: isDark });
        
        // Apply theme to document
        if (isDark) {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      },
      toggleDarkMode: () => {
        const { isDarkMode } = get();
        const newTheme = isDarkMode ? 'light' : 'dark';
        get().setTheme(newTheme);
      },
      
      // UI state
      activeView: 'dashboard',
      setActiveView: (view) => set({ activeView: view }),
      sidebarOpen: false,
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      
      // Notifications
      notifications: [],
      unreadCount: 0,
      addNotification: (notification) => {
        const newNotification: Notification = {
          ...notification,
          id: `notif_${Date.now()}_${Math.random().toString(36).substring(2)}`,
          timestamp: new Date(),
          read: false
        };
        
        set((state) => ({
          notifications: [newNotification, ...state.notifications],
          unreadCount: state.unreadCount + 1
        }));
      },
      markAsRead: (id) => {
        set((state) => ({
          notifications: state.notifications.map((notif) =>
            notif.id === id ? { ...notif, read: true } : notif
          ),
          unreadCount: Math.max(0, state.unreadCount - 1)
        }));
      },
      clearNotifications: () => set({ notifications: [], unreadCount: 0 }),
      
      // Data state
      lastDataUpdate: null,
      updateLastRefresh: () => set({ lastDataUpdate: new Date() }),
      isOnline: navigator.onLine,
      setOnlineStatus: (online) => set({ isOnline: online }),
      
      // Filter state
      filters: defaultFilters,
      setFilters: (newFilters) => 
        set((state) => ({ filters: { ...state.filters, ...newFilters } })),
      resetFilters: () => set({ filters: defaultFilters }),
      
      // Analytics state
      selectedMetrics: ['energy', 'agriculture', 'technology'],
      comparisonMode: false,
      selectedCountries: ['nigeria', 'kenya', 'ghana'],
      setSelectedMetrics: (metrics) => set({ selectedMetrics: metrics }),
      toggleComparisonMode: () => 
        set((state) => ({ comparisonMode: !state.comparisonMode })),
      setSelectedCountries: (countries) => set({ selectedCountries: countries }),
      
      // Settings
      settings: defaultSettings,
      updateSettings: (newSettings) =>
        set((state) => ({ settings: { ...state.settings, ...newSettings } }))
    }),
    {
      name: 'afrorisk-app-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        theme: state.theme,
        isDarkMode: state.isDarkMode,
        filters: state.filters,
        selectedMetrics: state.selectedMetrics,
        comparisonMode: state.comparisonMode,
        selectedCountries: state.selectedCountries,
        settings: state.settings
      })
    }
  )
);

// Listen for system theme changes
if (typeof window !== 'undefined') {
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  mediaQuery.addEventListener('change', (e) => {
    const { theme, setTheme } = useAppStore.getState();
    if (theme === 'system') {
      setTheme('system'); // Trigger theme update
    }
  });
  
  // Listen for online/offline events
  window.addEventListener('online', () => {
    useAppStore.getState().setOnlineStatus(true);
    useAppStore.getState().addNotification({
      type: 'success',
      title: 'Connection Restored',
      message: 'You are back online. Data will sync automatically.'
    });
  });
  
  window.addEventListener('offline', () => {
    useAppStore.getState().setOnlineStatus(false);
    useAppStore.getState().addNotification({
      type: 'warning',
      title: 'Connection Lost',
      message: 'You are offline. Some features may be limited.'
    });
  });
}

export default useAppStore;