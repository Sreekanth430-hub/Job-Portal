import { Router } from 'express';
import {
  createConversation,
  listConversations,
  listMessages,
  markMessagesRead,
  searchJobSeekerUsers,
  sendMessage
} from '../controllers/chatController.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorizeRoles } from '../middleware/authorizeRoles.js';
import { validate } from '../middleware/validate.js';
import { USER_ROLES } from '../utils/constants.js';
import {
  conversationIdParamsSchema,
  conversationSearchQuerySchema,
  createConversationSchema,
  listMessagesQuerySchema,
  sendMessageSchema
} from '../validators/chatValidator.js';

const router = Router();

router.use(authenticate);
router.use(authorizeRoles(USER_ROLES.JOB_SEEKER));

router.get('/conversations', listConversations);
router.get('/conversations/search', validate({ query: conversationSearchQuerySchema }), searchJobSeekerUsers);
router.post('/conversations', validate({ body: createConversationSchema }), createConversation);

router.get(
  '/messages/:conversationId',
  validate({ params: conversationIdParamsSchema, query: listMessagesQuerySchema }),
  listMessages
);
router.post('/messages', validate({ body: sendMessageSchema }), sendMessage);
router.patch('/messages/:conversationId/read', validate({ params: conversationIdParamsSchema }), markMessagesRead);

export default router;
