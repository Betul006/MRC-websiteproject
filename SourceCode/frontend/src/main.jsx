import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { CssBaseline, ThemeProvider } from '@mui/material';
import theme from './theme';
import { AuthProvider } from './auth/AuthContext';
import { CartProvider } from './cart/CartContext';
import App from './App';
import './index.css';
import './styles/site.css';

/*
 * UYGULAMANIN BAŞLANGIÇ NOKTASI
 * ThemeProvider: MUI temasını (renkler, yazı tipi) bütün sayfalara uygular
 * CssBaseline:   tarayıcıların varsayılan stillerini sıfırlar
 * BrowserRouter: sayfalar arası geçişi sağlar
 * AuthProvider:  giriş durumunu bütün sayfalara açar
 */
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <AuthProvider>
          <CartProvider>
            <App />
          </CartProvider>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  </StrictMode>,
);
