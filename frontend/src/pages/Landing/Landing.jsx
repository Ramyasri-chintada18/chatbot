import React, { useState } from 'react';
import useChat from '../../hooks/useChat';

export const Landing = () => {
  const { sendMessage, isSending } = useChat();
  const [prompt, setPrompt] = useState('');



  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSend = () => {
    if (!prompt.trim() || isSending) return;
    sendMessage(prompt);
    setPrompt('');
  };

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


      {/* Main Greet Header Title */}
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

      {/* Center Input Area Container */}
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
      }} className="prompt-container-hover">
        <textarea
          placeholder="Ask anything..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={handleKeyDown}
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

          {/* Dispatch Submit button */}
          <button
            onClick={handleSend}
            disabled={!prompt.trim() || isSending}
            style={{
              backgroundColor: prompt.trim() && !isSending ? 'var(--claude-accent)' : 'var(--claude-border)',
              color: prompt.trim() && !isSending ? '#fff' : 'var(--claude-text-muted)',
              border: 'none',
              borderRadius: '8px',
              padding: '8px 16px',
              fontSize: '14px',
              fontWeight: '550',
              cursor: prompt.trim() && !isSending ? 'pointer' : 'default',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.2s ease'
            }}
            onMouseOver={(e) => {
              if (prompt.trim() && !isSending) {
                e.currentTarget.style.backgroundColor = 'var(--claude-accent-hover)';
              }
            }}
            onMouseOut={(e) => {
              if (prompt.trim() && !isSending) {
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
};

export default Landing;
