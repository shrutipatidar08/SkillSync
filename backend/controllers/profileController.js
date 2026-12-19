
const Student = require("../models/student");
const cloudinary = require("../config/cloudinary");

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

exports.uploadProfilePicture = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Please select an image" });
    }

    const student = await Student.findById(req.user.id);

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "skillsync/profiles",
          transformation: [
            { width: 500, height: 500, crop: "limit" }
          ]
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );

      stream.end(req.file.buffer);
    });

    const oldPublicId = student.profilePicturePublicId;

    student.profilePicture = result.secure_url;
    student.profilePicturePublicId = result.public_id;

    await student.save();

    // Remove old image only after the new image is saved.
    if (oldPublicId) {
      try {
        await cloudinary.uploader.destroy(oldPublicId);
      } catch (deleteError) {
        console.error("Old image cleanup failed:", deleteError.message);
      }
    }

    res.json({
      message: "Profile picture updated successfully",
      profilePicture: student.profilePicture
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.removeProfilePicture = async (req, res) => {
  try {
    const student = await Student.findById(req.user.id);

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    if (student.profilePicturePublicId) {
      await cloudinary.uploader.destroy(
        student.profilePicturePublicId
      );
    }

    student.profilePicture = "";
    student.profilePicturePublicId = "";

    await student.save();

    res.json({
      message: "Profile picture removed successfully",
      profilePicture: ""
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
