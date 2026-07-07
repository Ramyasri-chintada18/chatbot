import React, { useState } from 'react';
import useChat from '../../hooks/useChat';

export const Landing = () => {
  const { sendMessage, isSending } = useChat();
  const [prompt, setPrompt] = useState('');
  const [selectedModel, setSelectedModel] = useState('Llama 3.1 8B');

  const suggestionCards = [
    {
      title: 'Analyze database schema',
      desc: 'Formulate SQL relationships for an orders dataset.',
      prompt: 'Can you show me how to design a relational database schema for an e-commerce platform with orders, users, and products? Provide the SQL DDL commands.'
    },
    {
      title: 'Explain standard algorithms',
      desc: 'Trace simple quicksort logic using examples.',
      prompt: 'Explain how the Quicksort algorithm works step-by-step with a small array example. What is its time complexity?'
    },
    {
      title: 'Refactor code loops',
      desc: 'Improve execution speed and general readability.',
      prompt: 'Here is some nested loop logic. Can you help me optimize it to run in linear time and make it cleaner? [insert your code here]'
    },
    {
      title: 'Draft feature announcement',
      desc: 'Write warm copy detailing a new release.',
      prompt: 'Write a persuasive product update newsletter notifying active users about a new AI assistant feature we just added. Keep it clean and encouraging.'
    }
  ];

  const handleSuggestionClick = (suggestionText) => {
    if (isSending) return;
    sendMessage(suggestionText);
  };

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
      {/* Target Model Tabs Selector */}
      <div style={{
        display: 'flex',
        gap: '4px',
        backgroundColor: 'var(--claude-sidebar)',
        padding: '3px',
        borderRadius: '20px',
        marginBottom: '40px',
        border: '1px solid var(--claude-border)'
      }}>
        {['Llama 3.1 8B', 'Sonnet 3.5 (Mock)'].map((model) => (
          <button
            key={model}
            onClick={() => setSelectedModel(model)}
            style={{
              padding: '6px 16px',
              borderRadius: '16px',
              border: 'none',
              backgroundColor: selectedModel === model ? 'var(--claude-card)' : 'transparent',
              color: selectedModel === model ? 'var(--claude-text)' : 'var(--claude-text-muted)',
              fontSize: '12.5px',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'all 0.2s',
              boxShadow: selectedModel === model ? '0 1px 3px rgba(0,0,0,0.05)' : 'none'
            }}
          >
            {model}
          </button>
        ))}
      </div>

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
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          {/* Mock attachment buttons */}
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              title="Add attachment"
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
                transition: 'background-color 0.2s'
              }}
              onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'var(--claude-sidebar)'}
              onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path>
              </svg>
            </button>
          </div>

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

      {/* Suggestion Cards Container */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '16px',
        width: '100%'
      }}>
        {suggestionCards.map((card, idx) => (
          <div
            key={idx}
            onClick={() => handleSuggestionClick(card.prompt)}
            style={{
              backgroundColor: 'var(--claude-card)',
              border: '1px solid var(--claude-border)',
              borderRadius: '12px',
              padding: '16px',
              cursor: 'pointer',
              transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              textAlign: 'left'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.borderColor = 'var(--claude-accent)';
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = 'var(--claude-shadow)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.borderColor = 'var(--claude-border)';
              e.currentTarget.style.transform = 'none';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            <div style={{
              fontSize: '14.5px',
              fontWeight: '520',
              color: 'var(--claude-text)'
            }}>{card.title}</div>
            <div style={{
              fontSize: '12.5px',
              color: 'var(--claude-text-muted)',
              lineHeight: '1.4'
            }}>{card.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Landing;
