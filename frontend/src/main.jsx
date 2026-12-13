import React from 'react';
import ReactDOM from 'react-dom/client';
import { useEffect } from 'react';
import { BrowserRouter, useNavigate } from 'react-router-dom';
import { App as NativeApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { Toaster } from 'react-hot-toast';
import App from './App';
import './index.css';

function AndroidBackButtonHandler() {
  const navigate = useNavigate();

  useEffect(() => {
    if (Capacitor.getPlatform() !== 'android') return undefined;

    let listener;
    NativeApp.addListener('backButton', () => {
      if (window.history.state?.idx > 0) {
        navigate(-1);
      } else {
        NativeApp.exitApp();
      }
    }).then((handle) => {
      listener = handle;
    });

    return () => listener?.remove();
  }, [navigate]);

  return null;
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AndroidBackButtonHandler />
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#171717',
            color: '#FFFFFF',
            border: '1px solid #262626',
          },
          success: {
            iconTheme: { primary: '#DC2626', secondary: '#FFFFFF' },
          },
          error: {
            iconTheme: { primary: '#EF4444', secondary: '#FFFFFF' },
          },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
);
