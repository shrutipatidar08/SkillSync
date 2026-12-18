
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  sendRequest,
  getRequests,
  acceptRequest,
  rejectRequest,
  getConnections
} = require("../controllers/connectionController");

router.post("/send", authMiddleware, sendRequest);
router.get("/requests", authMiddleware, getRequests);
router.post("/accept", authMiddleware, acceptRequest);
router.post("/reject", authMiddleware, rejectRequest);
router.get("/connections", authMiddleware, getConnections);

module.exports = router;
