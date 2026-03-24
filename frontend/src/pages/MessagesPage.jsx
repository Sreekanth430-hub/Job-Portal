import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChatSidebar } from '../components/ChatSidebar.jsx';
import { ChatWindow } from '../components/ChatWindow.jsx';
import { MessageInput } from '../components/MessageInput.jsx';
import { UserSearch } from '../components/UserSearch.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { getErrorMessage } from '../services/api.js';
import { messagingService } from '../services/messagingService.js';
import { realtimeClient } from '../services/supabaseClient.js';

function upsertMessage(messages, message) {
  if (messages.some((item) => item.id === message.id)) {
    return messages;
  }

  return [...messages, message].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
}

function updateConversationsWithMessage({ conversations, message, currentUserId, selectedConversationId }) {
  const index = conversations.findIndex((item) => item.id === message.conversation_id);

  if (index === -1) {
    return conversations;
  }

  const target = conversations[index];
  const nextUnread =
    selectedConversationId === target.id || message.sender_id === currentUserId
      ? target.unread_count
      : (target.unread_count || 0) + 1;

  const updated = {
    ...target,
    unread_count: nextUnread,
    last_message: {
      id: message.id,
      sender_id: message.sender_id,
      message: message.message,
      created_at: message.created_at
    },
    last_message_at: message.created_at
  };

  const next = [...conversations];
  next.splice(index, 1);
  next.unshift(updated);
  return next;
}

