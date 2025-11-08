import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { AuthProvider } from './contexts/AuthContext.jsx'

import { RealTimeDataProvider } from './contexts/RealTimeDataContext.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <AuthProvider>
        <RealTimeDataProvider>
          <App />
        </RealTimeDataProvider>
      </AuthProvider>
    </ErrorBoundary>
  </React.StrictMode>,
)
