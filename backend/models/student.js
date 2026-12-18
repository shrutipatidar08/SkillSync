
const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    college: { type: String, required: true },
    bio: { type: String, default: "" },
    skills: [{ type: String }],
    interests: [{ type: String }],
    github: { type: String, default: "" },
    linkedin: { type: String, default: "" },
profilePicture: {
  type: String,
  default: ""
},

github: {
  type: String,
  default: ""
},

linkedin: {
  type: String,
  default: ""
},
    sentRequests: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student"
    }],

    receivedRequests: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student"
    }],

    connections: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student"
    }]
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.Student || mongoose.model("Student", studentSchema);