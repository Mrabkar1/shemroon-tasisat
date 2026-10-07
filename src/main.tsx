import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { initPersianValidation } from './utils/persianValidation.ts';
import { initTouchInterceptor } from './utils/touchInterceptor.ts';

// Initialize global Persian form validation messages
initPersianValidation();

// Initialize global Touch Interceptor layer (removes 300ms mobile tap delay)
initTouchInterceptor();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
