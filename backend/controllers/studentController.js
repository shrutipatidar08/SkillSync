
const Student = require("../models/student");

exports.getStudents = async (req, res) => {
  try {
    const students = await Student.find({
      _id: { $ne: req.user.id }
    }).select("-password -email");

    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getStudentById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id)
      .select("-password -email -sentRequests -receivedRequests");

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
    const {
      name,
      college,
      bio,
      skills,
      interests,
      github,
      linkedin,
      profilePicture
    } = req.body;

    const student = await Student.findByIdAndUpdate(
      req.user.id,
      {
        name,
        college,
        bio,
        skills,
        interests,
        github,
        linkedin,
        profilePicture
      },
      {
        new: true,
        runValidators: true
      }
    ).select("-password");

    if (!student) {
      return res.status(404).json({
        message: "Student not found"
      });
    }

    res.json({
      message: "Profile updated successfully",
      student
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};
