import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import chatApi from '../api/chatApi';
import conversationApi from '../api/conversationApi';

const ChatContext = createContext(null);

export const ChatProvider = ({ children }) => {
  const [messages, setMessages] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [currentSession, setCurrentSession] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);

  // Fetch all sessions from the server
  const fetchSessions = useCallback(async () => {
    try {
      const response = await chatApi.getSessions();
      setSessions(response || []);
    } catch (error) {
      console.error('Failed to fetch chat sessions:', error);
    }
  }, []);

  // Fetch messages for a specific session code
  const fetchMessages = useCallback(async (sessionId) => {
    setIsLoading(true);
    try {
      const response = await conversationApi.getConversationHistory(sessionId);
      setMessages(response || []);
    } catch (error) {
      console.error('Failed to fetch conversation history:', error);
      setMessages([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Select/activate a session
  const selectSession = useCallback(async (session) => {
    setCurrentSession(session);
    if (session) {
      await fetchMessages(session.id);
    } else {
      setMessages([]);
    }
  }, [fetchMessages]);

  // Restart space to empty chat (New Chat)
  const startNewChat = useCallback(() => {
    setCurrentSession(null);
    setMessages([]);
  }, []);

  // Delete a session
  const deleteSession = useCallback(async (sessionId) => {
    try {
      await chatApi.deleteSession(sessionId);
      await fetchSessions();
      if (currentSession?.id === sessionId) {
        startNewChat();
      }
    } catch (error) {
      console.error('Failed to delete session:', error);
    }
  }, [currentSession, fetchSessions, startNewChat]);

  // Send a message
  const sendMessage = useCallback(async (content) => {
    if (!content.trim() || isSending) return;
    setIsSending(true);

    let activeSession = currentSession;

    try {
      // 1. If no active session, create one first
      if (!activeSession) {
        const titlePrompt = content.length > 30 ? content.slice(0, 30) + '...' : content;
        const createRes = await chatApi.createSession({ title: titlePrompt });
        activeSession = createRes;
        setCurrentSession(activeSession);
        // Add to active sessions list immediately
        setSessions(prev => [activeSession, ...prev]);
      }

      // 2. Append the user message optimistically
      const userMsg = {
        id: `user-${Date.now()}`,
        role: 'user',
        content: content,
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, userMsg]);

      // 3. Send message payload to server
      const assistantReply = await chatApi.sendMessage(activeSession.id, { message: content });
      
      // 4. Update messages with the conversation state returned
      if (assistantReply) {
        setMessages(prev => [...prev, assistantReply]);
      }
      
      // 5. Refresh sessions list to keep timestamp/titles fresh
      await fetchSessions();
      
    } catch (error) {
      console.error('Failed to send message:', error);
      // Append an system error bubble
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

  // Load sessions list on initial mount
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

export default ChatContext;
