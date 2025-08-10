import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);

// Register service worker with proper error handling for production deployment
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { scope: '/' })
      .then((registration) => {
        console.log('Service Worker registered successfully:', registration.scope);
        
        // Update service worker when new version available
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                console.log('New application version available');
              }
            });
          }
        });
      })
      .catch((error) => {
        // Only log error in production, skip in development
        if (import.meta.env.PROD) {
          console.error('Service Worker registration failed:', error);
        }
      });
  });
} else if (!('serviceWorker' in navigator)) {
  console.log('Service Worker not supported in this browser');
}
