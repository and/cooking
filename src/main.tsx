import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { TimersProvider } from './TimersProvider.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <TimersProvider>
      <App />
    </TimersProvider>
  </StrictMode>,
)
