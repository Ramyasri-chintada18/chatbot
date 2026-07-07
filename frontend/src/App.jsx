import React from 'react';
import AppRoutes from './routes/AppRoutes';
import { ChatProvider } from './context/ChatContext';
import { ThemeProvider } from './context/ThemeContext';
import './index.css';

function App() {
  return (
    <ThemeProvider>
      <ChatProvider>
        <AppRoutes />
      </ChatProvider>
    </ThemeProvider>
  );
}

export default App;
