import React, { useState, useEffect, useRef } from 'react';
import { useChat } from '../context/AppContext';

// Filter out cutoff date messages from replies
const filterCutoffText = (text) => {
  if (!text) return text;
  return text.replace(/\s*\(?as\s+of\s+my\s+(knowledge\s+)?cut[- ]?off\s*(date)?\s*(in)?\s*2023\)?/gi, '');
};

// Safe Markdown and Code block component
const MessageContent = ({ content }) => {
  if (!content) return null;
  const filteredContent = filterCutoffText(content);
  const parts = filteredContent.split(/(```[\s\S]*?```)/g);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', lineHeight: '1.6', fontSize: '15px' }}>
      {parts.map((part, index) => {
        if (part.startsWith('```')) {
          const match = part.match(/```(\w*)\n([\s\S]*?)```/);
          const lang = match ? match[1] : '';
          const code = match ? match[2].trim() : part.replace(/```/g, '').trim();

          return (
            <div
              key={index}
              style={{
                backgroundColor: '#1c1c1a',
                color: '#e3e3e2',
                borderRadius: '8px',
                border: '1px solid #2d2d2a',
                margin: '12px 0',
                overflow: 'hidden',
                fontFamily: 'var(--font-mono)',
                fontSize: '13.5px',
                boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'
              }}
            >
              {/* Code block header bar */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '6px 16px',
                backgroundColor: '#141413',
                borderBottom: '1px solid #2e2e2b',
                color: '#9e9e9c',
                fontSize: '11px',
                fontWeight: '600',
                textTransform: 'uppercase'
              }}>
                <span>{lang || 'code'}</span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(code);
                  }}
                  style={{
                    backgroundColor: 'transparent',
                    border: 'none',
                    color: 'inherit',
                    cursor: 'pointer',
                    fontSize: '11px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.color = 'var(--claude-text)'}
                  onMouseOut={(e) => e.currentTarget.style.color = '#9e9e9c'}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                  </svg>
                  Copy
                </button>
              </div>

              {/* Code block body */}
              <pre style={{
                margin: 0,
                padding: '16px',
                overflowX: 'auto',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-all'
              }}>
                <code>{code}</code>
              </pre>
            </div>
          );
        } else {
          // Standard text paragraph with inline code formatting
          const inlineParts = part.split(/(`[^`]+`)/g);

          return (
            <p key={index} style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
              {inlineParts.map((subPart, subIdx) => {
                if (subPart.startsWith('`') && subPart.endsWith('`')) {
                  return (
                    <code
                      key={subIdx}
                      style={{
                        backgroundColor: 'var(--claude-sidebar)',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.9em',
                        border: '1px solid var(--claude-border)',
                        color: 'var(--claude-accent)'
                      }}
                    >
                      {subPart.slice(1, -1)}
                    </code>
                  );
                }
                return subPart;
              })}
            </p>
          );
        }
      })}
    </div>
  );
};


