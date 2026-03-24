import { z } from 'zod';

export const conversationIdParamsSchema = z.object({
  conversationId: z.string().uuid('Invalid conversation id')
});

export const createConversationSchema = z.object({
  otherUserId: z.string().uuid('Invalid user id')
});

export const conversationSearchQuerySchema = z.object({
  query: z.string().max(120).optional(),
  limit: z.coerce.number().int().min(1).max(20).default(10)
});

export const listMessagesQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(500).default(300)
});

export const sendMessageSchema = z.object({
  conversation_id: z.string().uuid('Invalid conversation id'),
  message: z.string().min(1, 'Message is required').max(3000, 'Message is too long')
});
