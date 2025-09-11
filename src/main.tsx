import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import {BrowserRouter} from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import { UnsavedChangesProvider } from './components/UnsavedChangesContext.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <UnsavedChangesProvider>
    <BrowserRouter>
    <App/>
    </BrowserRouter>
    </UnsavedChangesProvider>
  </StrictMode>,
)
