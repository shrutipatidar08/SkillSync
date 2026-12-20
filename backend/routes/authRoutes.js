
const express = require("express");
const router = express.Router();

const {
  signup,
  login,
  deleteAccount
} = require("../controllers/authController");

const upload = require("../middleware/upload");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/signup", upload.single("profilePicture"), signup);
router.post("/login", login);

router.delete(
  "/delete-account",
  authMiddleware,
  deleteAccount
);

module.exports = router;
