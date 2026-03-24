function formatTimestamp(value) {
  if (!value) {
    return '';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const now = new Date();
  const isSameDay =
    date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth() && date.getDate() === now.getDate();

  return isSameDay
    ? date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

function getInitials(name) {
  if (!name) {
    return 'U';
  }

  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);

  if (parts.length === 0) {
    return 'U';
  }

  return parts.map((item) => item.charAt(0).toUpperCase()).join('');
}

export function ChatSidebar({ conversations, selectedConversationId, onSelectConversation, loading, error, onlineUserIds }) {
  const onlineSet = new Set(onlineUserIds || []);

  return (
    <aside className="chat-sidebar panel">
      <div className="chat-sidebar-head">
        <h2>Conversations</h2>
      </div>

      {loading && (
        <div className="conversation-list" aria-hidden="true">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={`conversation-skeleton-${index + 1}`} className="conversation-item skeleton-card">
              <div className="conversation-item-main">
                <span className="skeleton skeleton-line medium" />
                <span className="skeleton skeleton-line" />
              </div>
            </div>
          ))}
        </div>
      )}
      {!loading && error && <p className="error-text">{error}</p>}

      {!loading && !error && conversations.length === 0 && (
        <p className="muted">No conversations yet. Search users and start a chat.</p>
      )}

      {!loading && !error && conversations.length > 0 && (
        <ul className="conversation-list">
          {conversations.map((conversation) => {
            const active = conversation.id === selectedConversationId;
            return (
              <li key={conversation.id}>
                <button
                  type="button"
                  className={active ? 'conversation-item active' : 'conversation-item'}
                  onClick={() => onSelectConversation(conversation.id)}
                >
                  <div className="conversation-avatar">{getInitials(conversation.other_user?.full_name)}</div>
                  <div className="conversation-item-main">
                    <p className="conversation-name">
                      {conversation.other_user?.full_name || 'User'}
                      {conversation.other_user?.id && onlineSet.has(conversation.other_user.id) && (
                        <span className="online-dot" title="Online" />
                      )}
                    </p>
                    <p className="conversation-preview">{conversation.last_message?.message || 'Start chatting...'}</p>
                  </div>
                  <div className="conversation-meta">
                    <span className="conversation-time">{formatTimestamp(conversation.last_message_at)}</span>
                    {conversation.unread_count > 0 && (
                      <span className="unread-badge unread-badge-highlight">{conversation.unread_count}</span>
                    )}
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </aside>
  );
}
