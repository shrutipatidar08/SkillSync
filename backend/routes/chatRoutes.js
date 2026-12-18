
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  getConversations,
  getMessages,
  markMessagesRead
} = require("../controllers/chatController");

router.get(
  "/conversations",
  authMiddleware,
  getConversations
);

router.patch(
  "/read/:userId",
  authMiddleware,
  markMessagesRead
);

router.get(
  "/:userId",
  authMiddleware,
  getMessages
);

module.exports = router;
