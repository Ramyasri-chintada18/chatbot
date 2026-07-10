import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import api from '../api';

// --- Theme Context ---
const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    return savedTheme || 'light';
  });

  useEffect(() => {
    localStorage.setItem('theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};


// --- Chat Context ---
const ChatContext = createContext(null);

export const ChatProvider = ({ children }) => {
  const [messages, setMessages] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [currentSession, setCurrentSession] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const fetchSessions = useCallback(async () => {
    try {
      const response = await api.getSessions();
      setSessions(response || []);
    } catch (error) {
      console.error('Failed to fetch chat sessions:', error);
    }
  }, []);

  const fetchMessages = useCallback(async (sessionId) => {
    setIsLoading(true);
    try {
      const response = await api.getConversationHistory(sessionId);
      setMessages(response || []);
    } catch (error) {
      console.error('Failed to fetch conversation history:', error);
      setMessages([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const selectSession = useCallback(async (session) => {
    setCurrentSession(session);
    if (session) {
      await fetchMessages(session.id);
    } else {
      setMessages([]);
    }
  }, [fetchMessages]);

  const startNewChat = useCallback(() => {
    setCurrentSession(null);
    setMessages([]);
  }, []);

  const deleteSession = useCallback(async (sessionId) => {
    try {
      await api.deleteSession(sessionId);
      await fetchSessions();
      if (currentSession?.id === sessionId) {
        startNewChat();
      }
    } catch (error) {
      console.error('Failed to delete session:', error);
    }
  }, [currentSession, fetchSessions, startNewChat]);

  const sendMessage = useCallback(async (content) => {
    if (!content.trim() || isSending) return;
    setIsSending(true);

    let activeSession = currentSession;

    try {
      if (!activeSession) {
        const titlePrompt = content.length > 30 ? content.slice(0, 30) + '...' : content;
        const createRes = await api.createSession({ title: titlePrompt });
        activeSession = createRes;
        setCurrentSession(activeSession);
        setSessions(prev => [activeSession, ...prev]);
      }

      const userMsg = {
        id: `user-${Date.now()}`,
        role: 'user',
        content: content,
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, userMsg]);

      const assistantReply = await api.sendMessage(activeSession.id, { message: content });
      
      if (assistantReply) {
        setMessages(prev => [...prev, assistantReply]);
      }
      
      await fetchSessions();
    } catch (error) {
      console.error('Failed to send message:', error);
      const errMsg = {
        id: `error-${Date.now()}`,
        role: 'system',
        content: 'Failed to generate response. Please check your connection or Groq access key.',
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setIsSending(false);
    }
  }, [currentSession, isSending, fetchSessions]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const value = {
    messages,
    setMessages,
    sessions,
    setSessions,
    currentSession,
    setCurrentSession,
    selectSession,
    startNewChat,
    deleteSession,
    sendMessage,
    isLoading,
    setIsLoading,
    isSending,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};

// --- Combined Provider for simple imports ---
export const AppProvider = ({ children }) => {
  return (
    <ThemeProvider>
      <ChatProvider>
        {children}
      </ChatProvider>
    </ThemeProvider>
  );
};
