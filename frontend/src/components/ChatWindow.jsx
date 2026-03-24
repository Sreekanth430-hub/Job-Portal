import { useEffect, useRef } from 'react';

function formatMessageTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return date.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function ChatWindow({ conversation, messages, currentUserId, loading, error, typingLabel }) {
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, typingLabel]);

  if (!conversation) {
    return (
      <section className="chat-window panel">
        <p className="muted">Select a conversation from the sidebar.</p>
      </section>
    );
  }

  return (
    <section className="chat-window panel">
      <header className="chat-window-head">
        <h2>{conversation.other_user?.full_name || 'Conversation'}</h2>
        <p className="muted">{conversation.other_user?.email || ''}</p>
      </header>

      {!loading && error && <p className="error-text">{error}</p>}

      <div className="chat-history" ref={scrollRef}>
        {loading &&
          Array.from({ length: 5 }).map((_, index) => (
            <article key={`message-skeleton-${index + 1}`} className="chat-bubble skeleton-card" aria-hidden="true">
              <span className="skeleton skeleton-line" />
              <span className="skeleton skeleton-line short" />
            </article>
          ))}

        {!loading && !error && messages.length === 0 && <p className="muted">No messages yet. Say hello.</p>}

        {!loading &&
          messages.map((message, index) => {
          const mine = message.sender_id === currentUserId;
          return (
            <article
              key={message.id}
              className={mine ? 'chat-bubble mine chat-bubble-enter' : 'chat-bubble chat-bubble-enter'}
              style={{ '--bubble-delay': `${Math.min(index * 45, 320)}ms` }}
            >
              <p>{message.message}</p>
              <time>{formatMessageTime(message.created_at)}</time>
            </article>
          );
        })}

        {typingLabel && (
          <div className="typing-indicator" role="status" aria-live="polite">
            <span>{typingLabel}</span>
            <span className="typing-dots" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
