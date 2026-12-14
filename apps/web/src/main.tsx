import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../../../docs/design/TOKENS.css'
import './index.css'
import './sakura.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
