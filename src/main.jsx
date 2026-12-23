import React from 'react';
import ReactDOM from 'react-dom/client';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import App from './App.jsx';
import './styles/couture.css';
import './styles/ecommerce.css';
import './styles/v3-overhaul.css';
import './styles/v4-enterprise.css';
import './styles/v5-flagship.css';
import './styles/v6-realtime-polish.css';
import './styles/v7-executive-craft.css';
import './styles/v8-flagship-polish.css';
import './styles/v9-master-responsive.css';
import './styles/v10-master-craft.css';
import './styles/v11-mobile-app-craft.css';
import './styles/v12-editorial-masterpiece.css';
import './styles/v13-final-craft.css';
import './styles/v14-production-lock.css';
import './styles/v15-master-enterprise.css';

// Native Android / iOS Capacitor Polish (Status Bar + Hardware Back Button)
if (Capacitor.isNativePlatform()) {
  document.documentElement.classList.add('is-native-app');
  StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
  StatusBar.setBackgroundColor({ color: '#1A060C' }).catch(() => {});
  StatusBar.setOverlaysWebView({ overlay: false }).catch(() => {});

  CapApp.addListener('backButton', ({ canGoBack }) => {
    if (window.location.pathname !== '/' && window.location.pathname !== '') {
      window.history.back();
    } else if (canGoBack) {
      window.history.back();
    } else {
      CapApp.exitApp();
    }
  }).catch(() => {});
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