export const ChatArea = () => {
  const { messages, currentSession, sendMessage, isSending } = useChat();
  const [inputText, setInputText] = useState('');
  const [landingText, setLandingText] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (currentSession) {
      scrollToBottom();
    }
  }, [messages, isSending, currentSession]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSend = () => {
    if (!inputText.trim() || isSending) return;
    sendMessage(inputText);
    setInputText('');
  };

  const handleLandingSend = () => {
    if (!landingText.trim() || isSending) return;
    sendMessage(landingText);
    setLandingText('');
  };

  const handleLandingKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleLandingSend();
    }
  };

  // Render Landing State
  if (!currentSession) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100%',
        width: '100%',
        padding: '40px 24px',
        overflowY: 'auto',
        maxWidth: '850px',
        margin: '0 auto',
        animation: 'fadeIn 0.5s ease-out'
      }}>
        {/* Header greeting */}
        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: '36px',
          fontWeight: '500',
          color: 'var(--claude-text)',
          textAlign: 'center',
          marginBottom: '48px',
          letterSpacing: '-0.5px'
        }}>
          How can I help you today?
        </h1>

        {/* Input box */}
        <div style={{
          width: '100%',
          backgroundColor: 'var(--claude-card)',
          border: '1px solid var(--claude-border)',
          borderRadius: '16px',
          padding: '16px 20px 12px 20px',
          boxShadow: 'var(--claude-shadow)',
          marginBottom: '48px',
          transition: 'border-color 0.2s ease',
          position: 'relative'
        }}>
          <textarea
            placeholder="Ask anything..."
            value={landingText}
            onChange={(e) => setLandingText(e.target.value)}
            onKeyDown={handleLandingKeyDown}
            disabled={isSending}
            rows="3"
            style={{
              width: '100%',
              resize: 'none',
              border: 'none',
              fontSize: '16px',
              backgroundColor: 'transparent',
              color: 'var(--claude-text)',
              outline: 'none',
              lineHeight: '1.5',
              fontFamily: 'var(--font-sans)',
              marginBottom: '16px'
            }}
          />

          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center'
          }}>
            <button
              onClick={handleLandingSend}
              disabled={!landingText.trim() || isSending}
              style={{
                backgroundColor: landingText.trim() && !isSending ? 'var(--claude-accent)' : 'var(--claude-border)',
                color: landingText.trim() && !isSending ? '#fff' : 'var(--claude-text-muted)',
                border: 'none',
                borderRadius: '8px',
                padding: '8px 16px',
                fontSize: '14px',
                fontWeight: '550',
                cursor: landingText.trim() && !isSending ? 'pointer' : 'default',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'all 0.2s ease'
              }}
              onMouseOver={(e) => {
                if (landingText.trim() && !isSending) {
                  e.currentTarget.style.backgroundColor = 'var(--claude-accent-hover)';
                }
              }}
              onMouseOut={(e) => {
                if (landingText.trim() && !isSending) {
                  e.currentTarget.style.backgroundColor = 'var(--claude-accent)';
                }
              }}
            >
              <span>{isSending ? 'Running...' : 'Send'}</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13"></line>
                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
              </svg>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Render Active Chat State
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      width: '100%',
      position: 'relative'
    }}>
      {/* Messages feed */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '32px 24px 120px 24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '24px',
        maxWidth: '800px',
        width: '100%',
        margin: '0 auto'
      }}>
        {messages.map((msg) => (
          <div
            key={msg.id}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start',
              width: '100%',
              animation: 'fadeIn 0.3s ease-out'
            }}
          >
            <div style={{
              display: 'flex',
              gap: '12px',
              maxWidth: '85%',
              flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
              alignItems: 'flex-start'
            }}>
              {/* Role Avatar */}
              <div style={{
                width: '30px',
                height: '30px',
                borderRadius: '50%',
                backgroundColor: msg.role === 'user' ? 'var(--claude-text-muted)' : 'var(--claude-accent)',
                color: '#fff',
                fontSize: '11px',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                {msg.role === 'user' ? 'U' : 'AI'}
              </div>

              {/* Message Bubble Card */}
              <div style={{
                padding: msg.role === 'user' ? '12px 18px' : '6px 0',
                borderRadius: msg.role === 'user' ? '16px' : '0px',
                backgroundColor: msg.role === 'user' ? 'var(--claude-msg-user)' : 'transparent',
                color: 'var(--claude-text)',
                boxShadow: msg.role === 'user' ? '0 1px 2px rgba(0,0,0,0.05)' : 'none'
              }}>
                <MessageContent content={msg.content} />
              </div>
            </div>
          </div>
        ))}

        {/* Loading Indicator */}
        {isSending && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            animation: 'fadeIn 0.2s ease-out'
          }}>
            <div style={{
              width: '30px',
              height: '30px',
              borderRadius: '50%',
              backgroundColor: 'var(--claude-accent)',
              color: '#fff',
              fontSize: '11px',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}>AI</div>
            <div style={{
              display: 'flex',
              gap: '4px',
              padding: '12px 16px',
              backgroundColor: 'transparent',
              borderRadius: '16px'
            }}>
              <span className="dotPulse" style={{ display: 'inline-block', width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--claude-text-muted)', animation: 'fadeIn 0.6s infinite alternate' }} />
              <span className="dotPulse" style={{ display: 'inline-block', width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--claude-text-muted)', animation: 'fadeIn 0.6s infinite alternate 0.2s' }} />
              <span className="dotPulse" style={{ display: 'inline-block', width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--claude-text-muted)', animation: 'fadeIn 0.6s infinite alternate 0.4s' }} />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input reply form */}
      <div style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        background: 'linear-gradient(translateY(100%), var(--claude-bg) 70%, transparent)',
        padding: '24px 24px',
        maxHeight: '120px'
      }}>
        <div style={{
          maxWidth: '800px',
          margin: '0 auto',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          backgroundColor: 'var(--claude-card)',
          border: '1px solid var(--claude-border)',
          borderRadius: '12px',
          padding: '6px 12px 6px 16px',
          boxShadow: 'var(--claude-shadow)'
        }}>
          <textarea
            placeholder={`Reply to ${currentSession?.title || 'Luma'}...`}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isSending}
            rows="1"
            style={{
              flex: 1,
              resize: 'none',
              border: 'none',
              backgroundColor: 'transparent',
              color: 'var(--claude-text)',
              fontSize: '15px',
              outline: 'none',
              padding: '6px 0',
              fontFamily: 'var(--font-sans)',
              lineHeight: '1.4',
              maxHeight: '80px',
              overflowY: 'auto'
            }}
          />

          <button
            onClick={handleSend}
            disabled={!inputText.trim() || isSending}
            style={{
              backgroundColor: inputText.trim() && !isSending ? 'var(--claude-accent)' : 'transparent',
              color: inputText.trim() && !isSending ? '#fff' : 'var(--claude-text-muted)',
              border: 'none',
              borderRadius: '8px',
              padding: '6px 12px',
              cursor: inputText.trim() && !isSending ? 'pointer' : 'default',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginLeft: '8px',
              transition: 'all 0.2s'
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="2" x2="11" y2="13"></line>
              <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatArea;
