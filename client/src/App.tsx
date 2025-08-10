import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import ErrorBoundary from "@/components/ErrorBoundary";

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LayoutShell } from '@/components/layout/LayoutShell';
import AfroRiskApp from './AfroRiskAppSimple';
import { DashboardUnified } from './pages/DashboardUnified';
import { AnalyticsUnified } from './pages/AnalyticsUnified';
import { AdvancedAnalytics } from './pages/AdvancedAnalytics';
import { ProjectsListUnified } from './pages/ProjectsListUnified';
import { PortfolioUnified } from './pages/PortfolioUnified';
import { Marketplace } from './pages/MarketplaceNew';
import { EnhancedMarketplace } from './pages/EnhancedMarketplaceNew';
import ProjectDetails from './pages/ProjectDetails';
import { CountryDetail } from './pages/CountryDetail';
import { ToastProvider } from './hooks/useToast';;

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <ToastProvider>
            <BrowserRouter>
              <Routes>
                {/* Unified routes with consistent LayoutShell */}
                <Route path="/" element={<LayoutShell><DashboardUnified /></LayoutShell>} />
                <Route path="/dashboard" element={<LayoutShell><DashboardUnified /></LayoutShell>} />
                <Route path="/analytics" element={<LayoutShell><AnalyticsUnified /></LayoutShell>} />
                <Route path="/analytics/advanced" element={<LayoutShell><AdvancedAnalytics /></LayoutShell>} />
                <Route path="/market-data" element={<LayoutShell><AnalyticsUnified /></LayoutShell>} />
                <Route path="/projects" element={<LayoutShell><ProjectsListUnified /></LayoutShell>} />
                <Route path="/marketplace" element={<LayoutShell><Marketplace /></LayoutShell>} />
                <Route path="/marketplace/enhanced" element={<LayoutShell><EnhancedMarketplace /></LayoutShell>} />
                <Route path="/portfolio" element={<LayoutShell><PortfolioUnified /></LayoutShell>} />
                <Route path="/projects/:id" element={<LayoutShell><ProjectDetails /></LayoutShell>} />
                <Route path="/country-detail/:countryName" element={<LayoutShell><CountryDetail /></LayoutShell>} />
                <Route path="/reports" element={<LayoutShell><DashboardUnified /></LayoutShell>} />
                <Route path="/network" element={<LayoutShell><DashboardUnified /></LayoutShell>} />
                <Route path="/settings" element={<LayoutShell><DashboardUnified /></LayoutShell>} />
                
                {/* Legacy standalone route for comparison */}
                <Route path="/legacy" element={<AfroRiskApp />} />
                
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </ToastProvider>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
