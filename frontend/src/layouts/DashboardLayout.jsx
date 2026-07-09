import React, { useContext, useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import useChat from '../hooks/useChat';
import ThemeContext from '../context/ThemeContext';

export const DashboardLayout = ({ children }) => {
  const { sessions, currentSession, selectSession, startNewChat, deleteSession, sendMessage, isSending } = useChat();
  const { theme, toggleTheme } = useContext(ThemeContext);
  const navigate = useNavigate();
  const location = useLocation();

  const [showSuggestionsDropdown, setShowSuggestionsDropdown] = useState(false);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      const trigger = document.getElementById('suggestions-menu-trigger');
      const menu = document.getElementById('suggestions-dropdown-menu');
      if (trigger && menu) {
        if (!trigger.contains(e.target) && !menu.contains(e.target)) {
          setShowSuggestionsDropdown(false);
        }
      } else {
        setShowSuggestionsDropdown(false);
      }
    };
    if (showSuggestionsDropdown) {
      window.addEventListener('click', handleOutsideClick);
    }
    return () => {
      window.removeEventListener('click', handleOutsideClick);
    };
  }, [showSuggestionsDropdown]);

  const suggestionCards = [
    {
      title: 'Coding Assistant',
      desc: 'Help with writing, refactoring, and debugging code.',
      prompt: 'Act as a professional Coding Assistant. Help me write, optimize, or debug code. Share best practices and explain details clearly.'
    },
    {
      title: 'Content Creator Assistant',
      desc: 'Help with copywriting, articles, and creative drafting.',
      prompt: 'Act as a Content Creator Assistant. Help me brainstorm ideas, write engaging copy, or draft articles and social media posts.'
    },
    {
      title: 'Research Assistant',
      desc: 'Help with summarizing, analyzing, and finding information.',
      prompt: 'Act as a Research Assistant. Help me analyze documentation, summarize complex topics, and find key facts efficiently.'
    }
  ];

  const handleSuggestionClick = (promptText) => {
    if (isSending) return;
    sendMessage(promptText);
    setShowSuggestionsDropdown(false);
    if (location.pathname !== '/dashboard/chat') {
      navigate('/dashboard/chat');
    }
  };

  // Navigate to New Chat page
  const handleNewChat = () => {
    startNewChat();
    navigate('/dashboard/chat');
  };

  const handleSelectSession = (session) => {
    selectSession(session);
    navigate('/dashboard/chat');
  };

  // Check if session link is active in layout
  const isSessionActive = (sessionId) => {
    return currentSession?.id === sessionId && location.pathname === '/dashboard/chat';
  };

  return (
    <div className="claude-dashboard" style={{
      display: 'flex',
      height: '100vh',
      width: '100vw',
      backgroundColor: 'var(--claude-bg)',
      color: 'var(--claude-text)',
      fontFamily: 'var(--font-sans)',
      overflow: 'hidden'
    }}>
      {/* Sidebar Layout */}
      <aside className="claude-sidebar" style={{
        width: '260px',
        backgroundColor: 'var(--claude-sidebar)',
        borderRight: '1px solid var(--claude-border)',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
        height: '100%'
      }}>
        {/* Sidebar Header */}
        <div style={{
          padding: '24px 20px 16px 20px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          {/* Claude Star Logo Symbol */}
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            backgroundColor: 'var(--claude-accent)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L14.85 9.15L22 12L14.85 14.85L12 22L9.15 14.85L2 12L9.15 9.15L12 2Z" fill="#fff"/>
            </svg>
          </div>
          <span style={{
            fontFamily: 'var(--font-display)',
            fontSize: '18px',
            fontWeight: '600',
            letterSpacing: '-0.3px',
            color: 'var(--claude-text)'
          }}>Luma</span>
        </div>

        {/* Action Button: New Chat */}
        <div style={{ padding: '0 16px 16px 16px' }}>
          <button
            onClick={handleNewChat}
            style={{
              width: '100%',
              padding: '12px 16px',
              borderRadius: '8px',
              backgroundColor: 'transparent',
              border: '1px solid var(--claude-border)',
              color: 'var(--claude-text)',
              fontSize: '14px',
              fontWeight: '500',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              transition: 'all 0.2s ease',
              boxShadow: 'none'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--claude-bg)';
              e.currentTarget.style.borderColor = 'var(--claude-accent)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.borderColor = 'var(--claude-border)';
            }}
          >
            <span>Start a new chat</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
          </button>
        </div>

        {/* Sessions / Chat History Scroll List */}
        <div className="sidebar-sessions" style={{
          flex: 1,
          overflowY: 'auto',
          padding: '0 8px 16px 8px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px'
        }}>
          {/* Prompt Templates (Dropdown menu) */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '4px 12px',
            position: 'relative'
          }}>
            <span style={{
              fontSize: '11px',
              fontWeight: '600',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              color: 'var(--claude-text-muted)'
            }}>Prompt Templates</span>

            {/* Three Dots Button Trigger */}
            <button
              id="suggestions-menu-trigger"
              onClick={(e) => {
                e.stopPropagation();
                setShowSuggestionsDropdown(prev => !prev);
              }}
              style={{
                backgroundColor: 'transparent',
                border: 'none',
                color: 'var(--claude-text-muted)',
                cursor: 'pointer',
                padding: '6px',
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.06)';
                e.currentTarget.style.color = 'var(--claude-text)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = 'var(--claude-text-muted)';
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="1.5"></circle>
                <circle cx="19" cy="12" r="1.5"></circle>
                <circle cx="5" cy="12" r="1.5"></circle>
              </svg>
            </button>

            {/* Floating Dropdown Menu */}
            {showSuggestionsDropdown && (
              <div
                id="suggestions-dropdown-menu"
                style={{
                  position: 'absolute',
                  top: '32px',
                  right: '12px',
                  width: '240px',
                  backgroundColor: 'var(--claude-card)',
                  border: '1px solid var(--claude-border)',
                  borderRadius: '12px',
                  padding: '8px',
                  boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)',
                  zIndex: 999,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                  animation: 'fadeIn 0.2s ease-out'
                }}
              >
                {suggestionCards.map((card, idx) => (
                  <div
                    key={idx}
                    onClick={() => handleSuggestionClick(card.prompt)}
                    style={{
                      padding: '8px 10px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                      textAlign: 'left',
                      border: '1px solid transparent'
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--claude-sidebar)';
                      e.currentTarget.style.borderColor = 'var(--claude-border)';
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                      e.currentTarget.style.borderColor = 'transparent';
                    }}
                  >
                    <div style={{
                      fontSize: '12.5px',
                      fontWeight: '550',
                      color: 'var(--claude-text)',
                      marginBottom: '2px'
                    }}>{card.title}</div>
                    <div style={{
                      fontSize: '11px',
                      color: 'var(--claude-text-muted)',
                      lineHeight: '1.3'
                    }}>{card.desc}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Chats Section */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '4px'
          }}>
            <div style={{
              fontSize: '11px',
              fontWeight: '600',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              color: 'var(--claude-text-muted)',
              padding: '8px 12px 4px 12px'
            }}>Recent Chats</div>

            {sessions.length === 0 ? (
              <div style={{
                fontSize: '13px',
                color: 'var(--claude-text-muted)',
                padding: '12px 12px',
                textAlign: 'center',
                fontStyle: 'italic'
              }}>No sessions yet</div>
            ) : (
              sessions.map((session) => (
                <div
                  key={session.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '8px 12px',
                    borderRadius: '6px',
                    backgroundColor: isSessionActive(session.id) ? 'var(--claude-border)' : 'transparent',
                    color: isSessionActive(session.id) ? 'var(--claude-text)' : 'var(--claude-text-muted)',
                    cursor: 'pointer',
                    transition: 'background-color 0.2s',
                    group: 'true',
                    position: 'relative'
                  }}
                  className="session-list-item"
                  onClick={() => handleSelectSession(session)}
                  onMouseOver={(e) => {
                    if (!isSessionActive(session.id)) {
                      e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.03)';
                    }
                    const trash = e.currentTarget.querySelector('.delete-session-btn');
                    if (trash) trash.style.opacity = '1';
                  }}
                  onMouseOut={(e) => {
                    if (!isSessionActive(session.id)) {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }
                    const trash = e.currentTarget.querySelector('.delete-session-btn');
                    if (trash) trash.style.opacity = '0';
                  }}
                >
                  <div style={{
                    flex: 1,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    fontSize: '13.5px',
                    marginRight: '20px',
                    fontWeight: isSessionActive(session.id) ? '500' : '400'
                  }}>
                    {session.title || 'Untitled Session'}
                  </div>
                  {/* Delete button (shows on hover) */}
                  <button
                    className="delete-session-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteSession(session.id);
                    }}
                    style={{
                      position: 'absolute',
                      right: '12px',
                      backgroundColor: 'transparent',
                      border: 'none',
                      color: 'var(--claude-text-muted)',
                      cursor: 'pointer',
                      opacity: 0,
                      transition: 'opacity 0.2s',
                      padding: '2px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                    onMouseOver={(e) => e.stopPropagation()}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="3 6 5 6 21 6"></polyline>
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Sidebar Footer (Theme controls & Profile card) */}
        <div style={{
          padding: '16px',
          borderTop: '1px solid var(--claude-border)',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}>
          {/* Theme Toggle option */}
          <button
            onClick={toggleTheme}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              backgroundColor: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--claude-text-muted)',
              fontSize: '13.5px',
              padding: '6px 4px',
              textAlign: 'left'
            }}
          >
            {theme === 'dark' ? (
              <>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="5"></circle>
                  <line x1="12" y1="1" x2="12" y2="3"></line>
                  <line x1="12" y1="21" x2="12" y2="23"></line>
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                  <line x1="1" y1="12" x2="3" y2="12"></line>
                  <line x1="21" y1="12" x2="23" y2="12"></line>
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
                </svg>
                <span>Light Mode</span>
              </>
            ) : (
              <>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
                </svg>
                <span>Dark Mode</span>
              </>
            )}
          </button>

          {/* User profile details block */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '4px'
          }}>
            <div style={{
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              backgroundColor: 'var(--claude-text-muted)',
              color: 'var(--claude-sidebar)',
              fontSize: '11px',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              textTransform: 'uppercase'
            }}>RS</div>
            <div style={{ overflow: 'hidden' }}>
              <div style={{ fontSize: '13px', fontWeight: '500', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>Ramya Sri</div>
              <div style={{ fontSize: '11px', color: 'var(--claude-text-muted)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>ramya.sri@workplace.com</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Pane */}
      <main style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        backgroundColor: 'var(--claude-bg)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {children}
      </main>
    </div>
  );
};

export default DashboardLayout;
