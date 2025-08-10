import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import ErrorBoundary from "@/components/ErrorBoundary";

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AfroRiskApp from './AfroRiskAppSimple';
import AdvancedAnalytics from './pages/AdvancedAnalytics';
import ProjectsList from './pages/ProjectsList';
import EnhancedMarketplace from './pages/EnhancedMarketplace';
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
                <Route path="/" element={<AfroRiskApp />} />
                <Route path="/dashboard" element={<AfroRiskApp />} />
                <Route path="/analytics" element={<AdvancedAnalytics />} />
                <Route path="/projects" element={<ProjectsList />} />
                <Route path="/marketplace" element={<EnhancedMarketplace />} />
                <Route path="/projects/:id" element={<ProjectDetails />} />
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
