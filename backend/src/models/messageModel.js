import { supabaseDbClient } from '../config/supabase.js';

export const messageModel = {
  async create({ conversationId, senderId, message }) {
    const { data, error } = await supabaseDbClient
      .from('messages')
      .insert({
        conversation_id: conversationId,
        sender_id: senderId,
        message
      })
      .select(
        'id, conversation_id, sender_id, message, is_read, created_at, sender:users!messages_sender_id_fkey(id, full_name, email)'
      )
      .single();

    if (error) {
      throw error;
    }

    return data;
  },

  async listByConversationId({ conversationId, limit = 300 }) {
    const safeLimit = Math.max(Number(limit) || 300, 1);
    const { data, error } = await supabaseDbClient
      .from('messages')
      .select(
        'id, conversation_id, sender_id, message, is_read, created_at, sender:users!messages_sender_id_fkey(id, full_name, email)'
      )
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true })
      .limit(safeLimit);

    if (error) {
      throw error;
    }

    return data || [];
  },

  async markConversationRead({ conversationId, readerUserId }) {
    const { error } = await supabaseDbClient
      .from('messages')
      .update({ is_read: true })
      .eq('conversation_id', conversationId)
      .eq('is_read', false)
      .neq('sender_id', readerUserId);

    if (error) {
      throw error;
    }
  }
};
