// Ensure `global` exists for some browser-targeted libraries (sockjs/stomp)
if (typeof global === 'undefined') {
  // eslint-disable-next-line no-undef
  window.global = window
}

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
