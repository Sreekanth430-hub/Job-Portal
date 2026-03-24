import { supabaseDbClient } from '../config/supabase.js';
import { userModel } from './userModel.js';

const toOrderedPair = (firstUserId, secondUserId) =>
  firstUserId < secondUserId
    ? { user1Id: firstUserId, user2Id: secondUserId }
    : { user1Id: secondUserId, user2Id: firstUserId };

const formatConversationSummary = ({ conversation, currentUserId, usersMap, lastMessageMap, unreadMap }) => {
  const otherUserId = conversation.user1_id === currentUserId ? conversation.user2_id : conversation.user1_id;
  const otherUser = usersMap.get(otherUserId) || null;
  const lastMessage = lastMessageMap.get(conversation.id) || null;
  const unreadCount = unreadMap.get(conversation.id) || 0;

  return {
    id: conversation.id,
    user1_id: conversation.user1_id,
    user2_id: conversation.user2_id,
    created_at: conversation.created_at,
    other_user: otherUser
      ? {
          id: otherUser.id,
          full_name: otherUser.full_name,
          email: otherUser.email
        }
      : null,
    last_message: lastMessage
      ? {
          id: lastMessage.id,
          sender_id: lastMessage.sender_id,
          message: lastMessage.message,
          created_at: lastMessage.created_at
        }
      : null,
    last_message_at: lastMessage?.created_at || conversation.created_at,
    unread_count: unreadCount
  };
};

export const conversationModel = {
  toOrderedPair,

  async create({ firstUserId, secondUserId }) {
    const { user1Id, user2Id } = toOrderedPair(firstUserId, secondUserId);
    const { data, error } = await supabaseDbClient
      .from('conversations')
      .insert({
        user1_id: user1Id,
        user2_id: user2Id
      })
      .select('id, user1_id, user2_id, created_at')
      .single();

    if (error) {
      throw error;
    }

    return data;
  },

  async findByParticipants({ firstUserId, secondUserId }) {
    const { user1Id, user2Id } = toOrderedPair(firstUserId, secondUserId);

    const { data, error } = await supabaseDbClient
      .from('conversations')
      .select('id, user1_id, user2_id, created_at')
      .eq('user1_id', user1Id)
      .eq('user2_id', user2Id)
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  },

  async getById(conversationId) {
    const { data, error } = await supabaseDbClient
      .from('conversations')
      .select('id, user1_id, user2_id, created_at')
      .eq('id', conversationId)
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  },

  async getByIdForUser({ conversationId, userId }) {
    const { data, error } = await supabaseDbClient
      .from('conversations')
      .select('id, user1_id, user2_id, created_at')
      .eq('id', conversationId)
      .or(`user1_id.eq.${userId},user2_id.eq.${userId}`)
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  },

  async listByUserId(userId) {
    const { data: conversations, error: conversationsError } = await supabaseDbClient
      .from('conversations')
      .select('id, user1_id, user2_id, created_at')
      .or(`user1_id.eq.${userId},user2_id.eq.${userId}`);

    if (conversationsError) {
      throw conversationsError;
    }

    if (!conversations || conversations.length === 0) {
      return [];
    }

    const conversationIds = conversations.map((item) => item.id);
    const otherUserIds = [
      ...new Set(
        conversations.map((item) => (item.user1_id === userId ? item.user2_id : item.user1_id)).filter(Boolean)
      )
    ];

    const [users, lastMessagesResponse, unreadResponse] = await Promise.all([
      userModel.getByIds(otherUserIds),
      supabaseDbClient
        .from('messages')
        .select('id, conversation_id, sender_id, message, is_read, created_at')
        .in('conversation_id', conversationIds)
        .order('created_at', { ascending: false }),
      supabaseDbClient
        .from('messages')
        .select('id, conversation_id')
        .in('conversation_id', conversationIds)
        .eq('is_read', false)
        .neq('sender_id', userId)
    ]);

    if (lastMessagesResponse.error) {
      throw lastMessagesResponse.error;
    }

    if (unreadResponse.error) {
      throw unreadResponse.error;
    }

    const usersMap = new Map(users.map((item) => [item.id, item]));
    const lastMessageMap = new Map();

    for (const message of lastMessagesResponse.data || []) {
      if (!lastMessageMap.has(message.conversation_id)) {
        lastMessageMap.set(message.conversation_id, message);
      }
    }

    const unreadMap = new Map();
    for (const message of unreadResponse.data || []) {
      unreadMap.set(message.conversation_id, (unreadMap.get(message.conversation_id) || 0) + 1);
    }

    return conversations
      .map((conversation) =>
        formatConversationSummary({
          conversation,
          currentUserId: userId,
          usersMap,
          lastMessageMap,
          unreadMap
        })
      )
      .sort((a, b) => new Date(b.last_message_at).getTime() - new Date(a.last_message_at).getTime());
  }
};
