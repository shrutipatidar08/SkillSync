
const Student = require("../models/student");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cloudinary = require("../config/cloudinary");
const Message = require("../models/Message");
async function uploadToCloudinary(file) {
  return new Promise((resolve, reject) => {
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

    stream.end(file.buffer);
  });
}

exports.signup = async (req, res) => {
  let uploadedImage;

  try {
    const { name, email, password, college } = req.body;

    if (!name || !email || !password || !college) {
      return res.status(400).json({
        message: "All required fields must be filled"
      });
    }

    const existing = await Student.findOne({ email });

    if (existing) {
      return res.status(409).json({
        message: "Email already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    let profilePicture = "";
    let profilePicturePublicId = "";

    if (req.file) {
      uploadedImage = await uploadToCloudinary(req.file);
      profilePicture = uploadedImage.secure_url;
      profilePicturePublicId = uploadedImage.public_id;
    }

    const student = await Student.create({
      name,
      email,
      password: hashedPassword,
      college,
      profilePicture,
      profilePicturePublicId
    });

    res.status(201).json({
      message: "Signup successful",
      student: {
        id: student._id,
        name: student.name,
        email: student.email,
        college: student.college,
        profilePicture: student.profilePicture
      }
    });
  } catch (error) {
    if (uploadedImage?.public_id) {
      await cloudinary.uploader.destroy(uploadedImage.public_id)
        .catch(() => {});
    }

    res.status(500).json({ message: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const student = await Student.findOne({ email });

    if (!student) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const isMatch = await bcrypt.compare(password, student.password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const token = jwt.sign(
      { id: student._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful",
      token,
      student: {
        id: student._id,
        name: student.name,
        email: student.email,
        college: student.college,
        profilePicture: student.profilePicture || ""
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


exports.deleteAccount = async (req, res) => {
  try {
    const { password } = req.body;
    const userId = req.user.id;

    if (!password) {
      return res.status(400).json({
        message: "Password is required to delete your account"
      });
    }

    const student = await Student.findById(userId);

    if (!student) {
      return res.status(404).json({
        message: "Account not found"
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      student.password
    );

    if (!isPasswordCorrect) {
      return res.status(400).json({
        message: "Incorrect password"
      });
    }

    // Preserve messages, but anonymize the deleted account.
    await Message.updateMany(
      { sender: student._id },
      { $set: { senderName: "Unknown User" } }
    );

    await Message.updateMany(
      { receiver: student._id },
      { $set: { receiverName: "Unknown User" } }
    );

    // Remove this student from every other student's relationships.
    await Student.updateMany(
      {},
      {
        $pull: {
          connections: student._id,
          sentRequests: student._id,
          receivedRequests: student._id
        }
      }
    );

    // Delete the actual account and its personal data.
    await Student.findByIdAndDelete(student._id);

    // Cloudinary cleanup should not undo account deletion if it fails.
    if (student.profilePicturePublicId) {
      try {
        await cloudinary.uploader.destroy(
          student.profilePicturePublicId
        );
      } catch (cloudinaryError) {
        console.error(
          "Profile image cleanup failed:",
          cloudinaryError.message
        );
      }
    }

    return res.status(200).json({
      success: true,
      message: "Account deleted successfully. Your old messages are preserved anonymously."
    });
  } catch (error) {
    console.error("Delete account error:", error);

    res.status(500).json({
      message: "Unable to delete account. Please try again."
    });
  }
};
