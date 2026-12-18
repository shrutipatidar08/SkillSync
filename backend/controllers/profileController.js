
const Student = require("../models/student");

exports.getProfile = async (req, res) => {
  try {
    const student = await Student.findById(req.user.id).select("-password");

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { college, bio, skills, interests, github, linkedin } = req.body;

    const student = await Student.findByIdAndUpdate(
      req.user.id,
      { college, bio, skills, interests, github, linkedin },
      { new: true, runValidators: true }
    ).select("-password");

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.json({
      message: "Profile updated successfully",
      student
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
