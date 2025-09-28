import React from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

console.log('[index] Bootstrapping React application')

const container = document.getElementById('root')
if (!container) {
  console.error('Root container #root not found')
}
const root = createRoot(container)
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
