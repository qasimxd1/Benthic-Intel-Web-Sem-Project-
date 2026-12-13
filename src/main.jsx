import React from 'react';
import ReactDOM from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './styles/oceanic.css';
import App from './App.jsx';
import { OceanProvider } from './context/OceanContext.jsx';
import { registerServiceWorker } from './services/pwa.js';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <OceanProvider>
      <App />
    </OceanProvider>
  </React.StrictMode>
);

registerServiceWorker();
