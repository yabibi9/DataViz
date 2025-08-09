import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type UserRole = 'investor' | 'developer' | 'analyst' | 'admin';
export type Theme = 'light' | 'dark' | 'system';

interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

interface NotificationState {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
}

interface FilterState {
  countries: string[];
  sectors: string[];
  riskRange: [number, number];
  fundingRange: [number, number];
  dateRange: [Date | null, Date | null];
}

interface AppState {
  // User & Auth
  user: User | null;
  isAuthenticated: boolean;
  
  // Theme
  theme: Theme;
  isDarkMode: boolean;
  
  // Navigation
  activeView: string;
  sidebarOpen: boolean;
  
  // Filters
  filters: FilterState;
  
  // Notifications
  notifications: NotificationState[];
  unreadCount: number;
  
  // Data refresh
  lastDataUpdate: Date | null;
  isDataLoading: boolean;
  autoRefreshEnabled: boolean;
  refreshInterval: number; // seconds
  
  // Analytics settings
  selectedMetrics: string[];
  selectedCountries: string[];
  timeRange: string;
  comparisonMode: boolean;
  
  // Actions
  setUser: (user: User | null) => void;
  setTheme: (theme: Theme) => void;
  toggleDarkMode: () => void;
  setActiveView: (view: string) => void;
  toggleSidebar: () => void;
  updateFilters: (filters: Partial<FilterState>) => void;
  resetFilters: () => void;
  addNotification: (notification: Omit<NotificationState, 'id' | 'timestamp' | 'read'>) => void;
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;
  setDataLoading: (loading: boolean) => void;
  updateLastRefresh: () => void;
  toggleAutoRefresh: () => void;
  setRefreshInterval: (interval: number) => void;
  updateAnalyticsSettings: (settings: {
    selectedMetrics?: string[];
    selectedCountries?: string[];
    timeRange?: string;
    comparisonMode?: boolean;
  }) => void;
}

const defaultFilters: FilterState = {
  countries: [],
  sectors: [],
  riskRange: [0, 10],
  fundingRange: [0, 100000000],
  dateRange: [null, null]
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      isAuthenticated: false,
      theme: 'system',
      isDarkMode: false,
      activeView: 'dashboard',
      sidebarOpen: false,
      filters: defaultFilters,
      notifications: [],
      unreadCount: 0,
      lastDataUpdate: null,
      isDataLoading: false,
      autoRefreshEnabled: true,
      refreshInterval: 300,
      selectedMetrics: ['gdp', 'risk', 'fdi'],
      selectedCountries: ['ghana', 'kenya', 'nigeria'],
      timeRange: '1Y',
      comparisonMode: false,

      // Actions
      setUser: (user) => set({ user, isAuthenticated: !!user }),
      
      setTheme: (theme) => {
        const isDarkMode = theme === 'dark' || 
          (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
        
        if (isDarkMode) {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
        
        set({ theme, isDarkMode });
      },
      
      toggleDarkMode: () => {
        const { isDarkMode } = get();
        const newDarkMode = !isDarkMode;
        
        if (newDarkMode) {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
        
        set({ 
          isDarkMode: newDarkMode,
          theme: newDarkMode ? 'dark' : 'light'
        });
      },
      
      setActiveView: (activeView) => set({ activeView }),
      
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      
      updateFilters: (newFilters) => set((state) => ({
        filters: { ...state.filters, ...newFilters }
      })),
      
      resetFilters: () => set({ filters: defaultFilters }),
      
      addNotification: (notification) => {
        const id = Date.now().toString();
        const newNotification: NotificationState = {
          ...notification,
          id,
          timestamp: new Date(),
          read: false
        };
        
        set((state) => ({
          notifications: [newNotification, ...state.notifications],
          unreadCount: state.unreadCount + 1
        }));
      },
      
      markNotificationRead: (id) => set((state) => ({
        notifications: state.notifications.map(n => 
          n.id === id ? { ...n, read: true } : n
        ),
        unreadCount: Math.max(0, state.unreadCount - 1)
      })),
      
      clearNotifications: () => set({ notifications: [], unreadCount: 0 }),
      
      setDataLoading: (isDataLoading) => set({ isDataLoading }),
      
      updateLastRefresh: () => set({ lastDataUpdate: new Date() }),
      
      toggleAutoRefresh: () => set((state) => ({ 
        autoRefreshEnabled: !state.autoRefreshEnabled 
      })),
      
      setRefreshInterval: (refreshInterval) => set({ refreshInterval }),
      
      updateAnalyticsSettings: (settings) => set((state) => ({
        selectedMetrics: settings.selectedMetrics ?? state.selectedMetrics,
        selectedCountries: settings.selectedCountries ?? state.selectedCountries,
        timeRange: settings.timeRange ?? state.timeRange,
        comparisonMode: settings.comparisonMode ?? state.comparisonMode
      }))
    }),
    {
      name: 'afrorisk-store',
      partialize: (state) => ({
        user: state.user,
        theme: state.theme,
        filters: state.filters,
        autoRefreshEnabled: state.autoRefreshEnabled,
        refreshInterval: state.refreshInterval,
        selectedMetrics: state.selectedMetrics,
        selectedCountries: state.selectedCountries,
        timeRange: state.timeRange
      })
    }
  )
);