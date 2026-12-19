
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");

const {
  getProfile,
  updateProfile,
  uploadProfilePicture,
  removeProfilePicture
} = require("../controllers/profileController");

router.get("/", authMiddleware, getProfile);
router.put("/", authMiddleware, updateProfile);

router.post(
  "/photo",
  authMiddleware,
  upload.single("profilePicture"),
  uploadProfilePicture
);

router.delete(
  "/photo",
  authMiddleware,
  removeProfilePicture
);

module.exports = router;
