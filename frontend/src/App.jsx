import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import DashboardLayout from './components/DashboardLayout';
import ChatArea from './components/ChatArea';
import './index.css';

const NotFound = () => (
  <div style={{ padding: '2rem', textAlign: 'center' }}>
    <h2>404 - Page Not Found</h2>
    <p>The page you are looking for does not exist.</p>
  </div>
);

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          {/* Main redirect */}
          <Route path="/" element={<Navigate to="/dashboard/chat" replace />} />
          
          {/* Dashboard Route */}
          <Route path="/dashboard" element={
            <DashboardLayout>
              <Navigate to="/dashboard/chat" replace />
            </DashboardLayout>
          } />
          
          {/* Main chat interface Route */}
          <Route path="/dashboard/chat" element={
            <DashboardLayout>
              <ChatArea />
            </DashboardLayout>
          } />

          {/* Catch-all Not Found Route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
