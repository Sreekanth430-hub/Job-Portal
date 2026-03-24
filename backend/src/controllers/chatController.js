import { conversationModel } from '../models/conversationModel.js';
import { messageModel } from '../models/messageModel.js';
import { userModel } from '../models/userModel.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { USER_ROLES } from '../utils/constants.js';

const getOtherUserFromConversation = (conversation, currentUserId) => {
  if (!conversation) {
    return null;
  }

  return conversation.user1_id === currentUserId ? conversation.user2_id : conversation.user1_id;
};

export const listConversations = asyncHandler(async (req, res) => {
  const conversations = await conversationModel.listByUserId(req.user.id);
  return res.json(conversations);
});

export const searchJobSeekerUsers = asyncHandler(async (req, res) => {
  const users = await userModel.searchJobSeekers({
    query: req.query.query,
    excludeUserId: req.user.id,
    limit: req.query.limit
  });

  return res.json(users);
});

export const createConversation = asyncHandler(async (req, res) => {
  const { otherUserId } = req.body;

  if (req.user.id === otherUserId) {
    throw new ApiError(400, 'Cannot create a conversation with yourself', 'INVALID_CONVERSATION_TARGET');
  }

  const otherUser = await userModel.getById(otherUserId);
  if (!otherUser) {
    throw new ApiError(404, 'Target user not found', 'USER_NOT_FOUND');
  }

  if (otherUser.role !== USER_ROLES.JOB_SEEKER) {
    throw new ApiError(403, 'Conversations are only allowed between job seekers', 'FORBIDDEN');
  }

  const existing = await conversationModel.findByParticipants({
    firstUserId: req.user.id,
    secondUserId: otherUserId
  });

  if (existing) {
    return res.json({
      ...existing,
      other_user: {
        id: otherUser.id,
        full_name: otherUser.full_name,
        email: otherUser.email
      },
      already_exists: true
    });
  }

  let created;

  try {
    created = await conversationModel.create({
      firstUserId: req.user.id,
      secondUserId: otherUserId
    });
  } catch (error) {
    if (error.code === '23505') {
      const duplicate = await conversationModel.findByParticipants({
        firstUserId: req.user.id,
        secondUserId: otherUserId
      });

      if (duplicate) {
        return res.json({
          ...duplicate,
          other_user: {
            id: otherUser.id,
            full_name: otherUser.full_name,
            email: otherUser.email
          },
          already_exists: true
        });
      }
    }

    throw error;
  }

  return res.status(201).json({
    ...created,
    other_user: {
      id: otherUser.id,
      full_name: otherUser.full_name,
      email: otherUser.email
    },
    already_exists: false
  });
});

export const listMessages = asyncHandler(async (req, res) => {
  const conversation = await conversationModel.getByIdForUser({
    conversationId: req.params.conversationId,
    userId: req.user.id
  });

  if (!conversation) {
    throw new ApiError(404, 'Conversation not found', 'CONVERSATION_NOT_FOUND');
  }

  await messageModel.markConversationRead({
    conversationId: conversation.id,
    readerUserId: req.user.id
  });

  const messages = await messageModel.listByConversationId({
    conversationId: conversation.id,
    limit: req.query.limit
  });

  const otherUserId = getOtherUserFromConversation(conversation, req.user.id);
  const otherUser = otherUserId ? await userModel.getById(otherUserId) : null;

  return res.json({
    conversation: {
      ...conversation,
      other_user: otherUser
        ? {
            id: otherUser.id,
            full_name: otherUser.full_name,
            email: otherUser.email
          }
        : null
    },
    messages
  });
});

export const sendMessage = asyncHandler(async (req, res) => {
  const conversation = await conversationModel.getByIdForUser({
    conversationId: req.body.conversation_id,
    userId: req.user.id
  });

  if (!conversation) {
    throw new ApiError(404, 'Conversation not found', 'CONVERSATION_NOT_FOUND');
  }

  const created = await messageModel.create({
    conversationId: req.body.conversation_id,
    senderId: req.user.id,
    message: req.body.message.trim()
  });

  return res.status(201).json(created);
});

export const markMessagesRead = asyncHandler(async (req, res) => {
  const conversation = await conversationModel.getByIdForUser({
    conversationId: req.params.conversationId,
    userId: req.user.id
  });

  if (!conversation) {
    throw new ApiError(404, 'Conversation not found', 'CONVERSATION_NOT_FOUND');
  }

  await messageModel.markConversationRead({
    conversationId: conversation.id,
    readerUserId: req.user.id
  });

  return res.json({
    message: 'Messages marked as read'
  });
});
