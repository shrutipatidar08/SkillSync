
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const {
  getStudents,
  getStudentById
} = require("../controllers/studentController");

router.get("/", authMiddleware, getStudents);
router.get("/:id", authMiddleware, getStudentById);

module.exports = router;
