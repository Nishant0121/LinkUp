import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import { BrowserRouter } from 'react-router-dom';
import { AppProvider } from './context/AppContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { SocketProvider } from './context/SocketContext.jsx';
import { ConfessionProvider } from './context/ConfessionContext.jsx';


createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>

      <AuthProvider>
        <AppProvider>
          <SocketProvider>
            <ConfessionProvider>
              <App />
            </ConfessionProvider>

          </SocketProvider>
        </AppProvider>

      </AuthProvider>

    </BrowserRouter>
  </StrictMode >
);

