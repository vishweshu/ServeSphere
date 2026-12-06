/**
 * ============================================================================
 * Source File: frontend/src/main.tsx
 * Author: Written by Programmer / Developer
 * Project: ServeSphere - Volunteer & Community Service Management Portal
 * Description: Client DOM entry point and React root renderer.
 * ============================================================================
 */

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