export function MessagesPage() {
  const { user, token } = useAuth();

  const [conversations, setConversations] = useState([]);
  const [selectedConversationId, setSelectedConversationId] = useState(null);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);

  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);

  const [conversationsError, setConversationsError] = useState('');
  const [messagesError, setMessagesError] = useState('');

  const [typingLabel, setTypingLabel] = useState('');
  const [onlineUserIds, setOnlineUserIds] = useState([]);
  const typingTimeoutRef = useRef(null);
  const channelRef = useRef(null);

  const selectedConversationMemo = useMemo(
    () => conversations.find((item) => item.id === selectedConversationId) || selectedConversation,
    [conversations, selectedConversation, selectedConversationId]
  );

  const fetchConversations = useCallback(
    async (preserveSelection = true) => {
      setLoadingConversations(true);
      setConversationsError('');

      try {
        const response = await messagingService.getConversations();
        setConversations(response);

        if (response.length === 0) {
          setSelectedConversationId(null);
          setSelectedConversation(null);
          setMessages([]);
        } else if (!preserveSelection || !selectedConversationId) {
          setSelectedConversationId(response[0].id);
          setSelectedConversation(response[0]);
        } else {
          const exists = response.find((item) => item.id === selectedConversationId);
          if (exists) {
            setSelectedConversation(exists);
          } else {
            setSelectedConversationId(response[0].id);
            setSelectedConversation(response[0]);
          }
        }
      } catch (error) {
        setConversationsError(getErrorMessage(error));
      } finally {
        setLoadingConversations(false);
      }
    },
    [selectedConversationId]
  );

  const fetchMessages = useCallback(async (conversationId) => {
    if (!conversationId) {
      setMessages([]);
      return;
    }

    setLoadingMessages(true);
    setMessagesError('');

    try {
      const response = await messagingService.getMessages(conversationId, 300);
      setMessages(response.messages || []);
      setSelectedConversation((prev) => ({
        ...(prev || {}),
        ...(response.conversation || {})
      }));
      setConversations((prev) =>
        prev.map((item) =>
          item.id === conversationId
            ? {
                ...item,
                unread_count: 0
              }
            : item
        )
      );
    } catch (error) {
      setMessagesError(getErrorMessage(error));
      setMessages([]);
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  useEffect(() => {
    fetchConversations(false);
  }, [fetchConversations]);

  useEffect(() => {
    if (!selectedConversationId) {
      return;
    }

    fetchMessages(selectedConversationId);
  }, [fetchMessages, selectedConversationId]);

  useEffect(() => {
    if (!realtimeClient) {
      return undefined;
    }

    if (token) {
      realtimeClient.realtime.setAuth(token);
    }

    const channel = realtimeClient
      .channel('messages', {
        config: {
          broadcast: {
            self: true
          },
          presence: {
            key: user.id
          }
        }
      })
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages'
        },
        (payload) => {
          const nextMessage = payload.new;
          setConversations((prev) =>
            updateConversationsWithMessage({
              conversations: prev,
              message: nextMessage,
              currentUserId: user.id,
              selectedConversationId
            })
          );

          if (nextMessage.conversation_id === selectedConversationId) {
            setMessages((prev) =>
              upsertMessage(prev, {
                ...nextMessage,
                sender: null
              })
            );

            if (nextMessage.sender_id !== user.id) {
              messagingService.markRead(selectedConversationId).catch(() => {});
            }
          } else {
            fetchConversations(true);
          }
        }
      )
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const ids = Object.values(state)
          .flat()
          .map((entry) => entry.user_id)
          .filter(Boolean);

        setOnlineUserIds([...new Set(ids)]);
      })
      .on('broadcast', { event: 'typing' }, ({ payload }) => {
        if (!payload) {
          return;
        }

        if (payload.user_id === user.id) {
          return;
        }

        if (payload.conversation_id !== selectedConversationId) {
          return;
        }

        if (payload.is_typing) {
          setTypingLabel(`${payload.full_name || 'User'} is typing...`);

          if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
          }

          typingTimeoutRef.current = setTimeout(() => {
            setTypingLabel('');
          }, 1500);
        } else {
          setTypingLabel('');
        }
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({
            user_id: user.id,
            full_name: user.fullName,
            online_at: new Date().toISOString()
          });
        }
      });

    channelRef.current = channel;

    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      if (channelRef.current) {
        realtimeClient.removeChannel(channelRef.current);
      }
    };
  }, [fetchConversations, selectedConversationId, token, user.id]);

  const handleSelectConversation = (conversationId) => {
    setSelectedConversationId(conversationId);
    const conversation = conversations.find((item) => item.id === conversationId) || null;
    setSelectedConversation(conversation);
    setTypingLabel('');
  };

  const handleStartChat = async (targetUser) => {
    try {
      const response = await messagingService.createConversation(targetUser.id);
      await fetchConversations(true);
      setSelectedConversationId(response.id);
      setSelectedConversation({
        id: response.id,
        other_user: response.other_user
      });
      await fetchMessages(response.id);
    } catch (error) {
      setConversationsError(getErrorMessage(error));
    }
  };

  const handleSendMessage = async (text) => {
    if (!selectedConversationId || sending) {
      return;
    }

    setSending(true);
    setMessagesError('');

    try {
      const created = await messagingService.sendMessage(selectedConversationId, text);
      setMessages((prev) => upsertMessage(prev, created));
      setConversations((prev) =>
        updateConversationsWithMessage({
          conversations: prev,
          message: created,
          currentUserId: user.id,
          selectedConversationId
        })
      );
    } catch (error) {
      setMessagesError(getErrorMessage(error));
    } finally {
      setSending(false);
    }
  };

  const handleTyping = (isTyping) => {
    if (!channelRef.current || !selectedConversationId) {
      return;
    }

    channelRef.current.send({
      type: 'broadcast',
      event: 'typing',
      payload: {
        conversation_id: selectedConversationId,
        user_id: user.id,
        full_name: user.fullName,
        is_typing: isTyping
      }
    });
  };

  return (
    <section className="messages-page">
      <div className="messages-layout">
        <ChatSidebar
          conversations={conversations}
          selectedConversationId={selectedConversationId}
          onSelectConversation={handleSelectConversation}
          loading={loadingConversations}
          error={conversationsError}
          onlineUserIds={onlineUserIds}
        />

        <div className="chat-main">
          <UserSearch onStartChat={handleStartChat} disabled={loadingConversations} />
          <ChatWindow
            conversation={selectedConversationMemo}
            messages={messages}
            currentUserId={user.id}
            loading={loadingMessages}
            error={messagesError}
            typingLabel={typingLabel}
          />
          <MessageInput disabled={!selectedConversationId || sending} onSend={handleSendMessage} onTyping={handleTyping} />
        </div>
      </div>
    </section>
  );
}
