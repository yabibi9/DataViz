import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import ErrorBoundary from "@/components/ErrorBoundary";

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LayoutShell } from '@/components/layout/LayoutShell';
import AfroRiskApp from './AfroRiskAppSimple';
import AdvancedAnalytics from './pages/AdvancedAnalytics';
import ProjectsList from './pages/ProjectsList';
import { Marketplace } from './pages/MarketplaceNew';
import { EnhancedMarketplace } from './pages/EnhancedMarketplaceNew';
import ProjectDetails from './pages/ProjectDetails';
import { ToastProvider } from './hooks/useToast';;

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <ToastProvider>
            <BrowserRouter>
              <Routes>
                {/* Routes that use LayoutShell */}
                <Route path="/marketplace" element={<LayoutShell><Marketplace /></LayoutShell>} />
                <Route path="/marketplace/enhanced" element={<LayoutShell><EnhancedMarketplace /></LayoutShell>} />
                <Route path="/portfolio" element={<LayoutShell><AfroRiskApp /></LayoutShell>} />
                <Route path="/analytics" element={<LayoutShell><AdvancedAnalytics /></LayoutShell>} />
                <Route path="/projects" element={<LayoutShell><ProjectsList /></LayoutShell>} />
                <Route path="/projects/:id" element={<LayoutShell><ProjectDetails /></LayoutShell>} />
                
                {/* Legacy routes without LayoutShell */}
                <Route path="/" element={<AfroRiskApp />} />
                <Route path="/dashboard" element={<AfroRiskApp />} />
                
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
